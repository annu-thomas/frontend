import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Users, Briefcase, Shield } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({
    phone: '',
    password: '',
  });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get role from query param, e.g. /login?role=admin
  const searchParams = new URLSearchParams(location.search);
  const roleParam = searchParams.get('role');

  const { phone, password } = formData;

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    // Default to customer if no role param, although UI forces selection now
    const targetRole = roleParam || 'customer';
    const res = await login(phone, password, targetRole);
    if (res.success) {
      if (targetRole === 'admin') navigate('/admin');
      else if (targetRole === 'employee') navigate('/employee');
      else navigate('/dashboard');
    } else {
      setError(res.message);
    }
  };

  // Render Role Selection if no role is specified
  if (!roleParam) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl w-full text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-8">Select Your Role</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Customer Card */}
            <Link to="/login?role=customer" className="group bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 border border-gray-100 flex flex-col items-center">
              <div className="bg-emerald-100 p-4 rounded-full mb-6 group-hover:bg-emerald-200 transition">
                <Users size={48} className="text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Customer</h3>
              <p className="text-gray-500 text-sm">View drying status and costs</p>
            </Link>

            {/* Employee Card */}
            <Link to="/login?role=employee" className="group bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 border border-gray-100 flex flex-col items-center">
              <div className="bg-blue-100 p-4 rounded-full mb-6 group-hover:bg-blue-200 transition">
                <Briefcase size={48} className="text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Employee</h3>
              <p className="text-gray-500 text-sm">Manage daily drying collection</p>
            </Link>

            {/* Admin Card */}
            <Link to="/login?role=admin" className="group bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 border border-gray-100 flex flex-col items-center">
              <div className="bg-purple-100 p-4 rounded-full mb-6 group-hover:bg-purple-200 transition">
                <Shield size={48} className="text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Admin</h3>
              <p className="text-gray-500 text-sm">Financial oversight & reports</p>
            </Link>
          </div>
          <div className="mt-12">
            <Link to="/" className="text-gray-500 hover:text-gray-900 text-sm font-medium">← Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  // Render Login Form if role IS specified
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 capitalize">
            {roleParam} Sign In
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Welcome back to Cardamom Manager
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={onSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div className="mb-4">
              <label htmlFor="phone" className="sr-only">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Phone Number"
                value={phone}
                onChange={onChange}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Password"
                value={password}
                onChange={onChange}
              />
            </div>
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition"
            >
              Sign in
            </button>
          </div>
        </form>

        <div className="flex flex-col items-center gap-4 mt-6">
          {roleParam === 'customer' && (
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="font-medium text-primary hover:text-secondary">
                Register here
              </Link>
            </p>
          )}
          <Link to="/login" className="text-sm text-gray-500 hover:text-gray-900">
            ← Choose a different role
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
