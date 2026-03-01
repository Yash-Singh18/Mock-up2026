import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, Zap, Shield, Wifi, ChevronDown, Star,
    Activity, Cpu, Battery, Gamepad2, CheckCircle, X
} from 'lucide-react';
import Navbar from '../components/Navbar';
import './ControllerReveal.css';

/* ───────────────────────── Static Data ───────────────────────── */
const SPECS = [
    { icon: <Cpu size={20} />, label: 'Processor', value: 'ARM Cortex-M7 @ 480MHz', color: '#00d4ff' },
    { icon: <Activity size={20} />, label: 'Haptic Response', value: '0.3ms Ultra-Low Latency', color: '#a78bfa' },
    { icon: <Wifi size={20} />, label: 'Connectivity', value: 'BT 5.3 · 2.4GHz RF · USB-C', color: '#34d399' },
    { icon: <Battery size={20} />, label: 'Battery Life', value: '60 Hours (Replaceable)', color: '#fbbf24' },
    { icon: <Shield size={20} />, label: 'Build Rating', value: 'IP67 · Military-Grade', color: '#f87171' },
    { icon: <Zap size={20} />, label: 'Input Rate', value: '8000Hz Polling Rate', color: '#fb923c' },
];

const FEATURES = [
    {
        id: 'haptic',
        title: 'HYPER-HAPTICS™',
        subtitle: 'Feel every frame',
        description: 'Dual LRA motors with 256 independent intensity zones. Feel rain, bullets, footsteps — each with surgical precision.',
        color: '#00d4ff',
        accent: 'rgba(0,212,255,0.15)',
    },
    {
        id: 'adaptive',
        title: 'ADAPTIVE TRIGGERS',
        subtitle: 'Resistance that reacts',
        description: 'Smart spring-loaded triggers simulate real-world resistance — from a bowstring to a rifle trigger pull.',
        color: '#a78bfa',
        accent: 'rgba(167,139,250,0.15)',
    },
    {
        id: 'precision',
        title: 'GHOST STICKS™',
        subtitle: 'Zero deadzone. Zero drift.',
        description: 'Hall-effect magnetic sensors eliminate stick drift permanently. 1°–60° adjustable deadzone via companion app.',
        color: '#34d399',
        accent: 'rgba(52,211,153,0.15)',
    },
    {
        id: 'connect',
        title: 'TRILINK™ WIRELESS',
        subtitle: 'Your game, your connection',
        description: 'Switch between BT 5.3, 2.4GHz RF dongle, and USB-C wired — seamlessly, without re-pairing.',
        color: '#fb923c',
        accent: 'rgba(251,146,60,0.15)',
    },
];

const REVIEWS = [
    { name: 'Striker_V', handle: '@striker_valoking', rating: 5, text: 'This thing changed how I play. The haptic feedback on a ONE-TAP hit is insane. No going back.' },
    { name: 'NightOwl', handle: '@nightowl_fps', rating: 5, text: 'Ghost Sticks are the real deal. 800 hours, not a single drift incident. My old controller drifted in 2 weeks.' },
    { name: 'Reyna_Main', handle: '@reynamain_kills', rating: 5, text: 'The adaptive triggers on Reyna\'s dismiss feels so satisfying. Like you\'re actually pulling a real trigger.' },
];

/* ────────────────────────── Component ────────────────────────── */
const ControllerReveal = () => {
    const navigate = useNavigate();
    const heroRef = useRef(null);
    const modelRef = useRef(null);
    const [activeFeature, setActiveFeature] = useState(0);
    const [addedToCart, setAddedToCart] = useState(false);
    const [particles, setParticles] = useState([]);

    const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
    const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
    const heroY = useTransform(scrollYProgress, [0, 1], [0, -80]);

    // Particle burst effect
    useEffect(() => {
        const pts = Array.from({ length: 30 }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * 3 + 1,
            delay: Math.random() * 4,
            dur: Math.random() * 3 + 2,
            color: ['#00d4ff', '#a78bfa', '#34d399', '#fb923c', '#f87171'][Math.floor(Math.random() * 5)],
        }));
        setParticles(pts);
    }, []);

    // Auto-rotate feature cards
    useEffect(() => {
        const t = setInterval(() => setActiveFeature(p => (p + 1) % FEATURES.length), 4000);
        return () => clearInterval(t);
    }, []);

    const handleAddToCart = () => {
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 3000);
    };

    // Enable model-viewer interaction once mounted
    useEffect(() => {
        const mv = modelRef.current;
        if (!mv) return;
        mv.setAttribute('auto-rotate', '');
        mv.setAttribute('camera-controls', '');
        mv.setAttribute('shadow-intensity', '1');
        mv.setAttribute('environment-image', 'neutral');
        mv.setAttribute('exposure', '1.1');
    }, []);

    return (
        <div className="cr-page">
            <Navbar />

            {/* ── Floating particles ── */}
            <div className="cr-particles" aria-hidden>
                {particles.map(p => (
                    <span
                        key={p.id}
                        className="cr-particle"
                        style={{
                            left: `${p.x}%`,
                            top: `${p.y}%`,
                            width: p.size,
                            height: p.size,
                            background: p.color,
                            animationDelay: `${p.delay}s`,
                            animationDuration: `${p.dur}s`,
                        }}
                    />
                ))}
            </div>

            {/* ══════════════════════════════════════════
                HERO — 3D MODEL + TITLE
            ══════════════════════════════════════════ */}
            <motion.section className="cr-hero" ref={heroRef} style={{ opacity: heroOpacity, y: heroY }}>
                {/* Back Button */}
                <button className="cr-back" onClick={() => navigate(-1)} aria-label="Go back">
                    <ArrowLeft size={18} />
                </button>

                {/* Glow rings */}
                <div className="cr-glow-ring cr-glow-ring--1" />
                <div className="cr-glow-ring cr-glow-ring--2" />
                <div className="cr-glow-ring cr-glow-ring--3" />

                <div className="cr-hero-inner">
                    {/* Left: text */}
                    <motion.div
                        className="cr-hero-text"
                        initial={{ opacity: 0, x: -60 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                    >
                        <motion.div
                            className="cr-launch-badge"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <span className="cr-badge-dot" />
                            EXCLUSIVE · GLOBAL LAUNCH
                        </motion.div>

                        <h1 className="cr-hero-title">
                            <span className="cr-title-line cr-title-line--dim">VANGUARD</span>
                            <span className="cr-title-line cr-title-line--neon">APEX-1</span>
                            <span className="cr-title-line cr-title-line--sub">CONTROLLER</span>
                        </h1>

                        <p className="cr-hero-desc">
                            Engineered for the 0.1%. Haptic feedback so precise it feels like the game reaches back.
                            The era of passive controllers is over.
                        </p>

                        <div className="cr-hero-price">
                            <span className="cr-price-old">$199</span>
                            <span className="cr-price-new">$149</span>
                            <span className="cr-price-tag">LAUNCH PRICE</span>
                        </div>

                        <div className="cr-hero-actions">
                            <button className="cr-btn-primary" onClick={handleAddToCart}>
                                <Zap size={16} />
                                Add to Cart — $149
                            </button>
                            <button className="cr-btn-ghost">
                                Notify me <Bell size={14} />
                            </button>
                        </div>

                        <div className="cr-trust-row">
                            {['Free Shipping', '60-Day Returns', '2-Year Warranty'].map(t => (
                                <span className="cr-trust-item" key={t}>
                                    <CheckCircle size={13} /> {t}
                                </span>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right: 3D model */}
                    <motion.div
                        className="cr-model-wrapper"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                    >
                        {/* Halo glow behind model */}
                        <div className="cr-model-halo" />

                        {/* Scan-line overlay */}
                        <div className="cr-scanlines" aria-hidden />

                        {/* Model viewer */}
                        <model-viewer
                            ref={modelRef}
                            src="/threedmodel.glb"
                            alt="Vanguard Apex-1 Controller 3D Model"
                            class="cr-model-viewer"
                            auto-rotate
                            camera-controls
                            shadow-intensity="1"
                            environment-image="neutral"
                            exposure="1.1"
                            rotation-per-second="25deg"
                        />

                        {/* Floating stat pills */}
                        <motion.div
                            className="cr-stat-pill cr-stat-pill--top"
                            animate={{ y: [0, -8, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                        >
                            <Activity size={14} className="cr-stat-icon" />
                            <span>0.3ms Latency</span>
                        </motion.div>

                        <motion.div
                            className="cr-stat-pill cr-stat-pill--right"
                            animate={{ y: [0, 8, 0] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                        >
                            <Battery size={14} className="cr-stat-icon cr-stat-icon--gold" />
                            <span>60h Battery</span>
                        </motion.div>

                        <motion.div
                            className="cr-stat-pill cr-stat-pill--bottom"
                            animate={{ y: [0, -6, 0] }}
                            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                        >
                            <Shield size={14} className="cr-stat-icon cr-stat-icon--green" />
                            <span>IP67 Rated</span>
                        </motion.div>
                    </motion.div>
                </div>

                {/* Scroll hint */}
                <motion.div
                    className="cr-scroll-hint"
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                >
                    <ChevronDown size={20} />
                    <span>Explore</span>
                </motion.div>
            </motion.section>

            {/* ══════════════════════════════════════════
                SPECS STRIP
            ══════════════════════════════════════════ */}
            <section className="cr-specs-strip">
                <div className="cr-specs-inner">
                    {SPECS.map((s, i) => (
                        <motion.div
                            key={s.label}
                            className="cr-spec-card"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.08 }}
                        >
                            <div className="cr-spec-icon" style={{ color: s.color }}>{s.icon}</div>
                            <div className="cr-spec-info">
                                <div className="cr-spec-label">{s.label}</div>
                                <div className="cr-spec-value" style={{ color: s.color }}>{s.value}</div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ══════════════════════════════════════════
                FEATURES — INTERACTIVE PANEL
            ══════════════════════════════════════════ */}
            <section className="cr-features-section">
                <div className="cr-section-header">
                    <motion.span
                        className="cr-section-label"
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                    >
                        ENGINEERED ADVANTAGES
                    </motion.span>
                    <motion.h2
                        className="cr-section-title"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        Built for the <span className="cr-neon">relentless</span>
                    </motion.h2>
                </div>

                <div className="cr-features-layout">
                    {/* Tab buttons */}
                    <div className="cr-feature-tabs">
                        {FEATURES.map((f, i) => (
                            <button
                                key={f.id}
                                className={`cr-tab ${activeFeature === i ? 'cr-tab--active' : ''}`}
                                style={activeFeature === i ? { borderColor: f.color, color: f.color } : {}}
                                onClick={() => setActiveFeature(i)}
                            >
                                <span className="cr-tab-num">0{i + 1}</span>
                                <span className="cr-tab-name">{f.title}</span>
                            </button>
                        ))}
                    </div>

                    {/* Feature panel */}
                    <AnimatePresence mode="wait">
                        {FEATURES.map((f, i) =>
                            activeFeature === i ? (
                                <motion.div
                                    key={f.id}
                                    className="cr-feature-panel"
                                    style={{ background: f.accent, borderColor: f.color }}
                                    initial={{ opacity: 0, x: 30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -30 }}
                                    transition={{ duration: 0.35 }}
                                >
                                    <div className="cr-feature-num" style={{ color: f.color }}>0{i + 1}</div>
                                    <h3 className="cr-feature-name" style={{ color: f.color }}>{f.title}</h3>
                                    <p className="cr-feature-sub">{f.subtitle}</p>
                                    <p className="cr-feature-desc">{f.description}</p>
                                    <div className="cr-feature-bar-track">
                                        <motion.div
                                            className="cr-feature-bar-fill"
                                            style={{ background: f.color }}
                                            initial={{ width: '0%' }}
                                            animate={{ width: '100%' }}
                                            transition={{ duration: 4, ease: 'linear' }}
                                        />
                                    </div>
                                </motion.div>
                            ) : null
                        )}
                    </AnimatePresence>
                </div>
            </section>

            {/* ══════════════════════════════════════════
                COMPARISON TABLE
            ══════════════════════════════════════════ */}
            <section className="cr-compare-section">
                <div className="cr-section-header">
                    <motion.h2
                        className="cr-section-title"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        How it <span className="cr-neon">stacks up</span>
                    </motion.h2>
                </div>

                <motion.div
                    className="cr-compare-table"
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="cr-compare-header">
                        <div className="cr-compare-col cr-compare-col--feature">Feature</div>
                        <div className="cr-compare-col cr-compare-col--us">APEX-1</div>
                        <div className="cr-compare-col">Competition</div>
                    </div>
                    {[
                        ['Hall-Effect Sticks', true, false],
                        ['256-Zone Haptics', true, false],
                        ['8000Hz Polling', true, false],
                        ['Tri-Link Wireless', true, false],
                        ['IP67 Rating', true, false],
                        ['60h Battery', true, '~30h'],
                        ['Companion App', true, 'Limited'],
                    ].map(([feat, us, them], i) => (
                        <motion.div
                            key={feat}
                            className="cr-compare-row"
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.06 }}
                        >
                            <div className="cr-compare-col cr-compare-col--feature">{feat}</div>
                            <div className="cr-compare-col cr-compare-col--us">
                                {us === true ? <CheckCircle size={18} className="cr-check-yes" /> : <span className="cr-compare-val">{us}</span>}
                            </div>
                            <div className="cr-compare-col">
                                {them === false ? <X size={18} className="cr-check-no" /> : <span className="cr-compare-val-them">{them}</span>}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </section>

            {/* ══════════════════════════════════════════
                REVIEWS
            ══════════════════════════════════════════ */}
            <section className="cr-reviews-section">
                <div className="cr-section-header">
                    <motion.span className="cr-section-label" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
                        EARLY ACCESS
                    </motion.span>
                    <motion.h2 className="cr-section-title" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                        Players <span className="cr-neon">already said</span>
                    </motion.h2>
                </div>

                <div className="cr-reviews-grid">
                    {REVIEWS.map((r, i) => (
                        <motion.div
                            key={r.handle}
                            className="cr-review-card"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.12 }}
                        >
                            <div className="cr-review-stars">
                                {Array.from({ length: r.rating }).map((_, j) => (
                                    <Star key={j} size={14} className="cr-star" />
                                ))}
                            </div>
                            <p className="cr-review-text">"{r.text}"</p>
                            <div className="cr-review-author">
                                <div className="cr-review-avatar">{r.name.slice(0, 2)}</div>
                                <div>
                                    <div className="cr-review-name">{r.name}</div>
                                    <div className="cr-review-handle">{r.handle}</div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ══════════════════════════════════════════
                CTA FOOTER BANNER
            ══════════════════════════════════════════ */}
            <section className="cr-cta-section">
                <div className="cr-cta-glow" />
                <motion.div
                    className="cr-cta-inner"
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                >
                    <Gamepad2 size={48} className="cr-cta-icon" />
                    <h2 className="cr-cta-title">Ready to dominate?</h2>
                    <p className="cr-cta-desc">Limited launch units. Once they're gone — they're gone.</p>
                    <div className="cr-cta-price-row">
                        <span className="cr-price-old">$199</span>
                        <span className="cr-price-new cr-price-new--lg">$149</span>
                    </div>
                    <button className="cr-btn-primary cr-btn-primary--lg" onClick={handleAddToCart}>
                        <Zap size={20} /> Secure Your Unit
                    </button>
                </motion.div>
            </section>

            {/* ── Toast notification ── */}
            <AnimatePresence>
                {addedToCart && (
                    <motion.div
                        className="cr-toast"
                        initial={{ opacity: 0, y: 60 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 60 }}
                    >
                        <CheckCircle size={18} className="cr-toast-icon" />
                        <span>APEX-1 added to cart!</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// Bell is used inline but wasn't imported above — add it here
const Bell = ({ size }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
);

export default ControllerReveal;
