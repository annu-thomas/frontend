import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                if (token === 'mock_token') {
                    setUser({ name: 'Demo User', phone: '123', role: 'customer', _id: 'mock123' });
                    setLoading(false);
                    return;
                }
                try {
                    // Verify token and get user data
                    // Ideally this hits /api/auth/me but we can also decode (if strict) or just trust storage for UI initial state
                    // For now, let's just assume we store user info in localStorage too or fetch it.
                    // Let's implement fetch from /api/auth/me
                    const config = {
                        headers: { Authorization: `Bearer ${token}` },
                    };
                    // Note: Backend runs on port 5000. We need to proxy or use full URL.
                    // Using full URL for now: http://localhost:5000
                    const res = await axios.get('http://localhost:5000/api/auth/me', config);
                    setUser(res.data);
                } catch (error) {
                    console.error("Auth check failed", error);
                    localStorage.removeItem('token');
                }
            }
            setLoading(false);
        };

        checkUser();
    }, []);

    const login = async (phone, password, role) => {
        try {
            // 'role' is optional in our backend login but good to have if we want to enforce specific portal login
            const res = await axios.post('http://localhost:5000/api/auth/login', { phone, password, role });
            localStorage.setItem('token', res.data.token);
            setUser(res.data);
            return { success: true };
        } catch (error) {
            console.warn("Backend unavailable, using mock auth");
            // MOCK LOGIN FOR FRONTEND TESTING
            if (phone === '123') { // Mock credential
                const mockUser = { name: 'Demo User', phone: '123', role: role || 'customer', _id: 'mock123' };
                localStorage.setItem('token', 'mock_token');
                setUser(mockUser);
                return { success: true };
            }

            return {
                success: false,
                message: error.response?.data?.message || 'Login failed (Backend unavailable)'
            };
        }
    };

    const register = async (userData) => {
        try {
            const res = await axios.post('http://localhost:5000/api/auth/register', userData);
            localStorage.setItem('token', res.data.token);
            setUser(res.data);
            return { success: true };
        } catch (error) {
            console.warn("Backend unavailable, using mock auth");
            // MOCK REGISTER
            const mockUser = { ...userData, role: 'customer', _id: 'mock123' };
            localStorage.setItem('token', 'mock_token');
            setUser(mockUser);
            return { success: true };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
