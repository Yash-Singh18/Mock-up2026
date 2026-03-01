import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthModalOpen, setAuthModalOpen] = useState(false);

    useEffect(() => {
        fetchSession();
    }, []);

    const fetchSession = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/users/session');
            if (res.ok) {
                const data = await res.json();
                setUser(data);
            } else {
                setUser(null);
            }
        } catch (error) {
            console.error('Session fetch error', error);
        }
    };

    const login = async (identifier, userpassword) => {
        const res = await fetch('http://localhost:5000/api/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier, userpassword })
        });
        const data = await res.json();
        if (res.ok) {
            setUser(data.user);
            setAuthModalOpen(false);
            return { success: true };
        }
        return { success: false, message: data.message };
    };

    const logout = async () => {
        const res = await fetch('http://localhost:5000/api/users/logout', {
            method: 'POST'
        });
        if (res.ok) {
            setUser(null);
        }
    };

    const register = async (userData) => {
        const res = await fetch('http://localhost:5000/api/users/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        const data = await res.json();
        if (res.ok) {
            return { success: true, message: data.message, mockOtp: data.mockOtp };
        }
        return { success: false, message: data.message };
    };

    const verifyOTP = async (email, otp) => {
        const res = await fetch('http://localhost:5000/api/users/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp })
        });
        const data = await res.json();
        if (res.ok) {
            setUser(data.user);
            setAuthModalOpen(false);
            return { success: true };
        }
        return { success: false, message: data.message };
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthModalOpen,
            setAuthModalOpen,
            login,
            logout,
            register,
            verifyOTP,
            fetchSession
        }}>
            {children}
        </AuthContext.Provider>
    );
};
