const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  studentName: { type: String },
  teacherName: { type: String, required: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true }, // 'HH:MM' 24h
  endTime: { type: String, required: true },
  duration: { type: Number, default: 90 }, // minutes
  subject: { type: String, required: true },
  topic: { type: String, default: '' },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  notes: { type: String, default: '' },
  isAutoScheduled: { type: Boolean, default: false }
}, { timestamps: true });

lessonSchema.index({ teacherName: 1, date: 1, startTime: 1 });
lessonSchema.index({ student: 1, date: 1 });

module.exports = mongoose.model('Lesson', lessonSchema);
