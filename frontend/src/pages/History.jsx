import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './History.css';

const History = () => {
    const videoRef = useRef(null);
    const [isVideoEnded, setIsVideoEnded] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleVideoEnd = () => {
        setIsVideoEnded(true);
    };

    const handleSkip = () => {
        setIsVideoEnded(true);
        if (videoRef.current) {
            videoRef.current.currentTime = videoRef.current.duration || 9999;
            videoRef.current.pause();
        }
    };

    return (
        <div className="history-page">
            {/* The video acts as a fixed background */}
            <div className={`video-background-wrapper ${!isVideoEnded ? 'playing' : 'ended'}`}>
                <video
                    className="history-bg-video"
                    ref={videoRef}
                    src="/videos/learnmorevideo.mp4"
                    autoPlay
                    muted
                    playsInline
                    onEnded={handleVideoEnd}
                />
                {/* Overlay that shows when video ends */}
                <div className={`video-overlay ${isVideoEnded ? 'visible' : ''}`}></div>
            </div>

            <Navbar />

            {/* Skip Button */}
            {!isVideoEnded && (
                <button className="skip-button" onClick={handleSkip}>
                    Skip Video ⏭
                </button>
            )}

            {/* Natural scroll content that appears after video */}
            <div className={`history-content-flow ${isVideoEnded ? 'visible' : ''}`}>
                <div className="about-text-content">
                    <h2 className="about-title">
                        <span className="text-accent">🛡️</span> The Armsory Protocol: Our Genesis
                    </h2>

                    <div className="about-body">
                        <h3 className="section-subtitle">About Us: The Silicon Forge</h3>
                        <p>
                            In the early 2000s, the gaming world was defined by physical boundaries—memory cards,
                            wired controllers, and localized play. As India woke up to a new millennium of digital
                            ambition, we realized that the "Greatness Awaits" era required more than just hardware;
                            it required a specialized ecosystem. That is where the hammer met the anvil.
                        </p>

                        <p>
                            Founded in 2024 by a collective of developers and PlayStation purists in Mumbai,
                            <strong> Armsory</strong> was forged from a singular mission: to provide the modern
                            digital athlete with a strategic command center. We’ve blended the relentless hustle
                            of the Indian tech spirit with global gaming standards to create a legacy platform.
                            We aren't just a library tracker; we are the digital blacksmiths of the vanguard—crafting
                            the tools that power late-night Platinum trophy hunts, cross-continental raids, and
                            the high-performance demands of the pro-gaming circuit. Bold, responsive, and perpetually "Online."
                        </p>

                        <h3 className="section-subtitle">Our Mission: The Pulse of Play</h3>
                        <p>
                            To empower the global gaming community by architecting a high-fidelity, zero-latency
                            interface that serves as the nervous system for your PlayStation experience. We strive
                            to push the boundaries of web-based gaming hubs by staying rooted in the iconic
                            PlayStation heritage while innovating for a 120FPS tomorrow.
                        </p>

                        <h3 className="section-subtitle">Uncompromising Performance & Engineering</h3>
                        <p>
                            We believe that peak gaming starts with a seamless interface. Every module within
                            the Armsory is a product of rigorous optimization and stress-testing. We take pride
                            in delivering only the <Link to="/arsenal" className="store-link">highest quality, performance-tested digital tools</Link>,
                            ensuring that every click meets stringent speed and reliability benchmarks. From our
                            Python-driven backend logic to the final React-rendered frontend, our platform undergoes
                            multi-stage quality checks so you can focus on the win, knowing we’ve eliminated the lag.
                        </p>

                        <h3 className="section-subtitle">Our Vision: The Global Vanguard</h3>
                        <p>
                            To be the undisputed heartbeat of the gaming web landscape. We envision a future
                            where every PlayStation fan has a personalized "Armsory" to turn every "Game Over"
                            into a "Level Up," fostering a culture of technical mastery and unbreakable gaming stamina.
                        </p>

                        <h3 className="section-subtitle">Our Pledge: The Platinum Standard of Service</h3>
                        <p>
                            At the core of our journey is a promise to you—the player at the DualSense.
                            Our commitment to excellence goes beyond the pixels and the UI.
                        </p>
                        <ul>
                            <li>
                                <strong>Quality Without Compromise:</strong> Every feature is built using premium
                                frameworks (FastAPI, React), ensuring that your experience in 2026 feels as revolutionary
                                as the first time you heard the PS2 startup sound.
                            </li>
                            <li>
                                <strong>Player-First Innovation:</strong> We listen to the lobby. Whether it’s
                                a request for deep-dive trophy analytics, real-time SSD monitoring, or haptic-inspired
                                UI themes, your feedback drives our R&D.
                            </li>
                            <li>
                                <strong>Unmatched Accessibility:</strong> From open-source repositories to
                                global web platforms, we pledge to be within your reach whenever the grind gets tough.
                            </li>
                            <li>
                                <strong>Transparency & Trust:</strong> We believe in open data and honest metrics.
                                No hidden trackers—just pure, unadulterated performance to help you reclaim your leaderboard standing.
                            </li>
                        </ul>

                        <h3 className="section-subtitle">Why We Do It: For the Players</h3>
                        <p>
                            They say the last two decades were when gaming found its soul. We like to think we’re
                            providing the armor—and the edge. As we move further into this decade, our goal remains
                            the same: to keep the community moving, one trophy at a time. Because greatness isn't
                            just found; it's earned in the forge.
                        </p>

                        <p className="closing-text">Gear Up. Level Up. Stay Bold.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default History;