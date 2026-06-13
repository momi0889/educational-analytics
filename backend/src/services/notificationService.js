const Notification = require('../models/Notification');

const typeConfig = {
  lesson_scheduled: { icon: 'calendar', title: 'Extra Lesson Scheduled' },
  risk_detected: { icon: 'alert', title: 'Risk Student Detected' },
  performance_update: { icon: 'trending', title: 'Performance Update' },
  teacher_assigned: { icon: 'user', title: 'Teacher Assigned' },
  message_sent: { icon: 'message', title: 'New Message Sent' },
  status_changed: { icon: 'badge', title: 'Student Status Changed' },
  system: { icon: 'info', title: 'System Notification' }
};

const createNotification = async ({ type, title, body, metadata = {} }) => {
  const config = typeConfig[type] || typeConfig.system;
  return await Notification.create({
    type,
    title: title || config.title,
    body,
    icon: config.icon,
    metadata
  });
};

const getNotifications = async ({ userId, unreadOnly = false, limit = 50, skip = 0 }) => {
  const query = {};
  if (unreadOnly && userId) {
    query.readBy = { $not: { $elemMatch: { userId } } };
  }
  const notifications = await Notification.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Notification.countDocuments(query);

  return { notifications, total };
};

const getUnreadCount = async (userId) => {
  if (!userId) return await Notification.countDocuments();
  return await Notification.countDocuments({
    readBy: { $not: { $elemMatch: { userId } } }
  });
};

const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findById(notificationId);
  if (!notification) return null;

  const alreadyRead = notification.readBy.some(r => String(r.userId) === String(userId));
  if (!alreadyRead) {
    notification.readBy.push({ userId, readAt: new Date() });
    await notification.save();
  }
  return notification;
};

const markAllAsRead = async (userId) => {
  const unread = await Notification.find({
    readBy: { $not: { $elemMatch: { userId } } }
  });
  await Promise.all(unread.map(n => {
    n.readBy.push({ userId, readAt: new Date() });
    return n.save();
  }));
  return { count: unread.length };
};

const deleteNotification = async (id) => {
  return await Notification.findByIdAndDelete(id);
};

const clearAllNotifications = async () => {
  const result = await Notification.deleteMany({});
  return { deletedCount: result.deletedCount };
};

module.exports = {
  createNotification,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications
};
