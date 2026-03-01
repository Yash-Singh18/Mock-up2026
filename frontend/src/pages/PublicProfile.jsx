import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    User, UserPlus, UserMinus, Zap, Shield,
    Users, Gamepad2, ArrowLeft, Instagram, MessageSquare, Facebook, Award, Gift, Star
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './PublicProfile.css';

const DUO_COST = 250;

const BADGE_DEFS = [
    { id: 'spark', name: '⚡ Spark', emoji: '⚡', creditCost: 50, popPoints: 5, color: '#facc15', desc: 'A small spark of recognition' },
    { id: 'phantom', name: '👻 Phantom', emoji: '👻', creditCost: 150, popPoints: 15, color: '#a78bfa', desc: 'Mysterious and elusive' },
    { id: 'legend', name: '🏆 Legend', emoji: '🏆', creditCost: 200, popPoints: 20, color: '#fb923c', desc: 'A legendary agent among us' },
    { id: 'warlord', name: '⚔️ Warlord', emoji: '⚔️', creditCost: 300, popPoints: 30, color: '#f87171', desc: 'Dominant force on the leaderboard' },
    { id: 'apex', name: '🔥 Apex', emoji: '🔥', creditCost: 500, popPoints: 50, color: '#ef4444', desc: 'The ultimate badge of prestige' },
];

const PublicProfile = () => {
    const { armsoryID } = useParams();
    const { user, fetchSession } = useContext(AuthContext);
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [duoPartner, setDuoPartner] = useState(null);
    const [communities, setCommunities] = useState([]);
    const [notification, setNotification] = useState({ msg: '', type: 'info' });
    const [actionLoading, setActionLoading] = useState('');
    const [giftingBadge, setGiftingBadge] = useState(null); // badge id being gifted

    const notify = (msg, type = 'info') => {
        setNotification({ msg, type });
        setTimeout(() => setNotification({ msg: '', type: 'info' }), 3500);
    };

    useEffect(() => {
        if (user && armsoryID === user.armsoryID) {
            navigate('/profile', { replace: true });
            return;
        }
        fetchProfile();
    }, [armsoryID, user]);

    const fetchProfile = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/users/profile/${armsoryID}`);
            if (res.ok) {
                const data = await res.json();
                setProfile(data);
                if (data.dynamicDuo) fetchDuoPartner(data.dynamicDuo);
                if (data.communities?.length) fetchCommunities(data.communities);
            } else {
                setError('Agent not found.');
            }
        } catch {
            setError('Failed to connect to server.');
        }
        setLoading(false);
    };

    const fetchDuoPartner = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/users/profile/${id}`);
            if (res.ok) setDuoPartner(await res.json());
        } catch { }
    };

    const fetchCommunities = async (communityIds) => {
        try {
            const res = await fetch('http://localhost:5000/api/communities/all');
            if (res.ok) {
                const all = await res.json();
                setCommunities(all.filter(c => communityIds.includes(c.productId)));
            }
        } catch { }
    };

    const isFollowing = user && profile && (user.following || []).includes(armsoryID);
    const hasDuo = user && !user.dynamicDuo && !user.dynamicDuoRequest;
    const targetHasDuo = profile?.dynamicDuo;

    const handleFollow = async () => {
        if (!user) return;
        setActionLoading('follow');
        const endpoint = isFollowing ? 'unfollow' : 'follow';
        try {
            const res = await fetch(`http://localhost:5000/api/users/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID, targetArmsoryID: armsoryID })
            });
            const data = await res.json();
            notify(data.message, res.ok ? 'success' : 'error');
            if (res.ok) {
                await fetchSession();
                fetchProfile();
            }
        } catch {
            notify('Connection error.', 'error');
        }
        setActionLoading('');
    };

    const handleSendDuo = async () => {
        if (!user) return;
        setActionLoading('duo');
        try {
            const res = await fetch('http://localhost:5000/api/users/duo-request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID, targetArmsoryID: armsoryID })
            });
            const data = await res.json();
            notify(data.message, res.ok ? 'success' : 'error');
            if (res.ok) await fetchSession();
        } catch {
            notify('Connection error.', 'error');
        }
        setActionLoading('');
    };

    const handleGiftBadge = async (badgeId) => {
        if (!user) return;
        setGiftingBadge(badgeId);
        try {
            const res = await fetch('http://localhost:5000/api/users/gift-badge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    gifterArmsoryID: user.armsoryID,
                    recipientArmsoryID: armsoryID,
                    badgeId
                })
            });
            const data = await res.json();
            notify(data.message, res.ok ? 'success' : 'error');
            if (res.ok) {
                await fetchSession(); // update gifter's credits
                fetchProfile();       // update recipient's badges + pop points
            }
        } catch {
            notify('Connection error.', 'error');
        }
        setGiftingBadge(null);
    };

    if (loading) return (
        <div className="pubprofile-page">
            <Navbar />
            <div className="pubprofile-loading">Loading agent record...</div>
        </div>
    );

    if (error || !profile) return (
        <div className="pubprofile-page">
            <Navbar />
            <div className="pubprofile-error">{error || 'Agent not found.'}</div>
        </div>
    );

    const isMod = (c) => c.mods?.includes(armsoryID);

    return (
        <div className="pubprofile-page">
            <Navbar />

            {notification.msg && (
                <div className={`pub-toast pub-toast--${notification.type}`}>{notification.msg}</div>
            )}

            <div className="pubprofile-container">
                {/* Back button */}
                <button className="pp-back-btn" onClick={() => navigate(-1)}>
                    <ArrowLeft size={18} /> BACK
                </button>

                {/* Hero */}
                <motion.div
                    className="pubprofile-hero"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="pp-avatar" style={{ overflow: 'hidden' }}>
                        {profile.profilePic ? (
                            <img src={profile.profilePic} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <User size={48} />
                        )}
                        {profile.dynamicDuo && <div className="pp-duo-ring">DUO</div>}
                    </div>

                    <div className="pp-info">
                        <h1 className="pp-username">{profile.username}</h1>
                        <div className="pp-armsory-id">@{profile.username}</div>
                        <div className="pp-sub-badge">{profile.subscriptionType?.toUpperCase() || 'FREE TIER'}</div>

                        <div className="pp-stats-row">
                            <div className="pp-stat">
                                <span className="pp-stat-val">{profile.followers?.length || 0}</span>
                                <span className="pp-stat-label">Followers</span>
                            </div>
                            <div className="pp-stat">
                                <span className="pp-stat-val">{profile.following?.length || 0}</span>
                                <span className="pp-stat-label">Following</span>
                            </div>
                            <div className="pp-stat">
                                <span className="pp-stat-val">{profile.communities?.length || 0}</span>
                                <span className="pp-stat-label">Communities</span>
                            </div>
                            <div className="pp-stat pp-stat--pop">
                                <span className="pp-stat-val pp-pop-val">
                                    <Star size={13} style={{ marginRight: 3, verticalAlign: 'middle' }} />
                                    {profile.popPoints || 0}
                                </span>
                                <span className="pp-stat-label">Pop Points</span>
                            </div>
                        </div>

                        {profile.bio && <p className="pp-bio">{profile.bio}</p>}
                    </div>

                    {user && (
                        <div className="pp-actions">
                            <button
                                className={`pp-btn ${isFollowing ? 'pp-btn--ghost' : 'pp-btn--red'}`}
                                onClick={handleFollow}
                                disabled={actionLoading === 'follow'}
                            >
                                {isFollowing ? <><UserMinus size={16} /> UNFOLLOW</> : <><UserPlus size={16} /> FOLLOW</>}
                            </button>

                            {hasDuo && !targetHasDuo && (
                                <button
                                    className="pp-btn pp-btn--gold"
                                    onClick={handleSendDuo}
                                    disabled={actionLoading === 'duo'}
                                    title={`Costs ${DUO_COST} credits`}
                                >
                                    <Zap size={16} />
                                    {actionLoading === 'duo' ? 'SENDING...' : `DUO (${DUO_COST} CR)`}
                                </button>
                            )}
                        </div>
                    )}
                </motion.div>

                {/* Socials */}
                {(profile.socials?.instagram || profile.socials?.discord || profile.socials?.facebook) && (
                    <div className="pp-socials-card">
                        {profile.socials?.instagram && (
                            <div className="pp-social-row"><Instagram size={16} /><span>{profile.socials.instagram}</span></div>
                        )}
                        {profile.socials?.discord && (
                            <div className="pp-social-row"><MessageSquare size={16} /><span>{profile.socials.discord}</span></div>
                        )}
                        {profile.socials?.facebook && (
                            <div className="pp-social-row"><Facebook size={16} /><span>{profile.socials.facebook}</span></div>
                        )}
                    </div>
                )}

                {/* Dynamic Duo */}
                {profile.dynamicDuo && duoPartner && (
                    <div className="pp-duo-banner">
                        <Zap size={18} className="pp-duo-zap" />
                        <span>DYNAMIC DUO with</span>
                        <Link to={`/profile/${profile.dynamicDuo}`} className="pp-duo-link">{duoPartner.username}</Link>
                    </div>
                )}

                {/* Gift a Badge — only for logged in users viewing someone else */}
                {user && (
                    <motion.div
                        className="pp-gift-section"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h3 className="pp-gift-title">
                            <Gift size={18} /> Gift a Badge
                            <span className="pp-gift-subtitle">Spend your credits to boost {profile.username}'s Pop Points</span>
                        </h3>
                        <div className="pp-badge-gift-grid">
                            {BADGE_DEFS.map(badge => (
                                <motion.div
                                    key={badge.id}
                                    className="pp-badge-gift-card"
                                    style={{ '--badge-color': badge.color }}
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                >
                                    <div className="pp-bgc-emoji">{badge.emoji}</div>
                                    <div className="pp-bgc-name">{badge.name}</div>
                                    <div className="pp-bgc-desc">{badge.desc}</div>
                                    <div className="pp-bgc-meta">
                                        <span className="pp-bgc-cost">{badge.creditCost} CR</span>
                                        <span className="pp-bgc-reward">+{badge.popPoints} pts</span>
                                    </div>
                                    <button
                                        className="pp-bgc-btn"
                                        onClick={() => handleGiftBadge(badge.id)}
                                        disabled={giftingBadge !== null}
                                    >
                                        {giftingBadge === badge.id ? 'Gifting...' : 'Gift'}
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}

                <div className="pp-grid">
                    {/* Communities */}
                    <div className="pp-card">
                        <h3 className="pp-card-title"><Users size={16} /> Communities</h3>
                        {communities.length === 0
                            ? <p className="pp-empty">Not in any communities.</p>
                            : communities.map(c => (
                                <Link key={c.communityId} to={`/community/${c.productId}`} className="pp-community-row">
                                    <span>{c.productName}</span>
                                    <div className="pp-community-right">
                                        <span className="pp-member-count">{c.members?.length || 0} members</span>
                                        {isMod(c) && (
                                            <span className="pp-mod-badge"><Shield size={12} /> MOD</span>
                                        )}
                                    </div>
                                </Link>
                            ))}
                    </div>

                    {/* Games Owned */}
                    <div className="pp-card">
                        <h3 className="pp-card-title"><Gamepad2 size={16} /> Games Owned</h3>
                        {!profile.gamesowned?.length
                            ? <p className="pp-empty">No games yet.</p>
                            : (
                                <div className="pp-games-list">
                                    {profile.gamesowned.map(id => (
                                        <span key={id} className="pp-game-chip">{id}</span>
                                    ))}
                                </div>
                            )}
                    </div>

                    {/* Badges */}
                    <div className="pp-card pp-card--full">
                        <h3 className="pp-card-title"><Award size={16} /> Badges</h3>
                        <div className="pp-badges-earned-grid">
                            {BADGE_DEFS.map(badge => {
                                const count = profile.badgeCount?.[badge.id] || 0;
                                return (
                                    <div
                                        key={badge.id}
                                        className={`pp-badge-earned-item ${count > 0 ? 'pp-badge-earned--active' : 'pp-badge-earned--zero'}`}
                                        style={{ '--badge-color': badge.color }}
                                    >
                                        <span className="pp-bei-emoji">{badge.emoji}</span>
                                        <span className="pp-bei-name">{badge.name}</span>
                                        <span className="pp-bei-count">×{count}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PublicProfile;
