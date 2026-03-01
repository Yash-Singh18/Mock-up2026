import React from 'react';
import { Instagram, Github, Facebook, MessageCircle, ShoppingBag } from 'lucide-react';
import './Footer.css';

const Footer = () => {
    const commonLink = "https://www.instagram.com/yash.18s?igsh=aXViNHB1djYyeWo5";

    return (
        <footer className="footer-section">
            <div className="footer-container">

                {/* Top section: Brand and quote */}
                <div className="footer-top">
                    <div className="footer-brand">
                        <span className="logo-icon">V</span>
                        <span className="logo-text">STORE</span>
                    </div>
                    <div className="footer-quote">
                        "We don't just equip you for the game. We equip you to change it."
                    </div>
                </div>

                {/* Divider */}
                <div className="footer-divider"></div>

                {/* Bottom section: Links and Copyright */}
                <div className="footer-bottom">
                    <div className="footer-copyright">
                        {new Date().getFullYear()} V-STORE // ALL RIGHTS RESERVED.
                    </div>

                    <div className="footer-socials">
                        <a href={commonLink} target="_blank" rel="noopener noreferrer" className="social-link" title="Instagram">
                            <Instagram size={20} />
                        </a>
                        <a href={commonLink} target="_blank" rel="noopener noreferrer" className="social-link" title="Amazon">
                            <ShoppingBag size={20} />
                        </a>
                        <a href={commonLink} target="_blank" rel="noopener noreferrer" className="social-link" title="GitHub">
                            <Github size={20} />
                        </a>
                        <a href={commonLink} target="_blank" rel="noopener noreferrer" className="social-link" title="Facebook">
                            <Facebook size={20} />
                        </a>
                        <a href={commonLink} target="_blank" rel="noopener noreferrer" className="social-link" title="WhatsApp">
                            <MessageCircle size={20} />
                        </a>
                    </div>
                </div>

            </div>
        </footer>
    );
};

export default Footer;
