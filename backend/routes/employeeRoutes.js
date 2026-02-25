const express = require('express');
const router = express.Router();
const { getCustomers, addDryingRecord, updateDryingRecord, getDryingRecords } = require('../controllers/employeeController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/customers', protect, authorize('employee', 'admin'), getCustomers);
router.get('/records', protect, authorize('employee', 'admin'), getDryingRecords);
router.post('/record', protect, authorize('employee', 'admin'), addDryingRecord);
router.put('/record/:id', protect, authorize('employee', 'admin'), updateDryingRecord);

module.exports = router;
