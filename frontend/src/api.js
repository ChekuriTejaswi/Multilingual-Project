const API_URL = 'http://localhost:8080/api/auth';

export const login = async (credentials) => {
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials),
        });
        return response;
    } catch (error) {
        console.error("Login error:", error);
        throw error;
    }
};

export const signup = async (user) => {
    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user),
        });
        return response;
    } catch (error) {
        console.error("Signup error:", error);
        throw error;
    }
}

export const getUsers = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = user?.accessToken || user?.token; // Adjust based on actual response structure

    if (!token) return [];

    try {
        const response = await fetch('http://localhost:8080/api/users', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) throw new Error('Failed to fetch users');
        return await response.json();
    } catch (error) {
        console.error("Fetch users error:", error);
        throw error;
    }
};
