const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  date:    { type: Date, required: true },
  subject: { type: String, required: true, trim: true },
  status:  { type: String, enum: ['present', 'absent', 'late', 'excused'], required: true },
  notes:   { type: String }
}, { timestamps: true });

attendanceSchema.index({ student: 1, date: 1, subject: 1 }, { unique: true });
attendanceSchema.index({ student: 1, status: 1 });
attendanceSchema.index({ status: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
