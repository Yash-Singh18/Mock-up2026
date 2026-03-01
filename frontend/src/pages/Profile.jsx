import React, { useContext, useEffect, useState, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Edit2, Check, X, Instagram, MessageSquare, Facebook,
    Users, Gamepad2, Shield, Heart, UserPlus, UserMinus,
    Star, Zap, Award, Link as LinkIcon
} from 'lucide-react';
import Navbar from '../components/Navbar';
import './Profile.css';

const DUO_COST = 250;

const BADGE_DEFS = [
    { id: 'spark', name: '⚡ Spark', emoji: '⚡', color: '#facc15' },
    { id: 'phantom', name: '👻 Phantom', emoji: '👻', color: '#a78bfa' },
    { id: 'legend', name: '🏆 Legend', emoji: '🏆', color: '#fb923c' },
    { id: 'warlord', name: '⚔️ Warlord', emoji: '⚔️', color: '#f87171' },
    { id: 'apex', name: '🔥 Apex', emoji: '🔥', color: '#ef4444' },
];

const Profile = () => {
    const { user, fetchSession } = useContext(AuthContext);
    const navigate = useNavigate();

    // Edit state
    const [editing, setEditing] = useState(false);
    const [editUsername, setEditUsername] = useState('');
    const [editBio, setEditBio] = useState('');
    const [editProfilePic, setEditProfilePic] = useState('');
    const [editSocials, setEditSocials] = useState({ instagram: '', discord: '', facebook: '' });
    const [saving, setSaving] = useState(false);

    // Data
    const [orders, setOrders] = useState([]);
    const [followingProfiles, setFollowingProfiles] = useState([]);
    const [followerProfiles, setFollowerProfiles] = useState([]);
    const [duoProfile, setDuoProfile] = useState(null);
    const [communities, setCommunities] = useState([]);
    const [notification, setNotification] = useState({ msg: '', type: 'info' });

    // Credit modal
    const [creditModalOpen, setCreditModalOpen] = useState(false);
    const [creditAmount, setCreditAmount] = useState('');
    const [creditMsg, setCreditMsg] = useState('');

    // Tab
    const [activeTab, setActiveTab] = useState('overview');

    const notify = (msg, type = 'info') => {
        setNotification({ msg, type });
        setTimeout(() => setNotification({ msg: '', type: 'info' }), 3500);
    };

    useEffect(() => {
        if (user) {
            setEditUsername(user.username || '');
            setEditBio(user.bio || '');
            setEditProfilePic(user.profilePic || '');
            setEditSocials(user.socials || { instagram: '', discord: '', facebook: '' });
            fetchOrders();
            fetchCommunityData();
            if (user.following?.length) fetchFollowingProfiles();
            if (user.followers?.length) fetchFollowerProfiles();
            if (user.dynamicDuo) fetchDuoProfile(user.dynamicDuo);
        }
    }, [user]);

    const fetchOrders = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/orders/${user.armsoryID}`);
            if (res.ok) setOrders(await res.json());
        } catch { }
    };

    const fetchCommunityData = async () => {
        if (!user.communities?.length) return;
        try {
            const comRes = await fetch('http://localhost:5000/api/communities/all');
            if (comRes.ok) {
                const all = await comRes.json();
                const mine = all.filter(c => user.communities.includes(c.productId));
                setCommunities(mine);
            }
        } catch { }
    };

    const fetchFollowingProfiles = async () => {
        const profiles = await Promise.all(
            (user.following || []).map(id =>
                fetch(`http://localhost:5000/api/users/profile/${id}`).then(r => r.ok ? r.json() : null)
            )
        );
        setFollowingProfiles(profiles.filter(Boolean));
    };

    const fetchFollowerProfiles = async () => {
        const profiles = await Promise.all(
            (user.followers || []).map(id =>
                fetch(`http://localhost:5000/api/users/profile/${id}`).then(r => r.ok ? r.json() : null)
            )
        );
        setFollowerProfiles(profiles.filter(Boolean));
    };

    const fetchDuoProfile = async (armsoryID) => {
        try {
            const res = await fetch(`http://localhost:5000/api/users/profile/${armsoryID}`);
            if (res.ok) setDuoProfile(await res.json());
        } catch { }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            const res = await fetch('http://localhost:5000/api/users/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    armsoryID: user.armsoryID,
                    username: editUsername,
                    bio: editBio,
                    profilePic: editProfilePic,
                    socials: editSocials
                })
            });
            const data = await res.json();
            if (res.ok) {
                await fetchSession();
                setEditing(false);
                if (data.creditsEarned > 0) {
                    notify(`Profile saved! +${data.creditsEarned} credits for linking socials.`, 'success');
                } else {
                    notify('Profile saved!', 'success');
                }
            } else {
                notify(data.message || 'Error saving profile.', 'error');
            }
        } catch {
            notify('Connection error.', 'error');
        }
        setSaving(false);
    };

    const handleCancelDuoRequest = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/users/duo-request', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID })
            });
            const data = await res.json();
            notify(data.message, res.ok ? 'success' : 'error');
            if (res.ok) await fetchSession();
        } catch {
            notify('Connection error.', 'error');
        }
    };

    const handleAcceptDuo = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/users/duo-request/accept', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID })
            });
            const data = await res.json();
            notify(data.message, res.ok ? 'success' : 'error');
            if (res.ok) {
                await fetchSession();
                if (data.user?.dynamicDuo) fetchDuoProfile(data.user.dynamicDuo);
            }
        } catch {
            notify('Connection error.', 'error');
        }
    };

    const handleDeclineDuo = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/users/duo-request/decline', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID })
            });
            const data = await res.json();
            notify(data.message, res.ok ? 'success' : 'error');
            if (res.ok) await fetchSession();
        } catch {
            notify('Connection error.', 'error');
        }
    };

    const handleBreakDuo = async () => {
        if (!window.confirm('Break your Dynamic Duo?')) return;
        try {
            const res = await fetch('http://localhost:5000/api/users/duo', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID })
            });
            const data = await res.json();
            notify(data.message, res.ok ? 'success' : 'error');
            if (res.ok) {
                setDuoProfile(null);
                await fetchSession();
            }
        } catch {
            notify('Connection error.', 'error');
        }
    };

    const handleCreditRequest = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/admin/credits/requests', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID, username: user.username, amount: parseInt(creditAmount) })
            });
            const data = await res.json();
            if (res.ok) {
                setCreditMsg('Request submitted!');
                setTimeout(() => { setCreditModalOpen(false); setCreditMsg(''); setCreditAmount(''); }, 2000);
            } else {
                setCreditMsg(data.message || 'Error.');
            }
        } catch {
            setCreditMsg('Connection error.');
        }
    };

    if (!user) {
        return (
            <div className="profile-page">
                <Navbar />
                <div className="profile-not-logged">
                    <User size={64} className="not-logged-icon" />
                    <h2>Access Denied</h2>
                    <p>You must be logged in to view your agent record.</p>
                </div>
            </div>
        );
    }

    const isMod = (community) => community.mods?.includes(user.armsoryID);
    const hasDuoRequest = user.dynamicDuoRequest;
    const hasIncomingDuo = hasDuoRequest && user.dynamicDuoRequest.status === 'incoming';
    const hasPendingDuo = hasDuoRequest && user.dynamicDuoRequest.status === 'pending';

    const TABS = [
        { id: 'overview', label: 'Overview' },
        { id: 'social', label: 'Social' },
        { id: 'communities', label: 'Communities' },
        { id: 'games', label: 'Games' },
    ];

    return (
        <div className="profile-page">
            <Navbar />

            {/* Notification */}
            <AnimatePresence>
                {notification.msg && (
                    <motion.div
                        className={`profile-toast profile-toast--${notification.type}`}
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                    >
                        {notification.msg}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="profile-container">

                {/* ── Hero Header ── */}
                <div className="profile-hero">
                    <div className="profile-avatar-ring">
                        <div className="profile-avatar" style={{ overflow: 'hidden' }}>
                            {user.profilePic ? (
                                <img src={user.profilePic} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <User size={48} />
                            )}
                        </div>
                        {user.dynamicDuo && (
                            <div className="duo-ring-label">DUO</div>
                        )}
                    </div>

                    <div className="profile-hero-info">
                        {editing ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <input
                                    className="profile-username-input"
                                    value={editUsername}
                                    onChange={e => setEditUsername(e.target.value)}
                                    placeholder="Username"
                                    autoFocus
                                />
                                <input
                                    className="profile-username-input"
                                    style={{ fontSize: '0.8rem', padding: '6px' }}
                                    value={editProfilePic}
                                    onChange={e => setEditProfilePic(e.target.value)}
                                    placeholder="Profile Picture URL"
                                />
                            </div>
                        ) : (
                            <h1 className="profile-username">{user.username}</h1>
                        )}
                        <div className="profile-armsory-id">@{user.username}</div>
                        <div className="profile-sub-badge">{user.subscriptionType?.toUpperCase() || 'FREE TIER'}</div>

                        <div className="profile-stats-row">
                            <div className="profile-stat">
                                <span className="stat-val">{user.followers?.length || 0}</span>
                                <span className="stat-label">Followers</span>
                            </div>
                            <div className="profile-stat">
                                <span className="stat-val">{user.following?.length || 0}</span>
                                <span className="stat-label">Following</span>
                            </div>
                            <div className="profile-stat">
                                <span className="stat-val">{user['credits points'] || 0}</span>
                                <span className="stat-label">Credits</span>
                            </div>
                            <div className="profile-stat profile-stat--pop">
                                <span className="stat-val" style={{ color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Star size={13} />{user.popPoints || 0}
                                </span>
                                <span className="stat-label">Pop Points</span>
                            </div>
                        </div>
                    </div>

                    <div className="profile-hero-actions">
                        {editing ? (
                            <>
                                <button className="profile-btn profile-btn--green" onClick={handleSaveProfile} disabled={saving}>
                                    <Check size={16} /> {saving ? 'SAVING...' : 'SAVE'}
                                </button>
                                <button className="profile-btn profile-btn--ghost" onClick={() => setEditing(false)}>
                                    <X size={16} /> CANCEL
                                </button>
                            </>
                        ) : (
                            <>
                                <button className="profile-btn profile-btn--red" onClick={() => setEditing(true)}>
                                    <Edit2 size={16} /> EDIT PROFILE
                                </button>
                                <button className="profile-btn profile-btn--ghost" onClick={() => setCreditModalOpen(true)}>
                                    + Request Credits
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* ── Bio ── */}
                <div className="profile-bio-section">
                    {editing ? (
                        <textarea
                            className="profile-bio-input"
                            value={editBio}
                            onChange={e => setEditBio(e.target.value)}
                            placeholder="Write something about yourself..."
                            rows={2}
                        />
                    ) : (
                        <p className="profile-bio">{user.bio || <span className="profile-bio--empty">No bio yet.</span>}</p>
                    )}
                </div>

                {/* ── Dynamic Duo Banner ── */}
                <AnimatePresence>
                    {hasIncomingDuo && (
                        <motion.div
                            className="duo-request-banner"
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <Zap size={20} className="duo-zap" />
                            <span><strong>{user.dynamicDuoRequest.from}</strong> wants to be your Dynamic Duo!</span>
                            <div className="duo-banner-actions">
                                <button className="profile-btn profile-btn--green" onClick={handleAcceptDuo}><Check size={14} /> Accept</button>
                                <button className="profile-btn profile-btn--red" onClick={handleDeclineDuo}><X size={14} /> Decline</button>
                            </div>
                        </motion.div>
                    )}
                    {hasPendingDuo && (
                        <motion.div
                            className="duo-request-banner duo-request-banner--pending"
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <Zap size={20} className="duo-zap" />
                            <span>Duo request sent to <strong>{user.dynamicDuoRequest.to}</strong>. Waiting...</span>
                            <button className="profile-btn profile-btn--ghost" onClick={handleCancelDuoRequest}><X size={14} /> Cancel</button>
                        </motion.div>
                    )}
                    {user.dynamicDuo && duoProfile && (
                        <motion.div
                            className="duo-active-banner"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <Zap size={20} className="duo-zap" />
                            <span>DYNAMIC DUO with</span>
                            <Link to={`/profile/${user.dynamicDuo}`} className="duo-partner-link">
                                {duoProfile.username}
                            </Link>
                            <button className="profile-btn profile-btn--ghost-sm" onClick={handleBreakDuo}>Break Duo</button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── Tabs ── */}
                <div className="profile-tabs">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            className={`profile-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="profile-tab-content">

                    {/* ── Overview Tab ── */}
                    {activeTab === 'overview' && (
                        <div className="profile-section-grid">
                            <div className="profile-card">
                                <h3 className="card-title"><User size={16} /> Agent Intel</h3>
                                <div className="info-row"><span className="info-label">Email</span><span className="info-value">{user.useremail}</span></div>
                                <div className="info-row"><span className="info-label">Age</span><span className="info-value">{user.age}</span></div>
                                <div className="info-row"><span className="info-label">Subscription</span><span className="info-value">{user.subscriptionType}</span></div>
                            </div>

                            <div className="profile-card profile-card--credits" onClick={() => setCreditModalOpen(true)}>
                                <h3 className="card-title"><Star size={16} /> Arsenal Credits</h3>
                                <div className="credits-amount">{(user['credits points'] || 0).toLocaleString()}</div>
                                <div className="credits-sub">Click to request more</div>
                            </div>

                            <div className="profile-card orders-nav-card" onClick={() => navigate('/orders')}>
                                <h3 className="card-title"><Gamepad2 size={16} /> Deployments</h3>
                                <div className="orders-count-big">{orders.length}</div>
                                <div className="orders-nav-arrow">View All →</div>
                            </div>

                            <div className="profile-card" style={{ gridColumn: '1 / -1' }}>
                                <h3 className="card-title"><Award size={16} /> Badges &amp; Pop Points</h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 4 }}>
                                    {BADGE_DEFS.map(badge => {
                                        const count = user.badgeCount?.[badge.id] || 0;
                                        return (
                                            <div
                                                key={badge.id}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: 7,
                                                    padding: '8px 14px', borderRadius: 8,
                                                    border: `1px solid ${badge.color}44`,
                                                    background: `${badge.color}0d`,
                                                    opacity: count > 0 ? 1 : 0.35,
                                                    boxShadow: count > 0 ? `0 0 10px ${badge.color}33` : 'none'
                                                }}
                                            >
                                                <span style={{ fontSize: '1.1rem' }}>{badge.emoji}</span>
                                                <span style={{ color: badge.color, fontFamily: 'var(--font-display)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em' }}>{badge.name}</span>
                                                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '0.85rem' }}>×{count}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Social Tab ── */}
                    {activeTab === 'social' && (
                        <div className="profile-section-grid">
                            {/* Socials card */}
                            <div className="profile-card">
                                <h3 className="card-title"><LinkIcon size={16} /> Socials <span className="card-subtitle">(+10 credits each)</span></h3>
                                {[
                                    { key: 'instagram', label: 'Instagram', Icon: Instagram },
                                    { key: 'discord', label: 'Discord', Icon: MessageSquare },
                                    { key: 'facebook', label: 'Facebook', Icon: Facebook },
                                ].map(({ key, label, Icon }) => (
                                    <div key={key} className="social-row">
                                        <Icon size={18} className="social-icon" />
                                        <span className="social-label">{label}</span>
                                        {editing ? (
                                            <input
                                                className="social-input"
                                                value={editSocials[key] || ''}
                                                onChange={e => setEditSocials(p => ({ ...p, [key]: e.target.value }))}
                                                placeholder={`Your ${label} handle`}
                                            />
                                        ) : (
                                            <span className="social-value">
                                                {user.socials?.[key] || <span className="empty-state">Not linked</span>}
                                                {!user.socialsRewarded?.includes(key) && user.socials?.[key] && (
                                                    <span className="reward-tag">✓ Linked</span>
                                                )}
                                            </span>
                                        )}
                                        {!user.socialsRewarded?.includes(key) && !user.socials?.[key] && (
                                            <span className="reward-tag reward-tag--pending">+10 cr</span>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Followers */}
                            <div className="profile-card">
                                <h3 className="card-title"><Heart size={16} /> Followers ({user.followers?.length || 0})</h3>
                                {followerProfiles.length === 0
                                    ? <p className="empty-state">No followers yet.</p>
                                    : followerProfiles.map(p => (
                                        <Link key={p.armsoryID} to={`/profile/${p.armsoryID}`} className="user-list-item">
                                            <div className="user-list-avatar" style={{ overflow: 'hidden' }}>
                                                {p.profilePic ? (
                                                    <img src={p.profilePic} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                                                ) : (
                                                    <User size={14} />
                                                )}
                                            </div>
                                            <span>{p.username}</span>
                                        </Link>
                                    ))}
                            </div>

                            {/* Following */}
                            <div className="profile-card">
                                <h3 className="card-title"><UserPlus size={16} /> Following ({user.following?.length || 0})</h3>
                                {followingProfiles.length === 0
                                    ? <p className="empty-state">Not following anyone yet.</p>
                                    : followingProfiles.map(p => (
                                        <Link key={p.armsoryID} to={`/profile/${p.armsoryID}`} className="user-list-item">
                                            <div className="user-list-avatar" style={{ overflow: 'hidden' }}>
                                                {p.profilePic ? (
                                                    <img src={p.profilePic} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                                                ) : (
                                                    <User size={14} />
                                                )}
                                            </div>
                                            <span>{p.username}</span>
                                        </Link>
                                    ))}
                            </div>

                            {/* Dynamic Duo */}
                            <div className="profile-card profile-card--duo">
                                <h3 className="card-title"><Zap size={16} /> Dynamic Duo</h3>
                                {user.dynamicDuo ? (
                                    duoProfile ? (
                                        <div className="duo-partner-card">
                                            <div className="duo-avatar" style={{ overflow: 'hidden' }}>
                                                {duoProfile.profilePic ? (
                                                    <img src={duoProfile.profilePic} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                                                ) : (
                                                    <User size={32} />
                                                )}
                                            </div>
                                            <div>
                                                <Link to={`/profile/${user.dynamicDuo}`} className="duo-partner-name">{duoProfile.username}</Link>

                                            </div>
                                            <button className="profile-btn profile-btn--ghost-sm" onClick={handleBreakDuo}>Break</button>
                                        </div>
                                    ) : <p className="empty-state">Loading duo partner...</p>
                                ) : !hasDuoRequest ? (
                                    <div>
                                        <p className="empty-state">No Dynamic Duo yet. Find a partner on their profile.</p>
                                        <p className="duo-cost-note">Sending a request costs {DUO_COST} credits.</p>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    )}

                    {/* ── Communities Tab ── */}
                    {activeTab === 'communities' && (
                        <div className="communities-grid">
                            {communities.length === 0
                                ? <p className="empty-state" style={{ gridColumn: '1/-1' }}>You haven't joined any communities yet. <Link to="/communities" style={{ color: 'var(--accent-gold)' }}>Browse communities →</Link></p>
                                : communities.map(c => (
                                    <Link key={c.communityId} to={`/community/${c.productId}`} className="community-card-profile">
                                        <div className="community-card-top">
                                            <Users size={20} />
                                            <h4>{c.productName}</h4>
                                        </div>
                                        <div className="community-card-bottom">
                                            <span>{c.members?.length || 0} members</span>
                                            {isMod(c) && (
                                                <span className="mod-badge-platinum"><Shield size={12} /> MOD</span>
                                            )}
                                        </div>
                                    </Link>
                                ))}
                        </div>
                    )}

                    {/* ── Games Tab ── */}
                    {activeTab === 'games' && (
                        <div className="games-grid">
                            {(user.gamesowned?.length === 0 || !user.gamesowned)
                                ? <p className="empty-state" style={{ gridColumn: '1/-1' }}>No games in your library yet.</p>
                                : user.gamesowned.map(id => (
                                    <Link key={id} to={`/product/${id}`} className="game-owned-chip">
                                        <Gamepad2 size={16} />
                                        <span>{id}</span>
                                    </Link>
                                ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Credit Request Modal */}
            {creditModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <button className="modal-close" onClick={() => setCreditModalOpen(false)}><X size={20} /></button>
                        <h3>Request Credits</h3>
                        {creditMsg && <p className={creditMsg.startsWith('Request') ? 'auth-success' : 'auth-error'}>{creditMsg}</p>}
                        <form onSubmit={handleCreditRequest}>
                            <input
                                type="number"
                                placeholder="Amount (e.g. 5000)"
                                value={creditAmount}
                                onChange={e => setCreditAmount(e.target.value)}
                                required min="1"
                                className="modal-input"
                            />
                            <button type="submit" className="profile-btn profile-btn--red" style={{ width: '100%', justifyContent: 'center' }}>
                                Submit Request
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
