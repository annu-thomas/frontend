const User = require('../models/User');
const Payment = require('../models/Payment');
const DryingRecord = require('../models/DryingRecord');
const bcrypt = require('bcryptjs'); // Added for password hashing

// @desc    Get admin dashboard stats (Total Customers, Revenue, Monthly Profit)
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getAdminStats = async (req, res) => {
    try {
        const totalCustomers = await User.countDocuments({ role: 'customer' });

        // Calculate total revenue from payments
        const payments = await Payment.find();
        const totalRevenue = payments.reduce((acc, curr) => acc + curr.amount, 0);

        // Calculate monthly profit (group by month)
        const monthlyRevenue = await Payment.aggregate([
            {
                $group: {
                    _id: { $month: "$paymentDate" },
                    total: { $sum: "$amount" }
                }
            }
        ]);

        res.status(200).json({
            totalCustomers,
            totalRevenue,
            monthlyRevenue,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all payments with customer pending amount
// @route   GET /api/admin/payments
// @access  Private (Admin)
const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find().populate('customer', 'name phone').sort({ paymentDate: -1 });

        // Calculate pending amount for each customer in the payments list
        // Note: This matches the user's request to see "amount customer want to pay" (Pending Balance) alongside history.
        // We will fetch all records and payments to calculate balances dynamically.
        // A optimized way would be to aggregate, but for this scale, this works.

        const paymentsWithPending = await Promise.all(payments.map(async (payment) => {
            if (!payment.customer) return { ...payment.toObject(), pendingAmount: 0 };

            const customerId = payment.customer._id;

            // Get Total Cost
            const records = await DryingRecord.find({ customer: customerId });
            const totalCost = records.reduce((acc, curr) => acc + (curr.totalCost || 0), 0);

            // Get Total Paid
            const customerPayments = await Payment.find({ customer: customerId });
            const totalPaid = customerPayments.reduce((acc, curr) => acc + curr.amount, 0);

            return {
                ...payment.toObject(),
                pendingAmount: totalCost - totalPaid
            };
        }));

        res.status(200).json(paymentsWithPending);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Record a customer payment
// @route   POST /api/admin/payment
// @access  Private (Admin)
const addPayment = async (req, res) => {
    const { customerId, amount, notes } = req.body;

    if (!customerId || !amount) {
        return res.status(400).json({ message: 'Please add customer and amount' });
    }

    try {
        const payment = await Payment.create({
            customer: customerId,
            amount,
            notes,
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Register a new employee
// @route   POST /api/admin/employee
// @access  Private (Admin)
const createEmployee = async (req, res) => {
    const { name, phone, address, password } = req.body;

    if (!name || !phone || !password || !address) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    // Check if user exists
    const userExists = await User.findOne({ phone });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
        name,
        phone,
        address,
        password: hashedPassword,
        role: 'employee',
    });

    if (user) {
        res.status(201).json({
            _id: user.id,
            name: user.name,
            phone: user.phone,
            role: user.role,
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

// @desc    Update employee details (Phone, etc.)
// @route   PUT /api/admin/employee/:id
// @access  Private (Admin)
const updateEmployee = async (req, res) => {
    const { name, phone, address } = req.body;

    try {
        const employee = await User.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        if (name) employee.name = name;
        if (phone) employee.phone = phone;
        if (address) employee.address = address;

        const updatedEmployee = await employee.save();

        res.status(200).json({
            _id: updatedEmployee._id,
            name: updatedEmployee.name,
            phone: updatedEmployee.phone,
            role: updatedEmployee.role,
            address: updatedEmployee.address
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all employees
// @route   GET /api/admin/employees
// @access  Private (Admin)
const getAllEmployees = async (req, res) => {
    try {
        const employees = await User.find({ role: 'employee' }).select('-password');
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAdminStats,
    getAllPayments,
    addPayment,
    createEmployee,
    updateEmployee,
    getAllEmployees,
};
