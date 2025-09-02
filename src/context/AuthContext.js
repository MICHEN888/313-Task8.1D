import React, { createContext, useState, useContext, useEffect } from 'react';
import * as authApi from '../api/auth';

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setCurrentUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (account, password) => {
        try {
            const response = await authApi.login(account, password);
            const user = {
                id: response.data.user.id,
                name: response.data.user.username,
                token: response.data.user.id
            };
            setCurrentUser(user);
            localStorage.setItem('user', JSON.stringify(user));
            return response;
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const response = await authApi.register(userData);
            const loginResponse = await authApi.login(userData.account, userData.password);
            const user = {
                id: loginResponse.data.user.id,
                name: loginResponse.data.user.username,
                token: loginResponse.data.user.id
            };
            setCurrentUser(user);
            localStorage.setItem('user', JSON.stringify(user));
            return response;
        } catch (error) {
            console.error("Registration failed", error);
            throw error;
        }
    };

    const logout = () => {
        setCurrentUser(null);
        localStorage.removeItem('user');
    };

    const value = {
        currentUser,
        login,
        register,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}