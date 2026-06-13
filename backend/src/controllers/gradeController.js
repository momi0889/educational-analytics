const Grade = require('../models/Grade');

const getGrades = async (req, res, next) => {
  try {
    const { studentId, subject, semester, examType } = req.query;
    const query = {};
    if (studentId) query.student = studentId;
    if (subject) query.subject = subject;
    if (semester) query.semester = semester;
    if (examType) query.examType = examType;

    const grades = await Grade.find(query)
      .populate('student', 'firstName lastName studentId group')
      .sort({ date: -1 });

    res.json({ success: true, total: grades.length, data: grades });
  } catch (err) {
    next(err);
  }
};

const createGrade = async (req, res, next) => {
  try {
    const { student, subject, score, examType, semester, date, notes } = req.body;

    if (!student || !subject || score == null || !examType || !semester) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    if (score < 0 || score > 100) {
      return res.status(400).json({ success: false, message: 'Score must be between 0 and 100' });
    }

    const grade = await Grade.create({ student, subject, score, examType, semester, date, notes });
    await grade.populate('student', 'firstName lastName studentId group');

    res.status(201).json({ success: true, data: grade });
  } catch (err) {
    next(err);
  }
};

const updateGrade = async (req, res, next) => {
  try {
    const grade = await Grade.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('student', 'firstName lastName studentId');
    if (!grade) return res.status(404).json({ success: false, message: 'Grade not found' });
    res.json({ success: true, data: grade });
  } catch (err) {
    next(err);
  }
};

const deleteGrade = async (req, res, next) => {
  try {
    const grade = await Grade.findByIdAndDelete(req.params.id);
    if (!grade) return res.status(404).json({ success: false, message: 'Grade not found' });
    res.json({ success: true, message: 'Grade deleted' });
  } catch (err) {
    next(err);
  }
};

const getSubjects = async (_req, res, next) => {
  try {
    const subjects = await Grade.distinct('subject');
    res.json({ success: true, data: subjects.sort() });
  } catch (err) {
    next(err);
  }
};

module.exports = { getGrades, createGrade, updateGrade, deleteGrade, getSubjects };
