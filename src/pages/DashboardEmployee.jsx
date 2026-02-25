import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/api';
import { Plus, Search, Edit2, Save, X } from 'lucide-react';

const DashboardEmployee = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const tabFromUrl = queryParams.get('tab');

    const [activeTab, setActiveTab] = useState(tabFromUrl || 'records'); // records, new, customers

    useEffect(() => {
        if (tabFromUrl) {
            setActiveTab(tabFromUrl);
        }
    }, [tabFromUrl]);
    const [records, setRecords] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // New Record Form State
    const [formData, setFormData] = useState({
        customerId: '',
        rawWeight: '',
        ratePerKg: '200',
        date: new Date().toISOString().split('T')[0], // Default to today
    });

    // Edit State
    const [editingId, setEditingId] = useState(null);
    const [editData, setEditData] = useState({ driedWeight: '', status: '', collectionDate: '', date: '' });

    useEffect(() => {
        fetchData();
        fetchCustomers();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('/employee/records');
            setRecords(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            const res = await api.get('/employee/customers');
            setCustomers(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/employee/record', formData);
            alert('Record Added Successfully');
            setFormData({ customerId: '', rawWeight: '', ratePerKg: '200', date: new Date().toISOString().split('T')[0] });
            setActiveTab('records');
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error adding record');
        }
    };

    const startEdit = (record) => {
        setEditingId(record._id);
        setEditData({
            driedWeight: record.driedWeight || '',
            status: record.status,
            collectionDate: record.collectionDate ? record.collectionDate.split('T')[0] : '',
            date: record.date ? record.date.split('T')[0] : '',
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditData({});
    };

    const handleUpdate = async (id) => {
        try {
            await api.put(`/employee/record/${id}`, editData);
            setEditingId(null);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Update failed');
        }
    };

    // Filter records
    const filteredRecords = records.filter(record =>
        record.customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.customer?.phone.includes(searchTerm)
    );

    // Filter customers
    const filteredCustomers = customers.filter(customer =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm)
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Employee Dashboard</h1>
                <div className="flex gap-4 mt-4 md:mt-0">
                    <button
                        onClick={() => setActiveTab('records')}
                        className={`px-4 py-2 rounded-md font-medium ${activeTab === 'records' ? 'bg-primary text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
                    >
                        View Records
                    </button>
                    <button
                        onClick={() => setActiveTab('customers')}
                        className={`px-4 py-2 rounded-md font-medium ${activeTab === 'customers' ? 'bg-primary text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
                    >
                        Customers
                    </button>
                    <button
                        onClick={() => setActiveTab('new')}
                        className={`px-4 py-2 rounded-md font-medium flex items-center gap-2 ${activeTab === 'new' ? 'bg-primary text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
                    >
                        <Plus size={18} /> New Entry
                    </button>
                </div>
            </div>

            {activeTab === 'new' && (
                <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100 max-w-2xl mx-auto">
                    <h2 className="text-xl font-bold mb-6">Add New Drying Record</h2>
                    <form onSubmit={handleCreate} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Customer</label>
                            <select
                                required
                                className="w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-primary focus:border-primary"
                                value={formData.customerId}
                                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                            >
                                <option value="">-- Select Customer --</option>
                                {customers.map(c => (
                                    <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>
                                ))}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Raw Weight (kg)</label>
                                <input
                                    type="number"
                                    required
                                    className="w-full border-gray-300 rounded-md shadow-sm p-2 border"
                                    value={formData.rawWeight}
                                    onChange={(e) => setFormData({ ...formData, rawWeight: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Rate per Kg (₹)</label>
                                <input
                                    type="number"
                                    required
                                    className="w-full border-gray-300 rounded-md shadow-sm p-2 border"
                                    value={formData.ratePerKg}
                                    onChange={(e) => setFormData({ ...formData, ratePerKg: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full border-gray-300 rounded-md shadow-sm p-2 border"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setActiveTab('records')}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-secondary"
                            >
                                Create Record
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {activeTab === 'records' && (
                <div className="bg-white shadow-md rounded-xl border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-gray-800">Drying Records</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search customer..."
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Raw Wt</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dried Wt</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {loading ? (
                                    <tr><td colSpan="6" className="text-center py-4">Loading...</td></tr>
                                ) : filteredRecords.map((record) => (
                                    <tr key={record._id} className="hover:bg-gray-50">
                                        {editingId === record._id ? (
                                            <>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="date"
                                                        className="border-gray-300 rounded p-1 border text-sm"
                                                        value={editData.date}
                                                        onChange={(e) => setEditData({ ...editData, date: e.target.value })}
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {record.customer?.name}
                                                    <br />
                                                    <span className="text-xs text-gray-400">{record.customer?.phone}</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.rawWeight} kg</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="number"
                                                        className="w-20 border-gray-300 rounded p-1 border text-sm"
                                                        value={editData.driedWeight}
                                                        onChange={(e) => setEditData({ ...editData, driedWeight: e.target.value })}
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <select
                                                        className="border-gray-300 rounded p-1 border text-sm"
                                                        value={editData.status}
                                                        onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                                                    >
                                                        <option value="processing">Processing</option>
                                                        <option value="completed">Completed</option>
                                                        <option value="collected">Collected</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handleUpdate(record._id)} className="text-green-600 hover:text-green-900"><Save size={18} /></button>
                                                        <button onClick={cancelEdit} className="text-red-600 hover:text-red-900"><X size={18} /></button>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {record.date ? new Date(record.date).toLocaleDateString() : new Date(record.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {record.customer?.name}
                                                    <br />
                                                    <span className="text-xs text-gray-400">{record.customer?.phone}</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.rawWeight} kg</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {record.driedWeight ? `${record.driedWeight} kg` : '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                        ${record.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                            record.status === 'collected' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                        {record.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    {record.status !== 'collected' && (
                                                        <button onClick={() => startEdit(record)} className="text-indigo-600 hover:text-indigo-900">
                                                            <Edit2 size={18} />
                                                        </button>
                                                    )}
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'customers' && (
                <div className="bg-white shadow-md rounded-xl border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-gray-800">Customers</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search customer..."
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredCustomers.map(customer => (
                                    <tr key={customer._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {customer.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {customer.phone}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {customer.address}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardEmployee;
