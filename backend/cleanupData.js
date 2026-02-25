const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const DryingRecord = require('./models/DryingRecord');

dotenv.config();

const cleanup = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected');

        // Check for 'sajan'
        // Using case-insensitive regex for looser matching
        const sajan = await User.findOne({ name: { $regex: /sajan/i } });
        if (sajan) {
            console.log(`Found user 'sajan': ${sajan.name} (${sajan.role})`);
        } else {
            console.log("User 'sajan' NOT found.");
        }

        // List all users to be sure
        const allUsers = await User.find({}, 'name role phone');
        console.log('--- All Users ---');
        allUsers.forEach(u => console.log(`${u.name} | ${u.role} | ${u.phone}`));
        console.log('-----------------');

        // Remove Test Data
        const res1 = await User.deleteMany({ phone: { $in: ['9999999999', '8888888888'] } });
        console.log(`Deleted ${res1.deletedCount} test users.`);

        // Remove records associated with test customer if needed, 
        // but since we deleted by phone, we'd need the ID. 
        // simpler to just delete the users as requested.

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

cleanup();
