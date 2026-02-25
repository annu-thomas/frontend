const axios = require('axios');

const testApi = async () => {
    try {
        const API_URL = 'http://localhost:5000/api';

        // 1. Login as Employee (Manu Krishna)
        // Note: Assuming '123456' is the password based on manual knowledge or if not, I'll need to reset it. 
        // Wait, I don't know Manu Krishna's password. 
        // I know Amal Sunny's password is 'Amal@123'. Admin can fetch customers too?
        // Let's try to login as Admin to test the endpoint since Admin also uses it?
        // Actually, let's reset Manu Krishna's password to be sure or create a temp employee.
        // Or better, just use the Admin credentials since the route:
        // router.get('/customers', protect, authorize('employee', 'admin'), getCustomers);
        // allows admin too.

        console.log('Logging in as Admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            phone: 'amalsunny@gmail.com', // Using email as phone per backend logic flexibility?
            // Wait, backend login checks: const user = await User.findOne({ phone });
            // And my seedAdmin used phone: email. So this works.
            password: 'Amal@123'
        });

        const token = loginRes.data.token;
        console.log('Login successful. Token obtained.');

        // 2. Fetch Customers
        console.log('Fetching customers...');
        const customersRes = await axios.get(`${API_URL}/employee/customers`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('--- Customers Found ---');
        console.log(customersRes.data);
        console.log('-----------------------');

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
};

testApi();
