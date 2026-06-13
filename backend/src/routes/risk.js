const express = require('express');
const router = express.Router();
const {
  getRiskStudents, getAllStudentsWithStatus,
  refreshStatuses, resolveStudent, getStatusSummary
} = require('../controllers/riskController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/summary', getStatusSummary);
router.get('/all', getAllStudentsWithStatus);
router.get('/', getRiskStudents);
router.post('/refresh', refreshStatuses);
router.patch('/:studentId/resolve', resolveStudent);

module.exports = router;
