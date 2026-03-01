import React, { useState, useEffect, useRef, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, Send, Bot, User, Trash2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import { CartContext } from '../context/CartContext';
import './Chatbot.css';

const Chatbot = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [popupProduct, setPopupProduct] = useState(null);
    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const [spriteY, setSpriteY] = useState(0);
    const [showSprite, setShowSprite] = useState(false);

    const { fetchCart } = useContext(CartContext);

    // Initial greeting
    useEffect(() => {
        setMessages([
            { id: Date.now(), role: 'assistant', content: 'V-STORE Operations Online. How can I assist with your loadout today, agent?' }
        ]);
    }, []);

    const scrollToBottom = () => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    /* ── Scroll sprite tracking ── */
    const handleMessagesScroll = () => {
        const el = messagesContainerRef.current;
        if (!el) return;
        const scrollable = el.scrollHeight - el.clientHeight;
        if (scrollable <= 0) {
            setShowSprite(false);
            return;
        }
        setShowSprite(true);
        const progress = el.scrollTop / scrollable;
        // Keep sprite within the visible area with some padding
        const maxY = el.clientHeight - 64; // 64px = sprite height
        setSpriteY(progress * maxY);
    };

    useEffect(() => {
        const el = messagesContainerRef.current;
        if (!el) return;
        el.addEventListener('scroll', handleMessagesScroll);
        // Initial check
        handleMessagesScroll();
        return () => el.removeEventListener('scroll', handleMessagesScroll);
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input.trim();
        setInput('');

        // Add user message to UI immediately
        const newUserMessage = { id: Date.now(), role: 'user', content: userMsg };
        setMessages(prev => [...prev, newUserMessage]);
        setIsTyping(true);

        try {
            const res = await fetch('http://localhost:5000/api/chatbot/message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg })
            });

            const data = await res.json();

            if (res.ok) {
                setMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: data.reply }]);

                // Handle visual metadata popup
                if (data.actionMetadata && data.actionMetadata.type === 'ADD_TO_CART') {
                    setPopupProduct(data.actionMetadata.product);
                    fetchCart(); // Sync global cart navbar count
                    setTimeout(() => setPopupProduct(null), 3500);
                }
            } else {
                setMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: data.error || 'System error. Unable to establish uplink.' }]);
            }
        } catch (err) {
            setMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: 'Connection severed. Please check your network and try again.' }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleClearHistory = async () => {
        try {
            await fetch('http://localhost:5000/api/chatbot/history', { method: 'DELETE' });
            setMessages([{ id: Date.now(), role: 'assistant', content: 'Memory wiped. V-STORE Operations Online. Ready for new orders.' }]);
        } catch (err) {
            console.error('Failed to clear history:', err);
        }
    };

    // Replace Markdown-like links for basic display (optional, can omit if not needed)
    const formatMessageText = (text) => {
        return text.split('\n').map((line, i) => (
            <span key={i}>
                {line}
                <br />
            </span>
        ));
    };

    return (
        <div className="chatbot-page">
            <Navbar />

            <div className="chatbot-container">
                <div className="chatbot-header">
                    <div className="header-title-wrapper">
                        <Bot size={24} className="bot-icon-header" />
                        <h1 className="chatbot-title">OPERATIONS ASSISTANT</h1>
                    </div>

                    <div className="header-actions">
                        <button className="clear-chat-btn" onClick={handleClearHistory} title="Wipe Memory">
                            <Trash2 size={18} />
                        </button>
                        <button className="close-chat-btn" onClick={() => navigate(-1)} title="Close Comm Link">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                <div className="chatbot-messages" ref={messagesContainerRef}>
                    <AnimatePresence initial={false}>
                        {messages.map((msg) => (
                            <motion.div
                                key={msg.id}
                                className={`chat-bubble-wrapper ${msg.role === 'user' ? 'user-wrapper' : 'bot-wrapper'}`}
                                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                            >
                                <div className={`chat-icon ${msg.role === 'user' ? 'user-icon' : 'bot-icon'}`}>
                                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                </div>
                                <div className={`chat-bubble ${msg.role === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                                    {formatMessageText(msg.content)}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {isTyping && (
                        <motion.div
                            className="chat-bubble-wrapper bot-wrapper"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="chat-icon bot-icon"><Bot size={16} /></div>
                            <div className="chat-bubble bot-bubble typing-indicator">
                                <span></span><span></span><span></span>
                            </div>
                        </motion.div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* ── Scroll Sprite ── */}
                {showSprite && (
                    <div
                        className="scroll-sprite-track"
                        style={{ pointerEvents: 'none' }}
                    >
                        <img
                            src="/images/scroll-sprite.png"
                            alt="scroll indicator"
                            className="scroll-sprite"
                            style={{ transform: `translateY(${spriteY}px)` }}
                        />
                    </div>
                )}

                {/* VISUAL POPUP OVERLAY */}
                <AnimatePresence>
                    {popupProduct && (
                        <motion.div
                            className="chatbot-popup-overlay"
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        >
                            <div className="chatbot-popup-content">
                                <div className="popup-image-container">
                                    <img src={popupProduct.images[0]} alt={popupProduct.productName} />
                                </div>
                                <div className="popup-info">
                                    <h4 className="popup-title">ITEM SECURED</h4>
                                    <p className="popup-name">{popupProduct.productName.toUpperCase()}</p>
                                    <p className="popup-price">₹{popupProduct.displayPrice}</p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <form className="chatbot-input-area" onSubmit={handleSend}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Transmit message to HQ..."
                        className="chat-input"
                        disabled={isTyping}
                    />
                    <button type="submit" className="chat-send-btn" disabled={!input.trim() || isTyping}>
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chatbot;
