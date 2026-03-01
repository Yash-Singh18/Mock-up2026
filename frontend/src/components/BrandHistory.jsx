import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import './BrandHistory.css';

const journeyData = [
    {
        year: '2000',
        title: 'THE ORIGIN',
        description: 'The seed was planted. A small garage workshop, a bold idea, and an obsession with performance gear that the world had never seen before.'
    },
    {
        year: '2011',
        title: 'UNDERGROUND RISE',
        description: 'Word spread through the underground circuit. Limited drops, cult following, and a growing reputation for gear built for those who operate in the dark.'
    },
    {
        year: '2020',
        title: 'THE INCEPTION',
        description: 'Born from parallel dimensions, we forged the first prototypes for agents operating beyond the known limits. Concept met reality.'
    },
    {
        year: '2022',
        title: 'FIRST STRIKE',
        description: 'The radianite integration phase began. Sneaker technology advanced to harness volatile energy, improving reaction times and vertical engagement.'
    },
    {
        year: '2024',
        title: 'GLOBAL DOMINATION',
        description: 'Deployed across all sectors. The aesthetic shifted to pure dark tactical, serving the elite across every continent.'
    },
    {
        year: '2026',
        title: 'NEW HORIZONS',
        description: 'We are no longer just outfitting agents. We are defining the meta. The future of tactical streetwear is here.'
    }
];

const BrandHistory = () => {
    const [activeYear, setActiveYear] = useState(null);

    return (
        <section className="brand-history-section">
            <div className="brand-history-container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="section-title">
                        THE <span className="text-red-accent">LEGACY</span>
                    </h2>
                    <p className="section-subtitle">A timeline of precision and power.</p>
                </motion.div>

                <div className="timeline-container">
                    <div className="timeline-line" />

                    <div className="timeline-nodes">
                        {journeyData.map((item, index) => (
                            <div
                                key={item.year}
                                className="timeline-node-wrapper"
                                onMouseEnter={() => setActiveYear(index)}
                                onMouseLeave={() => setActiveYear(null)}
                            >
                                {/* Dot */}
                                <div className={`timeline-dot ${activeYear === index ? 'active' : ''}`}>
                                    <span className="dot-inner" />
                                </div>

                                {/* Year below dot */}
                                <span className={`timeline-year ${activeYear === index ? 'active' : ''}`}>
                                    {item.year}
                                </span>

                                {/* Hover Card */}
                                <AnimatePresence>
                                    {activeYear === index && (
                                        <motion.div
                                            className="timeline-content-card"
                                            initial={{ opacity: 0, y: 16, scale: 0.93 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                            transition={{ duration: 0.22, ease: 'easeOut' }}
                                        >
                                            <div className="card-corner-h" />
                                            <div className="card-corner-v" />
                                            <div className="card-tail" />

                                            <span className="card-year-label">{item.year}</span>
                                            <h3 className="card-title">{item.title}</h3>
                                            <div className="card-divider" />
                                            <p className="card-desc">{item.description}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>
                </div>

                <motion.div
                    className="learn-more-container"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    style={{ textAlign: 'center', marginTop: '4rem', zIndex: 10, position: 'relative' }}
                >
                    <Link to="/history" style={{
                        display: 'inline-block',
                        padding: '14px 36px',
                        backgroundColor: 'var(--accent-red, #ff4655)',
                        color: 'white',
                        fontFamily: 'var(--font-display, sans-serif)',
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        textDecoration: 'none',
                        clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
                        transition: 'transform 0.2s, background-color 0.2s',
                    }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'scale(1.05)';
                            e.currentTarget.style.backgroundColor = '#e03e4d';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'scale(1)';
                            e.currentTarget.style.backgroundColor = 'var(--accent-red, #ff4655)';
                        }}
                    >
                        LEARN MORE
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};

export default BrandHistory;