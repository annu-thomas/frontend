const mongoose = require('mongoose');

const dryingRecordSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    rawWeight: {
        type: Number,
        required: true,
    },
    driedWeight: {
        type: Number,
        default: 0,
    },
    ratePerKg: {
        type: Number,
        required: true,
    },
    totalCost: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        enum: ['processing', 'completed', 'collected'],
        default: 'processing',
    },
    date: {
        type: Date,
        default: Date.now,
    },
    collectionDate: {
        type: Date,
    },
}, { timestamps: true });

// Middleware to calculate total cost before saving
dryingRecordSchema.pre('save', function (next) {
    if (this.rawWeight && this.ratePerKg) {
        this.totalCost = this.rawWeight * this.ratePerKg;
    }
    next();
});

module.exports = mongoose.model('DryingRecord', dryingRecordSchema);
