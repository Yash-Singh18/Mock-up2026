import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, UserPlus, CheckCheck, ArrowLeft, Inbox, Gamepad2, Zap, Globe } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './Notifications.css';

const Notifications = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/');
            return;
        }
        fetchNotifications();
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/notifications/${user.armsoryID}`);
            if (res.ok) {
                const data = await res.json();
                setNotifications(data);
                // Mark all as read once the page is opened
                await fetch(`http://localhost:5000/api/notifications/${user.armsoryID}/read-all`, {
                    method: 'PUT'
                });
            }
        } catch { }
        setLoading(false);
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    const getInitials = (username) => {
        if (!username) return '?';
        return username.slice(0, 2).toUpperCase();
    };

    const getTypeIcon = (type) => {
        if (type === 'follow') return <UserPlus size={16} />;
        return <Bell size={16} />;
    };

    return (
        <div className="notif-page">
            <Navbar />
            <div className="notif-bg-glow" />

            <div className="notif-container">
                <div className="notif-header">
                    <button className="notif-back-btn" onClick={() => navigate(-1)}>
                        <ArrowLeft size={18} />
                    </button>
                    <div className="notif-title-group">
                        <Bell size={24} className="notif-title-icon" />
                        <h1 className="notif-title">NOTIFICATIONS</h1>
                    </div>
                    {notifications.length > 0 && (
                        <div className="notif-count-badge">{notifications.length}</div>
                    )}
                </div>

                {loading && (
                    <div className="notif-loading">
                        <div className="notif-spinner" />
                        <span>Loading notifications...</span>
                    </div>
                )}




                {!loading && (
                    <div className="notif-list">
                        {/* ── Hardcoded promo notification ── */}
                        <motion.div
                            className="notif-card notif-card--promo"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0 }}
                            onClick={() => navigate('/controller-reveal')}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="notif-avatar notif-avatar--promo">
                                <Gamepad2 size={20} />
                            </div>
                            <div className="notif-content">
                                <div className="notif-type-icon">
                                    <Zap size={16} />
                                </div>
                                <div className="notif-text">
                                    <span className="notif-from">VANGUARD STORE</span>
                                    <span className="notif-msg"> — Our new Apex-1 Controller just dropped. Hall-effect sticks, 60h battery, adaptive triggers. Click to explore! 🎮</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}>
                                    <span className="notif-time">Just now</span>
                                    <span className="notif-promo-tag">NEW CONTROLLER</span>
                                </div>
                            </div>
                            <div className="notif-unread-dot" style={{ background: '#ff4655', boxShadow: '0 0 6px #ff4655' }} />
                        </motion.div>

                        {/* ── Spider-Verse promo notification ── */}
                        <motion.div
                            className="notif-card notif-card--spidey"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.08 }}
                            onClick={() => navigate('/spider-verse')}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="notif-avatar notif-avatar--spidey">
                                <Globe size={20} />
                            </div>
                            <div className="notif-content">
                                <div className="notif-type-icon">
                                    <Zap size={16} />
                                </div>
                                <div className="notif-text">
                                    <span className="notif-from">SPIDER-VERSE</span>
                                    <span className="notif-msg"> — The multiverse is calling. Experience the cinematic journey of Spider-Man like never before. Click to enter! 🕸️</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}>
                                    <span className="notif-time">Just now</span>
                                    <span className="notif-spidey-tag">NEW EXPERIENCE</span>
                                </div>
                            </div>
                            <div className="notif-unread-dot" style={{ background: '#dc2626', boxShadow: '0 0 6px #dc2626' }} />
                        </motion.div>

                        {notifications.length > 0 && (
                            <>
                                <div className="notif-all-read-hint">
                                    <CheckCheck size={14} />
                                    <span>All notifications marked as read</span>
                                </div>
                                <AnimatePresence>
                                    {notifications.map((notif, i) => (
                                        <motion.div
                                            key={notif.notificationId}
                                            className={`notif-card ${!notif.read ? 'notif-card--unread' : ''}`}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.06 }}
                                        >
                                            <div className="notif-avatar">
                                                {getInitials(notif.fromUsername)}
                                            </div>
                                            <div className="notif-content">
                                                <div className="notif-type-icon">
                                                    {getTypeIcon(notif.type)}
                                                </div>
                                                <div className="notif-text">
                                                    <span className="notif-from">{notif.fromUsername}</span>
                                                    <span className="notif-msg"> {notif.message.replace(notif.fromUsername, '').trim()}</span>
                                                </div>
                                                <div className="notif-time">{formatTime(notif.timestamp)}</div>
                                            </div>
                                            {!notif.read && <div className="notif-unread-dot" />}
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;


