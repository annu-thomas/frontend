const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const DryingRecord = require('./models/DryingRecord');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected for seeding');

        // Create Customer
        const customerPhone = '9999999999';
        let customer = await User.findOne({ phone: customerPhone });
        if (!customer) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('123456', salt);
            customer = await User.create({
                name: 'Test Customer',
                phone: customerPhone,
                address: 'Test Address',
                password: hashedPassword,
                role: 'customer'
            });
            console.log('Test Customer Created');
        } else {
            console.log('Test Customer already exists');
        }

        // Create Employee
        const employeePhone = '8888888888';
        let employee = await User.findOne({ phone: employeePhone });
        if (!employee) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('123456', salt);
            employee = await User.create({
                name: 'Test Employee',
                phone: employeePhone,
                address: 'Factory',
                password: hashedPassword,
                role: 'employee'
            });
            console.log('Test Employee Created');
        } else {
            console.log('Test Employee already exists');
        }

        // Create Drying Record
        const record = await DryingRecord.create({
            customer: customer._id,
            rawWeight: 100,
            ratePerKg: 200,
            date: new Date(),
            status: 'processing'
        });
        console.log('Test Drying Record Created');

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();
