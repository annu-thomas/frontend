const express = require('express');
const router = express.Router();
const { getAdminStats, getAllPayments, addPayment, createEmployee, getAllEmployees, updateEmployee } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/stats', protect, authorize('admin'), getAdminStats);
router.get('/payments', protect, authorize('admin'), getAllPayments);
router.post('/payment', protect, authorize('admin'), addPayment);
router.post('/employee', protect, authorize('admin'), createEmployee);
router.put('/employee/:id', protect, authorize('admin'), updateEmployee);
router.get('/employees', protect, authorize('admin'), getAllEmployees);

module.exports = router;
