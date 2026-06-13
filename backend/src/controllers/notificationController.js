const {
  createNotification,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications
} = require('../services/notificationService');

const list = async (req, res, next) => {
  try {
    const { unreadOnly, limit = 50, skip = 0 } = req.query;
    const userId = req.user._id;
    const result = await getNotifications({
      userId,
      unreadOnly: unreadOnly === 'true',
      limit: parseInt(limit),
      skip: parseInt(skip)
    });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

const unreadCount = async (req, res, next) => {
  try {
    const count = await getUnreadCount(req.user._id);
    res.json({ success: true, count });
  } catch (err) { next(err); }
};

const markOne = async (req, res, next) => {
  try {
    const notification = await markAsRead(req.params.id, req.user._id);
    if (!notification) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: notification });
  } catch (err) { next(err); }
};

const markAll = async (req, res, next) => {
  try {
    const result = await markAllAsRead(req.user._id);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await deleteNotification(req.params.id);
    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) { next(err); }
};

const clearAll = async (req, res, next) => {
  try {
    const result = await clearAllNotifications();
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const notification = await createNotification(req.body);
    res.status(201).json({ success: true, data: notification });
  } catch (err) { next(err); }
};

module.exports = { list, unreadCount, markOne, markAll, remove, clearAll, create };
