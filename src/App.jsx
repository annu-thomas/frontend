import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import DashboardCustomer from './pages/DashboardCustomer';
import DashboardEmployee from './pages/DashboardEmployee';
import DashboardAdmin from './pages/DashboardAdmin';
import { useEffect } from 'react';

function App() {
  useEffect(() => {
    console.log("App mounted");
  }, []);

  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes placeholder - will implement Dashboard pages next */}
            <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
              <Route path="/dashboard" element={<DashboardCustomer />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={['employee', 'admin']} />}>
              <Route path="/employee" element={<DashboardEmployee />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<DashboardAdmin />} />
            </Route>

          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
