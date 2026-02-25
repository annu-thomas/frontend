const DryingRecord = require('../models/DryingRecord');
const Payment = require('../models/Payment');

// @desc    Get customer dashboard data
// @route   GET /api/customer/dashboard
// @access  Private (Customer)
const getCustomerDashboard = async (req, res) => {
    try {
        const records = await DryingRecord.find({ customer: req.user.id }).sort({ date: -1 });
        const payments = await Payment.find({ customer: req.user.id }).sort({ paymentDate: -1 });

        res.status(200).json({
            records,
            payments,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    getCustomerDashboard,
};
