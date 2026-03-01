import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import Navbar from '../components/Navbar';
import ProductGrid from '../components/ProductGrid';
import CheckoutModal from '../components/CheckoutModal';
import './Cart.css';

const Cart = () => {
    const { user, setAuthModalOpen, fetchSession } = useContext(AuthContext);
    const { cartItems, fetchCart, updateQuantity, addToCart, isCartLoading } = useContext(CartContext);

    const [recommendedProducts, setRecommendedProducts] = useState([]);
    const [checkoutMessage, setCheckoutMessage] = useState('');
    const [isCheckoutModalOpen, setCheckoutModalOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        // Dynamic recommendation based on cart contents
        if (cartItems.length === 0) {
            setRecommendedProducts([]);
            return;
        }

        const cartIds = new Set(cartItems.map(i => i.id));

        // Collect productTypes and genres from cart items
        const primaryTypes = new Set(cartItems.map(item => item.productType));
        const cartGenres = new Set(
            cartItems.flatMap(item => {
                const g = item.additionalDetails?.genre;
                if (!g) return [];
                return Array.isArray(g) ? g : [g];
            })
        );

        fetch('http://localhost:5000/api/products')
            .then(res => res.json())
            .then(allProducts => {
                // Exclude items already in cart
                const candidates = allProducts.filter(p => !cartIds.has(p.id) && primaryTypes.has(p.productType));

                // Genre-matching candidates (handle both string and array genres)
                let genreMatches = [];
                if (cartGenres.size > 0) {
                    genreMatches = candidates.filter(p => {
                        const g = p.additionalDetails?.genre;
                        if (!g) return false;
                        const genres = Array.isArray(g) ? g : [g];
                        return genres.some(genre => cartGenres.has(genre));
                    });
                }

                // Fallback: fill remaining slots with top-grossing products (by sales)
                const genreMatchIds = new Set(genreMatches.map(p => p.id));
                const fallback = candidates
                    .filter(p => !genreMatchIds.has(p.id))
                    .sort((a, b) => (b.sales || 0) - (a.sales || 0));

                const combined = [...genreMatches, ...fallback].slice(0, 10);
                setRecommendedProducts(combined);
            })
            .catch(err => console.error('Error fetching recommendations:', err));
    }, [cartItems]);

    const handleUpdateQuantity = async (id, newQuantity) => {
        if (isUpdating) return;
        setIsUpdating(true);
        await updateQuantity(id, newQuantity);
        setIsUpdating(false);
    };

    const handleRemoveItem = async (id) => {
        if (isUpdating) return;
        setIsUpdating(true);
        await updateQuantity(id, 0);
        setIsUpdating(false);
    };

    const handleSwitchVersion = async (item, targetVersion) => {
        if (isUpdating) return;
        setIsUpdating(true);

        const isHardcopy = item.id.endsWith('-hardcopy');
        const baseId = isHardcopy ? item.id.replace('-hardcopy', '') : item.id;
        const hd = item.additionalDetails?.hardcopyDetails;

        let otherProduct;

        if (targetVersion === 'physical' && hd) {
            // Physical: compute from hardcopyDetails already in the item
            otherProduct = { ...item };
            otherProduct.id = `${baseId}-hardcopy`;
            otherProduct.productName = item.productName.replace(' (Digital)', '').trim() + ' (Physical)';
            otherProduct.price = hd.price;
            otherProduct.discountPercentage = hd.discountPercentage || 0;
            otherProduct.displayPrice = Math.floor(hd.price - (hd.discountPercentage || 0) / 100 * hd.price);
            otherProduct.stock = hd.stock;
            otherProduct.deliveryIn = hd.deliveryIn || '3 days';
            otherProduct.deliveryType = 'physical';
            otherProduct.status = 'pending';
        } else {
            // Digital: fetch original product from API to get the correct digital price
            try {
                const res = await fetch(`http://localhost:5000/api/products/${baseId}`);
                const baseProduct = await res.json();
                otherProduct = { ...baseProduct };
                otherProduct.productName = baseProduct.productName + ' (Digital)';
                otherProduct.deliveryType = 'digital';
                otherProduct.status = 'delivered';
                otherProduct.images = baseProduct.productImages || item.images;
            } catch {
                // Fallback: use item data without overwriting price
                otherProduct = { ...item };
                otherProduct.id = baseId;
                otherProduct.productName = item.productName.replace(' (Physical)', '').trim() + ' (Digital)';
                otherProduct.deliveryType = 'digital';
                otherProduct.status = 'delivered';
            }
        }

        // Remove current item, then add the other version with same quantity
        await updateQuantity(item.id, 0);
        await addToCart(otherProduct, item.quantity);
        setIsUpdating(false);
    };

    const calculateTotal = () => {
        return cartItems.reduce((total, item) => total + (item.displayPrice * item.quantity), 0);
    };

    const calculateOriginalTotal = () => {
        return cartItems.reduce((total, item) => total + ((item.originalPrice || item.displayPrice) * item.quantity), 0);
    };

    const handleCheckout = async () => {
        if (!user) {
            setAuthModalOpen(true);
            return;
        }
        setCheckoutModalOpen(true);
    };

    const onCheckoutSuccess = async (orderID) => {
        setCheckoutModalOpen(false);
        setCheckoutMessage(`Deploying logistics... Success! Tracking # ${orderID}`);
        // Refresh cart to empty state (assuming backend cleared it on checkout, otherwise call fetchCart)
        await fetchCart();
        await fetchSession();
    };

    const total = calculateTotal();
    const originalTotal = calculateOriginalTotal();
    const discount = originalTotal - total;

    return (
        <div className="cart-page">
            <Navbar />

            <div className="cart-header">
                <h1 className="cart-title">Your Loadout</h1>
            </div>

            <div className="cart-container">
                <div className="cart-items-section">
                    {isCartLoading ? (
                        <div className="empty-cart-msg">Loading ...</div>
                    ) : cartItems.length === 0 ? (
                        <div className="empty-cart-msg">
                            Your loadout is empty. Head to the Arsenal to gear up.
                        </div>
                    ) : (
                        <AnimatePresence>
                            {cartItems.map((item) => (
                                <motion.div
                                    key={item.id}
                                    className="cart-item"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, height: 0, padding: 0, margin: 0, overflow: 'hidden' }}
                                    transition={{ duration: 0.3 }}
                                    style={{ opacity: isUpdating ? 0.7 : 1 }}
                                >
                                    <Link to={`/product/${item.id}`}>
                                        <img
                                            src={(item.images && item.images.length > 0) ? item.images[0] : (item.productImages && item.productImages.length > 0) ? item.productImages[0] : 'https://via.placeholder.com/150'}
                                            alt={item.productName}
                                            className="cart-item-image"
                                        />
                                    </Link>

                                    <div className="cart-item-info">
                                        <h3 className="cart-item-title">{item.productName}</h3>

                                        {/* Digital / Physical toggle for Game items */}
                                        {item.productType === 'Game' && item.additionalDetails?.hardcopyAvailable && (
                                            <div className="version-toggle" style={{ marginBottom: '0.5rem' }}>
                                                <button
                                                    className={`version-btn ${item.deliveryType === 'digital' ? 'active' : ''}`}
                                                    onClick={() => handleSwitchVersion(item, 'digital')}
                                                    disabled={isUpdating || item.deliveryType === 'digital'}
                                                >
                                                    ⚡ Digital
                                                </button>
                                                <button
                                                    className={`version-btn ${item.deliveryType !== 'digital' ? 'active' : ''}`}
                                                    onClick={() => handleSwitchVersion(item, 'physical')}
                                                    disabled={isUpdating || item.deliveryType !== 'digital'}
                                                >
                                                    📦 Physical
                                                </button>
                                            </div>
                                        )}

                                        <div className="cart-item-price">₹{item.displayPrice} x {item.quantity} </div>

                                        <div className="cart-item-controls">
                                            <div className="cart-qty-control">
                                                <button
                                                    className="cart-qty-btn"
                                                    onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                                    disabled={isUpdating}
                                                >
                                                    -
                                                </button>
                                                <span className="cart-qty-display">{item.quantity}</span>
                                                <button
                                                    className="cart-qty-btn"
                                                    onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                                    disabled={isUpdating}
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <button
                                                className="remove-btn"
                                                onClick={() => handleRemoveItem(item.id)}
                                                disabled={isUpdating}
                                            >
                                                <Trash2 size={16} /> Remove
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    )}
                </div>

                {cartItems.length > 0 && (
                    <div className="cart-summary">
                        <h2 className="summary-title">Summary</h2>

                        <div className="summary-row">
                            <span>Subtotal</span>
                            <span>₹{originalTotal.toFixed(2)}</span>
                        </div>

                        {discount > 0 && (
                            <div className="summary-row" style={{ color: 'var(--primary-accent)' }}>
                                <span>Discount</span>
                                <span>-₹{discount.toFixed(2)}</span>
                            </div>
                        )}

                        <div className="summary-row">
                            <span>Delivery</span>
                            <span>Free</span>
                        </div>

                        <div className="summary-row total">
                            <span>Total</span>
                            <span>₹{total.toFixed(2)}</span>
                        </div>

                        {checkoutMessage && <div style={{ color: checkoutMessage.startsWith('Success') ? 'var(--neon-cyan)' : 'var(--valorant-red)', marginBottom: '1rem', textAlign: 'center' }}>{checkoutMessage}</div>}

                        <button
                            className="checkout-btn"
                            onClick={handleCheckout}
                        >
                            PROCEED TO CHECKOUT
                        </button>

                        <div className="summary-gold-corner-h" />
                        <div className="summary-gold-corner-v" />
                    </div>
                )}
            </div>

            {/* Recommended Products Section */}
            {recommendedProducts.length > 0 && (
                <div className="cart-recommended-section">
                    <ProductGrid
                        title="RECOMMENDED FOR YOU"
                        subtitle="Items you might also like to add to your loadout."
                        products={recommendedProducts}
                    />
                </div>
            )}
            {isCheckoutModalOpen && (
                <CheckoutModal
                    onClose={() => setCheckoutModalOpen(false)}
                    onSuccess={onCheckoutSuccess}
                    cartItems={cartItems}
                />
            )}
        </div>
    );
};

export default Cart;
