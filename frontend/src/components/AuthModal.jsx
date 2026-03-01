import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import './AuthModal.css';

const AuthModal = () => {
    const { isAuthModalOpen, setAuthModalOpen, login, register, verifyOTP } = useContext(AuthContext);

    const [mode, setMode] = useState('login');
    const [formData, setFormData] = useState({
        identifier: '',
        userpassword: '',
        name: '',
        age: '',
        email: ''
    });
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    React.useEffect(() => {
        if (!isAuthModalOpen) {
            setMode('login');
            setError('');
            setMessage('');
            setOtp('');
            setFormData({
                identifier: '',
                userpassword: '',
                name: '',
                age: '',
                email: ''
            });
        }
    }, [isAuthModalOpen]);

    if (!isAuthModalOpen) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        const res = await login(formData.identifier, formData.userpassword);
        if (!res.success) setError(res.message);
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        const res = await register({
            name: formData.name,
            age: formData.age,
            email: formData.email,
            userpassword: formData.userpassword
        });
        if (res.success) {
            setMessage(`OTP sent to your email (Mock: ${res.mockOtp})`);
            setMode('otp');
        } else {
            setError(res.message);
        }
    };

    const handleOTP = async (e) => {
        e.preventDefault();
        setError('');
        const res = await verifyOTP(formData.email, otp);
        if (!res.success) setError(res.message);
    };

    return (
        <div className="auth-modal-overlay">
            <div className="auth-modal glass">
                <button className="auth-close-btn" onClick={() => setAuthModalOpen(false)}>×</button>

                {mode === 'login' && (
                    <form onSubmit={handleLogin} className="auth-form">
                        <h2>Login</h2>
                        {error && <p className="auth-error">{error}</p>}
                        <input type="text" name="identifier" placeholder="UserID / Email / Username" onChange={handleChange} required />
                        <input type="password" name="userpassword" placeholder="Password" onChange={handleChange} required />
                        <button type="submit" className="btn-primary auth-submit">Login</button>
                        <p className="auth-switch">Don't have an account? <span onClick={() => { setMode('register'); setError(''); }}>Register</span></p>
                    </form>
                )}

                {mode === 'register' && (
                    <form onSubmit={handleRegister} className="auth-form">
                        <h2>Register</h2>
                        {error && <p className="auth-error">{error}</p>}
                        <input type="text" name="name" placeholder="Name" onChange={handleChange} required />
                        <input type="number" name="age" placeholder="Age" onChange={handleChange} required />
                        <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
                        <input type="password" name="userpassword" placeholder="Password" onChange={handleChange} required />
                        <button type="submit" className="btn-primary auth-submit">Send OTP</button>
                        <p className="auth-switch">Already have an account? <span onClick={() => { setMode('login'); setError(''); }}>Login</span></p>
                    </form>
                )}

                {mode === 'otp' && (
                    <form onSubmit={handleOTP} className="auth-form">
                        <h2>Enter OTP</h2>
                        {message && <p className="auth-success">{message}</p>}
                        {error && <p className="auth-error">{error}</p>}
                        <input type="text" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} required />
                        <button type="submit" className="btn-primary auth-submit">Verify & Register</button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthModal;
