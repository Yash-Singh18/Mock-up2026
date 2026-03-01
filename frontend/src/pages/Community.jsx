import React, { useState, useEffect, useRef, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Users, User, Shield, UserPlus, UserX } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './Community.css';

const Community = () => {
    const { productId } = useParams();
    const navigate = useNavigate();
    const { user, setAuthModalOpen } = useContext(AuthContext);

    const [community, setCommunity] = useState(null);
    const [chats, setChats] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isMember, setIsMember] = useState(false);
    const [isMod, setIsMod] = useState(false);
    const [joining, setJoining] = useState(false);
    const [sending, setSending] = useState(false);
    const [modRequesting, setModRequesting] = useState(false);
    const [notification, setNotification] = useState('');

    const messagesContainerRef = useRef(null);
    const pollRef = useRef(null);

    const scrollToBottom = () => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    };

    const fetchCommunity = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/communities/${productId}`);
            if (res.ok) {
                const data = await res.json();
                setCommunity(data);
                if (user) {
                    setIsMember(data.members.includes(user.armsoryID));
                    setIsMod(data.mods.includes(user.armsoryID));
                }
            } else {
                setError('Community not found for this game.');
            }
        } catch (err) {
            setError('Failed to connect to server.');
        }
        setLoading(false);
    };

    const fetchChats = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/communities/${productId}/chats?limit=10`);
            if (res.ok) {
                const data = await res.json();
                setChats(data);
            }
        } catch (err) {
            console.error('Error fetching chats:', err);
        }
    };

    useEffect(() => {
        fetchCommunity();
        fetchChats();

        // Poll for new messages every 5 seconds
        pollRef.current = setInterval(() => {
            fetchChats();
        }, 5000);

        return () => {
            if (pollRef.current) clearInterval(pollRef.current);
        };
    }, [productId]);

    useEffect(() => {
        scrollToBottom();
    }, [chats]);

    useEffect(() => {
        if (user && community) {
            setIsMember(community.members.includes(user.armsoryID));
            setIsMod(community.mods.includes(user.armsoryID));
        }
    }, [user, community]);

    const handleJoin = async () => {
        if (!user) {
            setAuthModalOpen(true);
            return;
        }
        setJoining(true);
        try {
            const res = await fetch(`http://localhost:5000/api/communities/${productId}/join`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID })
            });
            const data = await res.json();
            if (res.ok) {
                setIsMember(true);
                setCommunity(data.community);
                showNotification('Joined community successfully!');
            } else {
                showNotification(data.message || 'Failed to join.');
            }
        } catch (err) {
            showNotification('Connection error.');
        }
        setJoining(false);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || sending) return;

        setSending(true);
        const msg = input.trim();
        setInput('');

        try {
            const res = await fetch(`http://localhost:5000/api/communities/${productId}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID, message: msg })
            });

            if (res.ok) {
                // Immediately add to local chats for responsiveness
                setChats(prev => [...prev, {
                    armsoryID: user.armsoryID,
                    username: user.username,
                    message: msg,
                    timestamp: new Date().toISOString()
                }]);
            }
        } catch (err) {
            console.error('Error sending message:', err);
        }
        setSending(false);
    };

    const handleRequestMod = async () => {
        if (!user) {
            setAuthModalOpen(true);
            return;
        }
        setModRequesting(true);
        try {
            const res = await fetch(`http://localhost:5000/api/communities/${productId}/mod-request`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID, username: user.username })
            });
            const data = await res.json();
            showNotification(data.message);
        } catch (err) {
            showNotification('Connection error.');
        }
        setModRequesting(false);
    };

    const handleKick = async (targetArmsoryID) => {
        if (!user || !isMod) return;
        if (!window.confirm('Remove this member from the community?')) return;
        try {
            const res = await fetch(`http://localhost:5000/api/communities/${productId}/members/${targetArmsoryID}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ modArmsoryID: user.armsoryID })
            });
            const data = await res.json();
            showNotification(data.message);
            if (res.ok) fetchCommunity();
        } catch {
            showNotification('Connection error.');
        }
    };

    const showNotification = (msg) => {
        setNotification(msg);
        setTimeout(() => setNotification(''), 3000);
    };

    const formatTime = (timestamp) => {
        const d = new Date(timestamp);
        return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return (
            <div className="community-page">
                <Navbar />
                <div className="community-loading">Loading community data...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="community-page">
                <Navbar />
                <div className="community-error">{error}</div>
            </div>
        );
    }

    return (
        <div className="community-page">
            <Navbar />

            <div className="community-container">
                <div className="community-header">
                    <div className="header-title-wrapper">
                        <Users size={24} className="community-icon-header" />
                        <div>
                            <h1 className="community-title">{community?.productName || 'COMMUNITY'}</h1>
                            <span className="community-members-count">
                                {community?.members?.length || 0} agents deployed
                            </span>
                        </div>
                    </div>

                    <div className="header-actions">
                        {isMember && !isMod && (
                            <button
                                className="mod-request-btn"
                                onClick={handleRequestMod}
                                disabled={modRequesting}
                                title="Request Moderator Status"
                            >
                                <Shield size={16} />
                                {modRequesting ? 'REQUESTING...' : 'REQUEST MOD'}
                            </button>
                        )}
                        {isMod && (
                            <span className="mod-badge">
                                <Shield size={14} /> MOD
                            </span>
                        )}
                        <button className="close-community-btn" onClick={() => navigate(-1)} title="Exit Community">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Notification toast */}
                <AnimatePresence>
                    {notification && (
                        <motion.div
                            className="community-notification"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            {notification}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Chat messages */}
                <div className="community-messages" ref={messagesContainerRef}>
                    {chats.length === 0 ? (
                        <div className="empty-chat-msg">
                            No transmissions yet. Be the first agent to report in.
                        </div>
                    ) : (
                        <AnimatePresence initial={false}>
                            {chats.map((chat, idx) => {
                                const isMe = user && chat.armsoryID === user.armsoryID;
                                return (
                                    <motion.div
                                        key={`${chat.timestamp}-${idx}`}
                                        className={`chat-bubble-wrapper ${isMe ? 'user-wrapper' : 'bot-wrapper'}`}
                                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                                    >
                                        <div className={`chat-icon ${isMe ? 'user-icon' : 'bot-icon'}`}>
                                            {chat.profilePic ? (
                                                <img src={chat.profilePic} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                                            ) : (
                                                <User size={16} />
                                            )}
                                        </div>
                                        <div className={`chat-bubble ${isMe ? 'user-bubble' : 'bot-bubble'}`}>
                                            <Link
                                                to={`/profile/${chat.armsoryID}`}
                                                className="chat-username chat-username--link"
                                            >
                                                {chat.username || 'Unknown Agent'}
                                            </Link>
                                            <div className="chat-text">{chat.message}</div>
                                            <div className="chat-time-row">
                                                <span className="chat-time">{formatTime(chat.timestamp)}</span>
                                                {isMod && !isMe && (
                                                    <button
                                                        className="kick-btn"
                                                        onClick={() => handleKick(chat.armsoryID)}
                                                        title="Kick member"
                                                    >
                                                        <UserX size={13} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    )}
                </div>

                {/* Join or Chat Input */}
                {!isMember ? (
                    <div className="community-join-bar">
                        <button className="join-community-btn" onClick={handleJoin} disabled={joining}>
                            <UserPlus size={18} />
                            {joining ? 'DEPLOYING...' : 'JOIN COMMUNITY'}
                        </button>
                    </div>
                ) : (
                    <form className="community-input-area" onSubmit={handleSend}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Transmit to community..."
                            className="chat-input"
                            disabled={sending}
                        />
                        <button type="submit" className="chat-send-btn" disabled={!input.trim() || sending}>
                            <Send size={18} />
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Community;
