const Message = require('../models/Message');
const Student = require('../models/Student');
const { createNotification } = require('../services/notificationService');

const getMessages = async (req, res, next) => {
  try {
    const { studentId, type, unreadOnly } = req.query;
    const query = {};
    if (studentId) query.toStudent = studentId;
    if (type) query.type = type;
    if (unreadOnly === 'true') query.isRead = false;

    const messages = await Message.find(query)
      .populate('toStudent', 'firstName lastName studentId group')
      .populate('fromUser', 'name role')
      .sort({ createdAt: -1 });

    res.json({ success: true, total: messages.length, data: messages });
  } catch (err) { next(err); }
};

const getStudentMessages = async (req, res, next) => {
  try {
    const messages = await Message.find({ toStudent: req.params.studentId })
      .populate('fromUser', 'name role')
      .sort({ createdAt: 1 });
    res.json({ success: true, total: messages.length, data: messages });
  } catch (err) { next(err); }
};

const getInbox = async (req, res, next) => {
  try {
    // Get latest message per student
    const students = await Student.find({ isActive: true }, '_id firstName lastName studentId group status');
    const result = await Promise.all(students.map(async (s) => {
      const lastMsg = await Message.findOne({ toStudent: s._id }).sort({ createdAt: -1 });
      const unread = await Message.countDocuments({ toStudent: s._id, isRead: false });
      return { student: s, lastMessage: lastMsg, unreadCount: unread };
    }));

    const withMessages = result.filter(r => r.lastMessage).sort((a, b) =>
      new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );
    const withoutMessages = result.filter(r => !r.lastMessage);

    res.json({ success: true, data: [...withMessages, ...withoutMessages] });
  } catch (err) { next(err); }
};

const sendMessage = async (req, res, next) => {
  try {
    const { toStudent, type, subject, body } = req.body;
    if (!toStudent || !subject || !body) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const student = await Student.findById(toStudent);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const message = await Message.create({
      fromUser: req.user._id,
      fromName: req.user.name,
      fromRole: req.user.role,
      toStudent,
      type: type || 'general',
      subject,
      body
    });

    await createNotification({
      type: 'message_sent',
      title: 'Message Sent',
      body: `${req.user.name} sent a message to ${student.firstName} ${student.lastName}: "${subject}"`,
      metadata: { studentId: toStudent, messageId: message._id }
    });

    await message.populate('toStudent', 'firstName lastName studentId');
    res.status(201).json({ success: true, data: message });
  } catch (err) { next(err); }
};

const bulkMessage = async (req, res, next) => {
  try {
    const { subject, body, type = 'reminder' } = req.body;
    if (!subject || !body) return res.status(400).json({ success: false, message: 'Subject and body required' });

    const riskStudents = await Student.find({ isActive: true, status: { $in: ['risk', 'needs_attention'] } });
    if (riskStudents.length === 0) {
      return res.json({ success: true, message: 'No at-risk students to message', count: 0 });
    }

    const messages = await Message.insertMany(riskStudents.map(s => ({
      fromUser: req.user._id,
      fromName: req.user.name,
      fromRole: req.user.role,
      toStudent: s._id,
      type,
      subject,
      body,
      isBulk: true
    })));

    await createNotification({
      type: 'message_sent',
      title: 'Bulk Message Sent',
      body: `${req.user.name} sent a bulk message to ${riskStudents.length} at-risk students: "${subject}"`,
      metadata: { recipientCount: riskStudents.length }
    });

    res.json({ success: true, count: messages.length, message: `Sent to ${messages.length} students` });
  } catch (err) { next(err); }
};

const markMessageRead = async (req, res, next) => {
  try {
    const msg = await Message.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
    if (!msg) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: msg });
  } catch (err) { next(err); }
};

const deleteMessage = async (req, res, next) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Message deleted' });
  } catch (err) { next(err); }
};

module.exports = { getMessages, getStudentMessages, getInbox, sendMessage, bulkMessage, markMessageRead, deleteMessage };
