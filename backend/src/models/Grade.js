const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student:  { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  subject:  { type: String, required: true, trim: true },
  score:    { type: Number, required: true, min: 0, max: 100 },
  examType: { type: String, enum: ['homework', 'quiz', 'midterm', 'final', 'project'], required: true },
  semester: { type: String, required: true },
  date:     { type: Date, default: Date.now },
  notes:    { type: String }
}, { timestamps: true });

gradeSchema.index({ student: 1, examType: 1 });
gradeSchema.index({ subject: 1 });
gradeSchema.index({ student: 1, subject: 1 });

module.exports = mongoose.model('Grade', gradeSchema);
