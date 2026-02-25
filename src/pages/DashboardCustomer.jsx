import { useState, useEffect } from 'react';
import api from '../utils/api';
import { LineChart, Calendar, DollarSign, Package, CheckCircle, Clock } from 'lucide-react';

const DashboardCustomer = () => {
    const [data, setData] = useState({ records: [], payments: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/customer/dashboard');
                setData(res.data);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    const { records, payments } = data;

    // Calculate totals
    const totalRawWeight = records.reduce((acc, curr) => acc + curr.rawWeight, 0);
    const totalCost = records.reduce((acc, curr) => acc + (curr.totalCost || 0), 0);
    const totalPaid = payments.reduce((acc, curr) => acc + curr.amount, 0);
    const pendingAmount = totalCost - totalPaid;

    const handlePayment = async () => {
        if (pendingAmount <= 0) return;

        const res = await loadRazorpay();

        if (!res) {
            alert('Razorpay SDK failed to load. Are you online?');
            return;
        }

        try {
            // 1. Create Order
            const result = await api.post('/payment/create-order', { amount: pendingAmount });
            const { amount, id: order_id, currency } = result.data;

            // 2. Open Razorpay Options
            const options = {
                key: "rzp_test_RIZ6VfQgTUV4t6", // Enter the Key ID generated from the Dashboard
                amount: amount.toString(),
                currency: currency,
                name: "Elettaria Cardamom Dryer",
                description: "Payment for Drying Services",
                order_id: order_id,
                handler: async function (response) {
                    const data = {
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_signature: response.razorpay_signature,
                        amount: pendingAmount // Send original amount for verification/record
                    };

                    try {
                        const verifyRes = await api.post('/payment/verify-payment', data);
                        alert(verifyRes.data.message);
                        window.location.reload(); // Reload to update dashboard
                    } catch (error) {
                        console.log(error);
                        alert('Payment verification failed');
                    }
                },
                prefill: {
                    name: "Customer Name", // We could fetch user name from context if available
                    email: "customer@example.com",
                    contact: "9999999999"
                },
                notes: {
                    address: "Elettaria Cardamom Dryer Office"
                },
                theme: {
                    color: "#10b981" // emerald-500
                }
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();

        } catch (error) {
            console.error(error);
            alert('Error initiating payment');
        }
    };

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => {
                resolve(true);
            };
            script.onerror = () => {
                resolve(false);
            };
            document.body.appendChild(script);
        });
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">My Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-full mr-4">
                        <Package size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Raw Weight</p>
                        <p className="text-2xl font-bold text-gray-900">{totalRawWeight} kg</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full mr-4">
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Cost</p>
                        <p className="text-2xl font-bold text-gray-900">₹{totalCost.toFixed(2)}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-full mr-4">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Paid</p>
                        <p className="text-2xl font-bold text-gray-900">₹{totalPaid.toFixed(2)}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className={`p-3 rounded-full mr-4 ${pendingAmount > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                        <Clock size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Pending Amount</p>
                        <p className="text-2xl font-bold text-gray-900">₹{pendingAmount.toFixed(2)}</p>
                    </div>
                </div>
            </div>

            {/* Drying Records Table */}
            <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden mb-10">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <LineChart size={20} /> Drying Records
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Raw Weight</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dried Weight</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rate/Kg</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Cost</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {records.length > 0 ? (
                                records.map((record) => (
                                    <tr key={record._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(record.date || record.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.rawWeight} kg</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.driedWeight ? `${record.driedWeight} kg` : '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{record.ratePerKg}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                            {record.totalCost ? `₹${record.totalCost}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${record.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                    record.status === 'collected' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                {record.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">No records found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Payment Section */}
            <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden mb-10 p-6 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <DollarSign size={20} /> Payments
                </h3>
                <div className="text-right">
                    <p className="text-sm text-gray-500 mb-1">Outstanding Balance</p>
                    <p className="text-xl font-bold text-gray-900 mb-4">₹{pendingAmount > 0 ? pendingAmount.toFixed(2) : '0.00'}</p>
                    <button
                        onClick={handlePayment}
                        disabled={pendingAmount <= 0}
                        className={`px-6 py-2 rounded-md text-sm font-medium transition-colors
                            ${pendingAmount > 0
                                ? 'bg-primary text-white hover:bg-secondary shadow-md hover:shadow-lg'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                    >
                        Make Payment
                    </button>
                    {pendingAmount <= 0 && <p className="text-xs text-green-600 mt-2">No pending dues!</p>}
                </div>
            </div>
        </div>
    );
};

export default DashboardCustomer;
