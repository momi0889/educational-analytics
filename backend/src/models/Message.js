const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  fromName: { type: String, required: true },
  fromRole: { type: String, default: 'teacher' },
  toStudent: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  type: {
    type: String,
    enum: ['reminder', 'lesson_alert', 'performance_feedback', 'general', 'bulk'],
    default: 'general'
  },
  subject: { type: String, required: true },
  body: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  isBulk: { type: Boolean, default: false }
}, { timestamps: true });

messageSchema.index({ toStudent: 1, createdAt: -1 });
messageSchema.index({ fromUser: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
