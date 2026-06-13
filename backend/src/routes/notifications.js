const express = require('express');
const router = express.Router();
const { list, unreadCount, markOne, markAll, remove, clearAll, create } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/unread-count', unreadCount);
router.get('/', list);
router.post('/', create);
router.post('/mark-all-read', markAll);
router.delete('/clear-all', clearAll);
router.patch('/:id/read', markOne);
router.delete('/:id', remove);

module.exports = router;
