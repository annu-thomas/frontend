const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');

const instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Create Razorpay Order
// @route   POST /api/payment/create-order
// @access  Private (Customer)
const createOrder = async (req, res) => {
    const { amount } = req.body;

    if (!amount) {
        return res.status(400).json({ message: 'Please enter amount' });
    }

    const options = {
        amount: amount * 100, // Amount in paise
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
    };

    try {
        const order = await instance.orders.create(options);
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong', error });
    }
};

// @desc    Verify Razorpay Payment
// @route   POST /api/payment/verify-payment
// @access  Private (Customer)
const verifyPayment = async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
        // Save payment to database
        try {
            await Payment.create({
                customer: req.user.id,
                amount: amount,
                paymentMethod: 'Razorpay',
                paymentId: razorpay_payment_id,
                orderId: razorpay_order_id,
                notes: `Razorpay Payment Verified`
            });

            res.status(200).json({ message: "Payment verified successfully" });
        } catch (error) {
            res.status(500).json({ message: 'Error saving payment', error });
        }

    } else {
        res.status(400).json({ message: "Invalid signature" });
    }
};

module.exports = { createOrder, verifyPayment };
