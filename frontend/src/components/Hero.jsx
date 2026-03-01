import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Pause, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Hero.css';
import bgVideo from '../../../reference/inspiration_images/Video Project.mp4';

const Hero = () => {
    const navigate = useNavigate();
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(true);

    const headlineVariants = {
        hidden: { opacity: 0, y: 50 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.8,
                ease: "easeOut",
                staggerChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    const handleToggleVideo = () => {
        if (!videoRef.current) return;
        if (isPlaying) {
            videoRef.current.pause();
        } else {
            videoRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    return (
        <div className={`hero-section ${!isPlaying ? 'video-paused' : ''}`}>
            {/* Video Background */}
            <div className="video-container">
                <video
                    ref={videoRef}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="bg-video"
                >
                    <source src={bgVideo} type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
                <div className="video-overlay"></div>
                {/* Dark overlay when paused */}
                <div className={`video-pause-overlay ${!isPlaying ? 'active' : ''}`}></div>
            </div>

            {/* Video Toggle Button */}
            <button className="video-toggle-btn" onClick={handleToggleVideo} title={isPlaying ? 'Pause Video' : 'Play Video'}>
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>

            {/* Hero Content */}
            <div className="hero-content">
                <motion.div
                    className="hero-text-container"
                    variants={headlineVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <motion.h1 variants={itemVariants} className="hero-headline">
                        ENTER THE <span className="text-red-accent">ZONE</span>
                    </motion.h1>

                    <motion.div variants={itemVariants} className="hero-actions">
                        <button className="btn-explore" onClick={() => navigate('/store')}>Explore Arsenal</button>
                        <button className="btn-secondary" onClick={() => navigate('/cart')}>View Loadouts</button>
                    </motion.div>
                </motion.div>
            </div>

            {/* Scroll Down Indicator */}
            <motion.div
                className="scroll-indicator"
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                onClick={() => {
                    window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
                }}
            >
                <ChevronDown size={32} color="var(--text-secondary)" />
            </motion.div>
        </div>
    );
};

export default Hero;
