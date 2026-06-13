const express = require('express');
const router = express.Router();
const {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getGroups
} = require('../controllers/studentController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.get('/groups', getGroups);
router.get('/', getStudents);
router.get('/:id', getStudent);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.delete('/:id', adminOnly, deleteStudent);

module.exports = router;
