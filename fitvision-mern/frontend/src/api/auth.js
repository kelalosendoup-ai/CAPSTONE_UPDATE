import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

// Signup function
export const signup = async (userData) => {
    try {
        const response = await axios.post(`${API_URL}/signup`, userData);
        return response.data;
    } catch (error) {
        if (error.response && error.response.data) {
            throw new Error(error.response.data.message);
        }
        throw new Error('Network error. Please try again.');
    }
};

// Login function
export const login = async (credentials) => {
    try {
        const response = await axios.post(`${API_URL}/login`, credentials);
        return response.data;
    } catch (error) {
        if (error.response && error.response.data) {
            throw new Error(error.response.data.message);
        }
        throw new Error('Network error. Please try again.');
    }
};

// Verify token function
export const verifyToken = async (token) => {
    try {
        const response = await axios.get(`${API_URL}/verify`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw new Error('Invalid token');
    }
};