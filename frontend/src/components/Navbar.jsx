import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Gamepad2, LogOut, PackageSearch, Sun, Moon, Users, Bell, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ThemeContext } from '../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, setAuthModalOpen, logout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  const [unreadCount, setUnreadCount] = useState(0);

  // Poll unread notification count every 30 seconds when logged in
  useEffect(() => {
    if (!user) { setUnreadCount(0); return; }
    const fetchUnread = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/notifications/${user.armsoryID}/unread-count`);
        if (res.ok) {
          const { count } = await res.json();
          setUnreadCount(count);
        }
      } catch { }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Reset unread count when navigating to notifications page
  useEffect(() => {
    if (location.pathname === '/notifications') {
      setUnreadCount(0);
    }
  }, [location.pathname]);

  const navLinks = [
    { name: 'Store', path: '/store', icon: <Gamepad2 size={18} /> },
    {
      name: 'Cart',
      path: '/cart',
      icon: (
        <div style={{ position: 'relative' }}>
          <ShoppingCart size={18} />
          {cartCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-8px',
              right: '-8px',
              backgroundColor: 'var(--accent-red)',
              color: 'white',
              borderRadius: '50%',
              width: '16px',
              height: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              fontWeight: 'bold'
            }}>
              {cartCount}
            </span>
          )}
        </div>
      )
    },
    { name: 'Orders', path: '/orders', icon: <PackageSearch size={18} /> },
    { name: 'Communities', path: '/communities', icon: <Users size={18} /> },
    { name: 'Ranked', path: '/ranked', icon: <Trophy size={18} /> },
    { name: 'Profile', path: '/profile', icon: <User size={18} /> },
  ];

  return (
    <nav className="navbar glass">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">V</span>
          <span className="logo-text">STORE</span>
        </Link>

        {/* Navigation Links */}
        <ul className="nav-links">
          {navLinks.map((link) => {
            if (link.name === 'Profile' || link.name === 'Orders' || link.name === 'Communities') {
              return (
                <li key={link.name}>
                  <div
                    className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      if (!user) {
                        setAuthModalOpen(true);
                      } else {
                        navigate(link.path);
                      }
                    }}
                  >
                    {link.icon}
                    <span>{link.name}</span>
                    {location.pathname === link.path && (
                      <motion.div
                        layoutId="navbar-indicator"
                        className="nav-indicator"
                        initial={false}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </div>
                </li>
              );
            }
            return (
              <li key={link.name}>
                <Link
                  to={link.path}
                  className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                >
                  {link.icon}
                  <span>{link.name}</span>
                  {location.pathname === link.path && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="nav-indicator"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* CTA Button / User Info */}
        <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.5rem'
            }}
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Bell Notification Icon */}
          {user && (
            <button
              onClick={() => navigate('/notifications')}
              className="notif-bell-btn"
              aria-label="Notifications"
              style={{
                position: 'relative',
                background: 'transparent',
                border: 'none',
                color: location.pathname === '/notifications' ? 'var(--neon-cyan)' : 'var(--text-primary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.5rem',
                transition: 'color 0.2s'
              }}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '2px',
                  right: '2px',
                  backgroundColor: 'var(--accent-red, #ff4757)',
                  color: 'white',
                  borderRadius: '50%',
                  minWidth: '16px',
                  height: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  padding: '0 3px',
                  boxShadow: '0 0 6px rgba(255,71,87,0.6)'
                }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          )}

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div className="user-credentials" style={{ textAlign: 'right', fontSize: '0.9rem' }}>
                <div style={{ color: 'var(--neon-cyan)', fontWeight: 'bold' }}>{user.username}</div>
                <div style={{ color: 'var(--text-secondary)' }}>Credits: {user['credits points']}</div>
              </div>
              <button onClick={logout} className="btn-primary" style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button className="btn-primary" onClick={() => setAuthModalOpen(true)}>Login</button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
