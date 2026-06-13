const Student = require('../models/Student');

const getStudents = async (req, res, next) => {
  try {
    const { group, year, search, status, page = 1, limit = 50 } = req.query;
    // isActive: true OR isActive field doesn't exist yet (older seed data)
    const query = { $or: [{ isActive: true }, { isActive: { $exists: false } }] };

    if (group)  query.group  = group;
    if (year)   query.year   = parseInt(year);
    if (status) query.status = status;
    if (search) {
      const re = { $regex: search, $options: 'i' };
      query.$or = [
        { firstName: re }, { lastName: re },
        { studentId: re }, { email: re    },
      ];
    }

    const lim   = Math.min(parseInt(limit), 500);   // hard cap at 500
    const skip  = (parseInt(page) - 1) * lim;

    const [total, students] = await Promise.all([
      Student.countDocuments(query),
      Student.find(query).skip(skip).limit(lim).sort({ lastName: 1, firstName: 1 }),
    ]);

    res.json({ success: true, total, page: parseInt(page), limit: lim, data: students });
  } catch (err) {
    next(err);
  }
};

const getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

const createStudent = async (req, res, next) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student removed from active roster' });
  } catch (err) {
    next(err);
  }
};

const getGroups = async (_req, res, next) => {
  try {
    const groups = await Student.distinct('group', { isActive: true });
    res.json({ success: true, data: groups.sort() });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStudents, getStudent, createStudent, updateStudent, deleteStudent, getGroups };
