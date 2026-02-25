const User = require('../models/User');
const DryingRecord = require('../models/DryingRecord');

// @desc    Get all customers
// @route   GET /api/employee/customers
// @access  Private (Employee/Admin)
const getCustomers = async (req, res) => {
    try {
        const customers = await User.find({ role: 'customer' }).select('-password');
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a new drying record (Raw weight)
// @route   POST /api/employee/record
// @access  Private (Employee/Admin)
const addDryingRecord = async (req, res) => {
    const { customerId, rawWeight, ratePerKg, date } = req.body;

    if (!customerId || !rawWeight || !ratePerKg) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    try {
        const record = await DryingRecord.create({
            customer: customerId,
            rawWeight,
            ratePerKg,
            date: date || new Date(),
        });

        res.status(201).json(record);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update drying record (Dried weight, Collection status)
// @route   PUT /api/employee/record/:id
// @access  Private (Employee/Admin)
const updateDryingRecord = async (req, res) => {
    const { driedWeight, status, collectionDate, date } = req.body;

    try {
        const record = await DryingRecord.findById(req.params.id);

        if (!record) {
            return res.status(404).json({ message: 'Record not found' });
        }

        if (driedWeight) record.driedWeight = driedWeight;
        if (status) record.status = status;
        if (collectionDate) record.collectionDate = collectionDate;
        if (date) record.date = date;

        // Recalculate cost if rawWeight or ratePerKg changes (though rawWeight usually doesn't change here, safety check)
        // Since we changed logic to Raw Weight * Rate, driedWeight no longer affects cost.
        // We just ensure totalCost is consistent if ratePerKg is there. 
        // Note: ratePerKg is not editable in this function currently, but if it were:
        if (record.rawWeight && record.ratePerKg) {
            record.totalCost = record.rawWeight * record.ratePerKg;
        }

        const updatedRecord = await record.save();

        res.status(200).json(updatedRecord);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all drying records
// @route   GET /api/employee/records
// @access  Private (Employee/Admin)
const getDryingRecords = async (req, res) => {
    try {
        const records = await DryingRecord.find().populate('customer', 'name phone').sort({ date: -1 });
        res.status(200).json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCustomers,
    addDryingRecord,
    updateDryingRecord,
    getDryingRecords,
};
