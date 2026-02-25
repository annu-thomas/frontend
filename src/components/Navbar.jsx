import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const handleLogoutClick = () => {
        setShowLogoutConfirm(true);
        setIsOpen(false); // Close mobile menu if open
    };

    const confirmLogout = () => {
        logout();
        setShowLogoutConfirm(false);
        navigate('/');
    };

    const cancelLogout = () => {
        setShowLogoutConfirm(false);
    };

    const getDashboardLink = () => {
        if (!user) return '/';
        if (user.role === 'admin') return '/admin';
        if (user.role === 'employee') return '/employee';
        return '/dashboard'; // customer
    };

    return (
        <>
            <nav className="bg-white shadow-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <Link to="/" className="text-xl font-bold text-primary flex items-center gap-2">
                                Elettaria Cardamom Dryer
                            </Link>
                        </div>

                        <div className="hidden md:flex items-center space-x-4">
                            <Link to="/" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">
                                Home
                            </Link>

                            {user && user.role === 'admin' && (
                                <>
                                    <Link to="/admin?tab=overview" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">Overview</Link>
                                    <Link to="/admin?tab=payments" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">Payments</Link>
                                    <Link to="/admin?tab=employees" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">Employees</Link>
                                </>
                            )}

                            {user && user.role === 'employee' && (
                                <>
                                    <Link to="/employee?tab=records" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">Records</Link>
                                    <Link to="/employee?tab=customers" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">Customers</Link>
                                    <Link to="/employee?tab=new" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">New Entry</Link>
                                </>
                            )}

                            {user && user.role === 'customer' && (
                                <Link to="/dashboard" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">
                                    My Dashboard
                                </Link>
                            )}

                            {!user && (
                                <>
                                    <Link to="/login" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">
                                        Sign In
                                    </Link>
                                    <Link to="/register" className="bg-primary text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-secondary transition">
                                        Register
                                    </Link>
                                </>
                            )}

                            {user && (
                                <div className="flex items-center gap-4 ml-4">
                                    <span className="text-sm text-gray-500">Hello, {user.name}</span>
                                    <button
                                        onClick={handleLogoutClick}
                                        className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-md text-sm font-medium hover:bg-red-100 transition"
                                    >
                                        <LogOut size={16} />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Mobile menu button */}
                        <div className="md:hidden flex items-center">
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="text-gray-700 hover:text-primary focus:outline-none"
                            >
                                {isOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isOpen && (
                    <div className="md:hidden">
                        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white shadow-lg">
                            <Link to="/" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">
                                Home
                            </Link>

                            {user && user.role === 'admin' && (
                                <>
                                    <Link to="/admin?tab=overview" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">Overview</Link>
                                    <Link to="/admin?tab=payments" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">Payments</Link>
                                    <Link to="/admin?tab=employees" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">Employees</Link>
                                </>
                            )}

                            {user && user.role === 'employee' && (
                                <>
                                    <Link to="/employee?tab=records" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">Records</Link>
                                    <Link to="/employee?tab=customers" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">Customers</Link>
                                    <Link to="/employee?tab=new" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">New Entry</Link>
                                </>
                            )}

                            {user && user.role === 'customer' && (
                                <Link to="/dashboard" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">
                                    My Dashboard
                                </Link>
                            )}

                            {!user && (
                                <>
                                    <Link to="/login" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">
                                        Sign In
                                    </Link>
                                    <Link to="/register" className="block text-gray-700 hover:text-primary px-3 py-2 rounded-md text-base font-medium">
                                        Register
                                    </Link>
                                </>
                            )}

                            {user && (
                                <button
                                    onClick={handleLogoutClick}
                                    className="w-full text-left flex items-center gap-2 text-red-600 px-3 py-2 rounded-md text-base font-medium hover:bg-red-50"
                                >
                                    <LogOut size={16} />
                                    Logout
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            {/* Logout Confirmation Modal */}
            {showLogoutConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 transform transition-all scale-100">
                        <div className="text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                                <LogOut className="h-6 w-6 text-red-600" />
                            </div>
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Sign Out</h3>
                            <p className="mt-2 text-sm text-gray-500">
                                Are you sure you want to sign out of your account?
                            </p>
                        </div>
                        <div className="mt-6 flex gap-3 justify-center">
                            <button
                                type="button"
                                className="inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:text-sm"
                                onClick={cancelLogout}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:text-sm"
                                onClick={confirmLogout}
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
