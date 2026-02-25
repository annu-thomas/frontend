import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, DollarSign, TrendingUp, CreditCard, Plus } from 'lucide-react';

const DashboardAdmin = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const tabFromUrl = queryParams.get('tab');

    const [stats, setStats] = useState({ totalCustomers: 0, totalRevenue: 0, monthlyRevenue: [] });
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(tabFromUrl || 'overview'); // overview, payments, employees

    useEffect(() => {
        if (tabFromUrl) {
            setActiveTab(tabFromUrl);
        }
    }, [tabFromUrl]);

    // Payment Form - REMOVED as per request
    // const [showPaymentForm, setShowPaymentForm] = useState(false);
    // const [customers, setCustomers] = useState([]);
    // const [paymentData, setPaymentData] = useState({ customerId: '', amount: '', notes: '' });

    // Employee Form
    const [showEmployeeForm, setShowEmployeeForm] = useState(false);
    const [employees, setEmployees] = useState([]);
    const [employeeData, setEmployeeData] = useState({ name: '', phone: '', address: '', password: '' });

    // Edit Employee State
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [editEmployeeData, setEditEmployeeData] = useState({ name: '', phone: '', address: '' });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const statsRes = await api.get('/admin/stats');
            setStats(statsRes.data);

            const paymentsRes = await api.get('/admin/payments');
            setPayments(paymentsRes.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // fetchCustomers removed as it's no longer used for adding payments

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/admin/employees');
            setEmployees(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    // handleAddPayment removed

    const handleAddEmployee = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/employee', employeeData);
            alert('Employee Added');
            setShowEmployeeForm(false);
            setEmployeeData({ name: '', phone: '', address: '', password: '' });
            fetchEmployees();
        } catch (error) {
            alert(error.response?.data?.message || 'Error adding employee');
        }
    };

    const startEditEmployee = (employee) => {
        setEditingEmployee(employee._id);
        setEditEmployeeData({
            name: employee.name,
            phone: employee.phone,
            address: employee.address || ''
        });
        setShowEmployeeForm(false); // Ensure add form is closed
    };

    const cancelEditEmployee = () => {
        setEditingEmployee(null);
        setEditEmployeeData({ name: '', phone: '', address: '' });
    };

    const handleUpdateEmployee = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/admin/employee/${editingEmployee}`, editEmployeeData);
            alert('Employee Updated Successfully');
            setEditingEmployee(null);
            fetchEmployees();
        } catch (error) {
            alert(error.response?.data?.message || 'Error updating employee');
        }
    };

    const toggleEmployeeForm = () => {
        if (!showEmployeeForm) fetchEmployees();
        setEditingEmployee(null); // Ensure edit mode is off
        setShowEmployeeForm(!showEmployeeForm);
    };

    // Initial fetch when switching tabs
    useEffect(() => {
        if (activeTab === 'employees') {
            fetchEmployees();
        }
    }, [activeTab]);


    if (loading) return <div className="p-8 text-center">Loading Admin Stats...</div>;

    // Format data for chart
    const chartData = stats.monthlyRevenue && stats.monthlyRevenue.map(item => ({
        name: new Date(2024, item._id - 1).toLocaleString('default', { month: 'short' }), // Simplified year assumption
        total: item.total
    }));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <div className="flex gap-4">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-4 py-2 rounded-md font-medium ${activeTab === 'overview' ? 'bg-primary text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('payments')}
                        className={`px-4 py-2 rounded-md font-medium ${activeTab === 'payments' ? 'bg-primary text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
                    >
                        Payments
                    </button>
                    <button
                        onClick={() => setActiveTab('employees')}
                        className={`px-4 py-2 rounded-md font-medium ${activeTab === 'employees' ? 'bg-primary text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
                    >
                        Employees
                    </button>
                </div>
            </div>

            {activeTab === 'overview' && (
                <>
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-full mr-4">
                                <Users size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">Total Customers</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalCustomers}</p>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full mr-4">
                                <DollarSign size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
                                <p className="text-2xl font-bold text-gray-900">₹{stats.totalRevenue.toFixed(2)}</p>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                            <div className="p-3 bg-purple-50 text-purple-600 rounded-full mr-4">
                                <TrendingUp size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">Monthly Insight</p>
                                <p className="text-sm text-gray-500">Track profit trends below</p>
                            </div>
                        </div>
                    </div>

                    {/* Chart Section */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-10 h-96">
                        <h3 className="text-lg font-bold text-gray-800 mb-6">Monthly Revenue Overview</h3>
                        <ResponsiveContainer width="100%" height="90%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </>
            )}

            {activeTab === 'payments' && (
                <div className="bg-white shadow-md rounded-xl border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <CreditCard size={20} /> Payment History
                        </h2>
                        {/* Remove Add Payment Button as requested */}
                    </div>

                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Paid</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pending Amount</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {payments.map(payment => (
                                <tr key={payment._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(payment.paymentDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {payment.customer?.name}
                                        <br />
                                        <span className="text-xs text-gray-400">{payment.customer?.phone}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                                        ₹{payment.amount}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-red-500">
                                        {/* Show Pending Amount if available from backend */}
                                        {payment.pendingAmount !== undefined ? `₹${payment.pendingAmount}` : '-'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'employees' && (
                <div className="bg-white shadow-md rounded-xl border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <Users size={20} /> Employee Management
                        </h2>
                        {!editingEmployee && (
                            <button
                                onClick={toggleEmployeeForm}
                                className="bg-emerald-600 text-white px-3 py-2 rounded-md hover:bg-emerald-700 flex items-center gap-2 text-sm"
                            >
                                <Plus size={16} /> Add Employee
                            </button>
                        )}
                    </div>

                    {/* Add Employee Form */}
                    {showEmployeeForm && (
                        <div className="p-6 bg-gray-50 border-b border-gray-200 animate-fade-in">
                            <h3 className="text-md font-bold mb-4">Add New Employee</h3>
                            <form onSubmit={handleAddEmployee} className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                    <input
                                        type="text"
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm"
                                        required
                                        value={employeeData.name}
                                        onChange={e => setEmployeeData({ ...employeeData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone/Credential</label>
                                    <input
                                        type="text"
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm"
                                        required
                                        value={employeeData.phone}
                                        onChange={e => setEmployeeData({ ...employeeData, phone: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                    <input
                                        type="text"
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm"
                                        required
                                        value={employeeData.address}
                                        onChange={e => setEmployeeData({ ...employeeData, address: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                    <input
                                        type="password"
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm"
                                        required
                                        value={employeeData.password}
                                        onChange={e => setEmployeeData({ ...employeeData, password: e.target.value })}
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md hover:bg-secondary text-sm">Save</button>
                                    <button type="button" onClick={() => setShowEmployeeForm(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 text-sm">Cancel</button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Edit Employee Form */}
                    {editingEmployee && (
                        <div className="p-6 bg-blue-50 border-b border-blue-200 animate-fade-in">
                            <h3 className="text-md font-bold mb-4 text-blue-800">Edit Employee</h3>
                            <form onSubmit={handleUpdateEmployee} className="grid md:grid-cols-3 gap-4 items-end">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                    <input
                                        type="text"
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm"
                                        value={editEmployeeData.name}
                                        onChange={e => setEditEmployeeData({ ...editEmployeeData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone (Credential)</label>
                                    <input
                                        type="text"
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm"
                                        required
                                        value={editEmployeeData.phone}
                                        onChange={e => setEditEmployeeData({ ...editEmployeeData, phone: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                    <input
                                        type="text"
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm"
                                        value={editEmployeeData.address}
                                        onChange={e => setEditEmployeeData({ ...editEmployeeData, address: e.target.value })}
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm">Update</button>
                                    <button type="button" onClick={cancelEditEmployee} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 text-sm">Cancel</button>
                                </div>
                            </form>
                        </div>
                    )}

                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {employees.map(employee => (
                                <tr key={employee._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {employee.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {employee.phone}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {employee.address}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                        {employee.role}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <button
                                            onClick={() => startEditEmployee(employee)}
                                            className="text-indigo-600 hover:text-indigo-900 font-medium"
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default DashboardAdmin;
