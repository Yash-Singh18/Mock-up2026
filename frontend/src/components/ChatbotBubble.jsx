import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import chatIcon from '../../../reference/inspiration_images/chaticon.webp';
import './ChatbotBubble.css';

const ChatbotBubble = () => {
    const navigate = useNavigate();
    const { user, setAuthModalOpen } = useContext(AuthContext);

    const handleChatClick = () => {
        if (!user) {
            setAuthModalOpen(true);
        } else {
            navigate('/chatbot');
        }
    };
    return (
        <motion.div
            className="chatbot-bubble-container"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
                type: "spring",
                stiffness: 260,
                damping: 20,
                delay: 1
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleChatClick}
            style={{ cursor: 'pointer' }}
        >
            <div className="chatbot-bubble">
                <img src={chatIcon} alt="Chat Support" className="chatbot-icon" />
                <span className="chatbot-ping"></span>
            </div>
        </motion.div>
    );
};

export default ChatbotBubble;
