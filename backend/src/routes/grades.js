const express = require('express');
const router = express.Router();
const { getGrades, createGrade, updateGrade, deleteGrade, getSubjects } = require('../controllers/gradeController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/subjects', getSubjects);
router.get('/', getGrades);
router.post('/', createGrade);
router.put('/:id', updateGrade);
router.delete('/:id', deleteGrade);

module.exports = router;
