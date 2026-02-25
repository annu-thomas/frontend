const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected for seeding');

        const email = 'amalsunny@gmail.com';
        const password = 'Amal@123';

        // Check if admin exists
        const userExists = await User.findOne({ phone: email });

        if (userExists) {
            console.log('Admin user already exists');
            process.exit();
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create admin user
        // storing email in phone field as requested by workflow availability
        const admin = await User.create({
            name: 'Amal Sunny',
            phone: email, // storing email here
            address: 'Admin Office',
            password: hashedPassword,
            role: 'admin',
        });

        console.log(`Admin created: ${admin.name} (${admin.phone})`);
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedAdmin();
