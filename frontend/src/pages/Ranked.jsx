import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Crown, Medal, Star, Zap, TrendingUp, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import './Ranked.css';

const BADGE_DEFS = [
    { id: 'spark', name: '⚡ Spark', color: '#facc15' },
    { id: 'phantom', name: '👻 Phantom', color: '#a78bfa' },
    { id: 'legend', name: '🏆 Legend', color: '#fb923c' },
    { id: 'warlord', name: '⚔️ Warlord', color: '#f87171' },
    { id: 'apex', name: '🔥 Apex', color: '#ef4444' },
];

const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="rank-icon gold" size={28} />;
    if (rank === 2) return <Trophy className="rank-icon silver" size={24} />;
    if (rank === 3) return <Medal className="rank-icon bronze" size={22} />;
    return <span className="rank-num">#{rank}</span>;
};

const getTierLabel = (pts) => {
    if (pts >= 200) return { label: 'APEX PREDATOR', cls: 'tier-apex' };
    if (pts >= 100) return { label: 'WARLORD', cls: 'tier-warlord' };
    if (pts >= 50) return { label: 'LEGEND', cls: 'tier-legend' };
    if (pts >= 20) return { label: 'PHANTOM', cls: 'tier-phantom' };
    if (pts >= 5) return { label: 'SPARK', cls: 'tier-spark' };
    return { label: 'UNRANKED', cls: 'tier-unranked' };
};

const Ranked = () => {
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchRanked();
    }, []);

    const fetchRanked = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/users/ranked');
            if (res.ok) {
                setPlayers(await res.json());
            } else {
                setError('Failed to load rankings.');
            }
        } catch {
            setError('Could not connect to server.');
        }
        setLoading(false);
    };

    return (
        <div className="ranked-page">
            <Navbar />

            <div className="ranked-hero">
                <motion.div
                    className="ranked-hero-inner"
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="ranked-hero-icon">
                        <TrendingUp size={36} />
                    </div>
                    <h1 className="ranked-title">POPULARITY RANKINGS</h1>
                    <p className="ranked-subtitle">
                        Earn Pop Points when other agents gift you badges. Rise through the ranks.
                    </p>
                </motion.div>
            </div>

            {/* Tier legend */}
            <div className="ranked-tier-legend">
                {[
                    { cls: 'tier-apex', label: '🔥 Apex Predator', pts: '200+' },
                    { cls: 'tier-warlord', label: '⚔️ Warlord', pts: '100+' },
                    { cls: 'tier-legend', label: '🏆 Legend', pts: '50+' },
                    { cls: 'tier-phantom', label: '👻 Phantom', pts: '20+' },
                    { cls: 'tier-spark', label: '⚡ Spark', pts: '5+' },
                    { cls: 'tier-unranked', label: 'Unranked', pts: '0' },
                ].map(t => (
                    <div key={t.cls} className={`tier-pill ${t.cls}`}>
                        <span className="tier-pill-label">{t.label}</span>
                        <span className="tier-pill-pts">{t.pts} pts</span>
                    </div>
                ))}
            </div>

            <div className="ranked-container">
                {loading && (
                    <div className="ranked-loading">
                        <div className="ranked-spinner" />
                        <span>Loading rankings...</span>
                    </div>
                )}
                {error && <div className="ranked-error">{error}</div>}

                {!loading && !error && players.length === 0 && (
                    <div className="ranked-empty">No agents ranked yet. Gift badges to get started!</div>
                )}

                {/* Top 3 podium */}
                {!loading && players.length > 0 && (
                    <>
                        <div className="podium-row">
                            {[players[1], players[0], players[2]].map((p, i) => {
                                if (!p) return <div key={i} className="podium-slot empty" />;
                                const podiumRank = i === 1 ? 1 : i === 0 ? 2 : 3;
                                const tier = getTierLabel(p.popPoints);
                                return (
                                    <motion.div
                                        key={p.armsoryID}
                                        className={`podium-card podium-${podiumRank}`}
                                        initial={{ opacity: 0, y: 40 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 * i, duration: 0.5 }}
                                    >
                                        <div className="podium-rank-icon">{getRankIcon(podiumRank)}</div>
                                        <div className="podium-avatar">
                                            {p.profilePic ? (
                                                <img src={p.profilePic} alt="" className="podium-avatar-img" />
                                            ) : (
                                                <span className="podium-initial">{p.username[0].toUpperCase()}</span>
                                            )}
                                        </div>
                                        <Link to={`/profile/${p.armsoryID}`} className="podium-username">
                                            {p.username}
                                        </Link>
                                        <div className="podium-pts">
                                            <Star size={14} />
                                            {p.popPoints} pts
                                        </div>
                                        <div className={`podium-tier ${tier.cls}`}>{tier.label}</div>
                                        <div className="podium-badges">
                                            {BADGE_DEFS.filter(b => (p.badgeCount?.[b.id] || 0) > 0).map(b => (
                                                <span key={b.id} className="podium-badge-chip" style={{ borderColor: b.color, color: b.color }}>
                                                    {b.name} ×{p.badgeCount[b.id]}
                                                </span>
                                            ))}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>

                        {/* Full Rankings list */}
                        <div className="ranked-list">
                            {players.map((p, idx) => {
                                const rank = idx + 1;
                                const tier = getTierLabel(p.popPoints);
                                return (
                                    <motion.div
                                        key={p.armsoryID}
                                        className={`ranked-row ${rank <= 3 ? 'ranked-row--top' : ''}`}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.04 * idx, duration: 0.4 }}
                                    >
                                        <div className="rr-rank">{getRankIcon(rank)}</div>

                                        <div className="rr-avatar">
                                            {p.profilePic ? (
                                                <img src={p.profilePic} alt="" className="rr-avatar-img" />
                                            ) : (
                                                <span className="rr-initial">{p.username[0].toUpperCase()}</span>
                                            )}
                                        </div>

                                        <div className="rr-info">
                                            <Link to={`/profile/${p.armsoryID}`} className="rr-username">
                                                {p.username}
                                            </Link>
                                            <div className="rr-meta">
                                                <span className={`rr-tier ${tier.cls}`}>{tier.label}</span>
                                                <span className="rr-followers">
                                                    <Users size={12} /> {p.followers} followers
                                                </span>
                                            </div>
                                        </div>

                                        <div className="rr-badges">
                                            {BADGE_DEFS.filter(b => (p.badgeCount?.[b.id] || 0) > 0).map(b => (
                                                <span key={b.id} className="rr-badge-chip" style={{ color: b.color }}>
                                                    {b.name} ×{p.badgeCount[b.id]}
                                                </span>
                                            ))}
                                            {BADGE_DEFS.every(b => (p.badgeCount?.[b.id] || 0) === 0) && (
                                                <span className="rr-no-badges">No badges yet</span>
                                            )}
                                        </div>

                                        <div className="rr-pts">
                                            <Zap size={14} className="rr-pts-icon" />
                                            <span>{p.popPoints}</span>
                                            <span className="rr-pts-label">pts</span>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Ranked;
