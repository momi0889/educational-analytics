const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['lesson_scheduled', 'risk_detected', 'performance_update', 'teacher_assigned', 'message_sent', 'status_changed', 'system'],
    required: true
  },
  title: { type: String, required: true },
  body: { type: String, required: true },
  icon: { type: String, default: 'bell' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  readBy: [{ userId: mongoose.Schema.Types.ObjectId, readAt: { type: Date, default: Date.now } }]
}, { timestamps: true });

notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
