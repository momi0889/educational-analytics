const express = require('express');
const router = express.Router();
const {
  getLessons, getLessonsForWeek, createLesson,
  updateLesson, deleteLesson, autoSchedule, scheduleSingle
} = require('../controllers/lessonController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/week', getLessonsForWeek);
router.get('/', getLessons);
router.post('/auto-schedule', autoSchedule);
router.post('/schedule-single', scheduleSingle);
router.post('/', createLesson);
router.put('/:id', updateLesson);
router.delete('/:id', deleteLesson);

module.exports = router;
