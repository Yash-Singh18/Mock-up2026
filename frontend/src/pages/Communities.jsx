import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, UserPlus, Trophy, Star, Search, Globe } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './Communities.css';

const Communities = () => {
    const { user } = useContext(AuthContext);
    const [communities, setCommunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [joinLoading, setJoinLoading] = useState('');
    const [notification, setNotification] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    const notify = (msg) => {
        setNotification(msg);
        setTimeout(() => setNotification(''), 3000);
    };

    useEffect(() => {
        fetchCommunities();
    }, []);

    const fetchCommunities = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/communities/all');
            if (res.ok) setCommunities(await res.json());
        } catch { }
        setLoading(false);
    };

    const handleJoin = async (productId) => {
        if (!user) { notify('Login to join communities.'); return; }
        setJoinLoading(productId);
        const endpoint = productId === 'global'
            ? 'http://localhost:5000/api/communities/global/join'
            : `http://localhost:5000/api/communities/${productId}/join`;
        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID })
            });
            const data = await res.json();
            notify(data.message);
            if (res.ok) fetchCommunities();
        } catch {
            notify('Connection error.');
        }
        setJoinLoading('');
    };

    const isMember = (c) => user && c.members?.includes(user.armsoryID);

    // Separate Global from the rest
    const globalCommunity = communities.find(c => c.productId === 'global');
    const otherCommunities = communities.filter(c => c.productId !== 'global');

    const filteredOthers = otherCommunities.filter(c =>
        c.productName?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Show global card when searching "global" or no query
    const showGlobal = !searchQuery || 'global'.includes(searchQuery.toLowerCase());

    const RANK_ICONS = [
        <Trophy size={22} style={{ color: '#FFD700' }} />,
        <Trophy size={22} style={{ color: '#C0C0C0' }} />,
        <Trophy size={22} style={{ color: '#CD7F32' }} />,
    ];

    const RANK_STYLES = [
        { border: 'rgba(255,215,0,0.5)', glow: '0 0 24px rgba(255,215,0,0.25)', badge: 'rank-badge--gold' },
        { border: 'rgba(192,192,192,0.4)', glow: '0 0 20px rgba(192,192,192,0.15)', badge: 'rank-badge--silver' },
        { border: 'rgba(205,127,50,0.4)', glow: '0 0 20px rgba(205,127,50,0.15)', badge: 'rank-badge--bronze' },
    ];

    return (
        <div className="communities-page">
            <Navbar />

            <div className="communities-bg-glow" />

            {notification && (
                <div className="comm-toast">{notification}</div>
            )}

            <div className="communities-container">
                <div className="communities-header">
                    <h1 className="communities-page-title">COMMUNITY HUB</h1>
                    <p className="communities-page-sub">Join forces with other agents across all game communities</p>
                </div>

                <div className="comm-search-wrapper">
                    <Search size={18} className="comm-search-icon" />
                    <input
                        type="text"
                        className="comm-search-input"
                        placeholder="Search communities..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>

                {loading && <div className="comm-loading">Loading communities...</div>}

                {/* ── Global Community (Pinned) ── */}
                {!loading && globalCommunity && showGlobal && (
                    <motion.div
                        className="global-community-card"
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        <div className="global-badge">
                            <Globe size={18} />
                            <span>GLOBAL</span>
                        </div>
                        <div className="global-card-inner">
                            <div className="global-info">
                                <Link to="/community/global" className="global-name">
                                    🌐 Global Community
                                </Link>
                                <p className="global-desc">{globalCommunity.description || 'Open to all agents aged 18+'}</p>
                                <div className="global-meta">
                                    <Users size={14} />
                                    <span>{globalCommunity.members?.length || 0} agents</span>
                                    <span className="global-tag">Age 18+</span>
                                </div>
                            </div>
                            <div className="global-action">
                                {isMember(globalCommunity) ? (
                                    <Link to="/community/global" className="top3-btn top3-btn--entered">
                                        ENTER
                                    </Link>
                                ) : (
                                    <button
                                        className="top3-btn"
                                        onClick={() => handleJoin('global')}
                                        disabled={joinLoading === 'global'}
                                    >
                                        {joinLoading === 'global' ? 'JOINING...' : <><UserPlus size={15} /> JOIN</>}
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}

                {!loading && filteredOthers.length === 0 && !showGlobal && (
                    <p className="comm-empty">{searchQuery ? 'No communities match your search.' : 'No communities yet. Add a game product to create one.'}</p>
                )}

                {/* ── Top 3 Podium ── */}
                {!loading && filteredOthers.length > 0 && !searchQuery && (
                    <>
                        <div className="top3-label"><Star size={16} /> TOP COMMUNITIES</div>
                        <div className="top3-grid">
                            {filteredOthers.slice(0, 3).map((c, i) => (
                                <motion.div
                                    key={c.communityId}
                                    className={`top3-card top3-card--${i + 1}`}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    style={{
                                        borderColor: RANK_STYLES[i]?.border,
                                        boxShadow: RANK_STYLES[i]?.glow
                                    }}
                                >
                                    <div className={`rank-badge ${RANK_STYLES[i]?.badge}`}>
                                        {RANK_ICONS[i]}
                                        <span>#{i + 1}</span>
                                    </div>

                                    <div className="top3-sheen" />

                                    <Link to={`/community/${c.productId}`} className="top3-game-name">
                                        {c.productName}
                                    </Link>

                                    <div className="top3-member-count">
                                        <Users size={16} />
                                        {c.members?.length || 0} agents
                                    </div>

                                    {isMember(c) ? (
                                        <Link to={`/community/${c.productId}`} className="top3-btn top3-btn--entered">
                                            ENTER
                                        </Link>
                                    ) : (
                                        <button
                                            className="top3-btn"
                                            onClick={() => handleJoin(c.productId)}
                                            disabled={joinLoading === c.productId}
                                        >
                                            {joinLoading === c.productId ? 'JOINING...' : <><UserPlus size={15} /> JOIN</>}
                                        </button>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    </>
                )}

                {/* ── All Communities List ── */}
                {!loading && filteredOthers.length > 0 && (
                    <>
                        <div className="comm-divider">{searchQuery ? 'SEARCH RESULTS' : 'ALL COMMUNITIES'}</div>
                        <div className="comm-list-grid">
                            {filteredOthers.map((c, i) => (
                                <motion.div
                                    key={c.communityId}
                                    className="comm-list-card"
                                    initial={{ opacity: 0, x: -16 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <div className="comm-list-rank">#{i + 1}</div>
                                    <Link to={`/community/${c.productId}`} className="comm-list-name">{c.productName}</Link>
                                    <div className="comm-list-members">
                                        <Users size={14} /> {c.members?.length || 0}
                                    </div>
                                    {isMember(c) ? (
                                        <Link to={`/community/${c.productId}`} className="comm-list-btn comm-list-btn--in">
                                            ENTER
                                        </Link>
                                    ) : (
                                        <button
                                            className="comm-list-btn"
                                            onClick={() => handleJoin(c.productId)}
                                            disabled={joinLoading === c.productId}
                                        >
                                            {joinLoading === c.productId ? '...' : 'JOIN'}
                                        </button>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Communities;
