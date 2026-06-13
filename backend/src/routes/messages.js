const express = require('express');
const router = express.Router();
const {
  getMessages, getStudentMessages, getInbox,
  sendMessage, bulkMessage, markMessageRead, deleteMessage
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/inbox', getInbox);
router.get('/student/:studentId', getStudentMessages);
router.get('/', getMessages);
router.post('/bulk', bulkMessage);
router.post('/', sendMessage);
router.patch('/:id/read', markMessageRead);
router.delete('/:id', deleteMessage);

module.exports = router;
