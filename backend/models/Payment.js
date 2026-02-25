const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    paymentDate: {
        type: Date,
        default: Date.now,
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'Razorpay'],
        default: 'Cash',
    },
    paymentId: {
        type: String, // Razorpay Payment ID
    },
    orderId: {
        type: String, // Razorpay Order ID
    },
    notes: {
        type: String,
    },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
