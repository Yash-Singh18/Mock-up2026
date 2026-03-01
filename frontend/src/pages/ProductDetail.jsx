import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Star, ArrowLeft, Users, Shield, RotateCcw, Package, Truck, Calendar, TrendingUp, Monitor, Gamepad2, Tag, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import ProductGrid from '../components/ProductGrid';
import { CartContext } from '../context/CartContext';
import { StockContext } from '../context/StockContext';
import './ProductDetail.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { cartItems, addToCart, updateQuantity } = useContext(CartContext);
    const { getStock, refreshStock } = useContext(StockContext);

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    // Image Carousel State
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // Cart State
    const [selectedVersion, setSelectedVersion] = useState('softcopy');
    const [localQuantity, setLocalQuantity] = useState(1);
    const [isUpdatingCart, setIsUpdatingCart] = useState(false);
    const [showNotification, setShowNotification] = useState(false);

    // Suggested Products State
    const [suggestedProducts, setSuggestedProducts] = useState([]);

    // Reviews State (local for now, with dummy data)
    const [reviews, setReviews] = useState([
        { id: 1, user: 'ViperMain', rating: 5, text: 'Absolutely stellar gear. Quality is top notch.', isUser: false },
        { id: 2, user: 'JettDash', rating: 4, text: 'Delivery was a bit slow, but the product is exactly as described.', isUser: false },
        { id: 3, user: 'OmenShadow', rating: 5, text: 'Fits my aesthetic perfectly. Will buy again.', isUser: false }
    ]);
    const [newReview, setNewReview] = useState({ rating: 5, text: '' });

    useEffect(() => {
        // Fetch current product
        fetch(`http://localhost:5000/api/products/${id}`)
            .then(res => res.json())
            .then(data => {
                if (data.message) {
                    setProduct(null);
                } else {
                    setProduct(data);
                    setCurrentImageIndex(0);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error('Error fetching product:', err);
                setLoading(false);
            });

        // Fetch suggested products
        fetch('http://localhost:5000/api/products')
            .then(res => res.json())
            .then(data => {
                const valid = data.filter(p => p.id && p.productName);
                if (valid.length === 0) {
                    setSuggestedProducts([]);
                    return;
                }

                const currentIndex = valid.findIndex(p => p.id === id);
                const startIdx = currentIndex >= 0 ? currentIndex + 1 : 0;

                const suggested = [];
                for (let i = 0; i < 15; i++) {
                    const idx = (startIdx + i) % valid.length;
                    if (valid.length > 1 && valid[idx].id === id) {
                        const nextIdx = (idx + 1) % valid.length;
                        suggested.push(valid[nextIdx]);
                    } else {
                        suggested.push(valid[idx]);
                    }
                }
                setSuggestedProducts(suggested);
            });

        setLocalQuantity(1);
        window.scrollTo(0, 0);
    }, [id]);

    const handleNextImage = () => {
        if (!product || !images || images.length <= 1) return;
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const handlePrevImage = () => {
        if (!product || !images || images.length <= 1) return;
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    // Derive version-aware values (mirrors ProductCard logic)
    const isGame = product?.productType === 'Game';
    const hasHardcopy = isGame && product?.additionalDetails?.hardcopyAvailable;
    const currentId = hasHardcopy && selectedVersion === 'hardcopy' ? `${product.id}-hardcopy` : product?.id;
    const cartItem = cartItems.find(i => i.id === currentId);
    const cartQuantity = cartItem ? cartItem.quantity : 0;

    const handleAddToCart = async () => {
        if (!product || isUpdatingCart) return;
        setIsUpdatingCart(true);

        const cartProduct = { ...product };
        cartProduct.id = currentId;

        if (hasHardcopy && selectedVersion === 'hardcopy' && ad.hardcopyDetails) {
            const hd = ad.hardcopyDetails;
            cartProduct.price = hd.price;
            cartProduct.discountPercentage = hd.discountPercentage || 0;
            cartProduct.displayPrice = Math.floor(hd.price - (hd.discountPercentage || 0) / 100 * hd.price);
            cartProduct.stock = hd.stock;
            cartProduct.deliveryIn = hd.deliveryIn || '3 days';
            cartProduct.productName = `${product.productName} (Physical)`;
        } else if (isGame) {
            cartProduct.productName = `${product.productName} (Digital)`;
        }

        const success = await addToCart(cartProduct, localQuantity);
        if (success) {
            setShowNotification(true);
            setTimeout(() => setShowNotification(false), 3000);
            refreshStock(); // Update stock across all pages
        }
        setIsUpdatingCart(false);
    };

    const handleUpdateQuantity = async (newQuantity) => {
        if (!product || isUpdatingCart || newQuantity < 0) return;
        setIsUpdatingCart(true);
        await updateQuantity(currentId, newQuantity);
        setIsUpdatingCart(false);
    };

    const handleAddReview = (e) => {
        e.preventDefault();
        if (!newReview.text.trim()) return;

        const review = {
            id: Date.now(),
            user: 'You (Guest)',
            rating: parseInt(newReview.rating),
            text: newReview.text,
            isUser: true
        };

        setReviews([review, ...reviews]);
        setNewReview({ rating: 5, text: '' });
    };

    const handleDeleteReview = (reviewId) => {
        setReviews(reviews.filter(r => r.id !== reviewId));
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    if (loading) return <div className="product-detail-page"><Navbar /><div style={{ textAlign: 'center', paddingTop: '100px' }}>Loading intel...</div></div>;
    if (!product) return <div className="product-detail-page"><Navbar /><div style={{ textAlign: 'center', paddingTop: '100px' }}>Product not found in database.</div></div>;

    // Use correct field names from products.json
    const images = product.productImages && product.productImages.length > 0 ? product.productImages : ['https://via.placeholder.com/600x600?text=No+Image'];
    const ad = product.additionalDetails || {};
    const genres = ad.genre ? (Array.isArray(ad.genre) ? ad.genre : [ad.genre]) : [];
    const colors = ad.colors ? (Array.isArray(ad.colors) ? ad.colors : [ad.colors]) : [];

    return (
        <div className="product-detail-page">
            <Navbar />

            <div className="back-navigation">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ArrowLeft size={18} />
                    <span>BACK TO STORE</span>
                </button>
            </div>

            <motion.div
                className="product-detail-container"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                {/* ── Left: Image Viewer ── */}
                <div className="product-image-viewer">
                    <div className="img-bracket-h" />
                    <div className="img-bracket-v" />
                    <AnimatePresence mode="wait">
                        <motion.img
                            key={currentImageIndex}
                            src={images[currentImageIndex]}
                            alt={product.productName}
                            className="product-main-image"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.05 }}
                            transition={{ duration: 0.3 }}
                        />
                    </AnimatePresence>

                    {images.length > 1 && (
                        <>
                            <button className="carousel-btn left" onClick={handlePrevImage}>
                                <ChevronLeft size={24} />
                            </button>
                            <button className="carousel-btn right" onClick={handleNextImage}>
                                <ChevronRight size={24} />
                            </button>
                        </>
                    )}
                </div>

                {/* ── Right: Info Section ── */}
                <div className="product-info-section">
                    {/* Title + badges row */}
                    <div className="detail-title-row">
                        <h1 className="detail-title">{product.productName}</h1>
                        <div className="detail-badges">
                            <span className={`detail-type-badge ${product.productType === 'Game' ? 'badge-game' : 'badge-console'}`}>
                                {product.productType === 'Game' ? <Gamepad2 size={14} /> : <Monitor size={14} />}
                                {product.productType}
                            </span>
                            {product.discountPercentage > 0 && (
                                <span className="detail-discount-badge">
                                    <Tag size={13} />
                                    {product.discountPercentage}% OFF
                                </span>
                            )}
                            {product.minAge > 0 && (
                                <span className="detail-age-badge">
                                    <AlertTriangle size={13} />
                                    {product.minAge}+
                                </span>
                            )}
                        </div>
                    </div>

                    <p className="detail-description">{product.description}</p>

                    {/* Version Toggle (Digital / Physical) */}
                    {hasHardcopy && (
                        <div className="pd-version-toggle">
                            <button
                                className={`pd-version-btn ${selectedVersion === 'softcopy' ? 'active' : ''}`}
                                onClick={() => setSelectedVersion('softcopy')}
                            >
                                ⚡ Digital
                            </button>
                            <button
                                className={`pd-version-btn ${selectedVersion === 'hardcopy' ? 'active' : ''}`}
                                onClick={() => setSelectedVersion('hardcopy')}
                            >
                                📦 Physical
                            </button>
                        </div>
                    )}

                    {/* Price Block */}
                    <div className="detail-price-container">
                        {hasHardcopy && selectedVersion === 'hardcopy' && ad.hardcopyDetails ? (() => {
                            const hd = ad.hardcopyDetails;
                            const hcDisplay = Math.floor(hd.price - (hd.discountPercentage || 0) / 100 * hd.price);
                            return (
                                <>
                                    <span className="detail-display-price">₹{hcDisplay.toLocaleString('en-IN')}</span>
                                    {hd.price > hcDisplay && (
                                        <span className="detail-original-price">₹{hd.price.toLocaleString('en-IN')}</span>
                                    )}
                                    {hd.discountPercentage > 0 && (
                                        <span className="detail-discount-badge" style={{ marginLeft: '8px' }}>
                                            <Tag size={13} />{hd.discountPercentage}% OFF
                                        </span>
                                    )}
                                </>
                            );
                        })() : (
                            <>
                                <span className="detail-display-price">₹{product.displayPrice?.toLocaleString('en-IN')}</span>
                                {product.price > product.displayPrice && (
                                    <span className="detail-original-price">₹{product.price?.toLocaleString('en-IN')}</span>
                                )}
                            </>
                        )}
                    </div>

                    {/* Meta Grid: Delivery / Stock / Rating / Sales / Date */}
                    <div className="detail-meta-grid">
                        <div className="meta-item">
                            <Truck size={16} />
                            <div className="meta-content">
                                <span className="meta-label">Delivery</span>
                                <span className="meta-value">{product.deliveryIn || 'N/A'}</span>
                            </div>
                        </div>
                        <div className="meta-item">
                            <Package size={16} />
                            <div className="meta-content">
                                <span className="meta-label">Stock</span>
                                <span className={`meta-value ${product.stock === 'Infinite' ? 'stock-infinite' : ''} ${product.stock !== 'Infinite' && typeof product.stock === 'number' && product.stock <= 0 ? 'stock-out' : ''}`}>
                                    {product.stock === 'Infinite' ? '∞ Infinite' : (typeof product.stock === 'number' && product.stock <= 0 ? '⚠ Out of Stock' : (getStock(product.id) ?? product.stock))}
                                </span>
                            </div>
                        </div>
                        <div className="meta-item">
                            <Star size={16} />
                            <div className="meta-content">
                                <span className="meta-label">Rating</span>
                                <span className="meta-value">{product.rating > 0 ? `${product.rating} / 5` : 'No ratings yet'}</span>
                            </div>
                        </div>
                        <div className="meta-item">
                            <TrendingUp size={16} />
                            <div className="meta-content">
                                <span className="meta-label">Sales</span>
                                <span className="meta-value">{product.sales > 0 ? product.sales.toLocaleString('en-IN') : 'New'}</span>
                            </div>
                        </div>
                        <div className="meta-item">
                            <Calendar size={16} />
                            <div className="meta-content">
                                <span className="meta-label">Listed</span>
                                <span className="meta-value">{formatDate(product.createdOn)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Cart Actions */}
                    {cartQuantity > 0 ? (
                        <div className="cart-actions" style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <div className="quantity-control" style={{ opacity: isUpdatingCart ? 0.5 : 1 }}>
                                <button className="qty-btn" onClick={() => handleUpdateQuantity(cartQuantity - 1)} disabled={isUpdatingCart}>-</button>
                                <span className="qty-display">{cartQuantity}</span>
                                <button className="qty-btn" onClick={() => handleUpdateQuantity(cartQuantity + 1)} disabled={isUpdatingCart}>+</button>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                                <div style={{ color: '#5de898', fontWeight: 'bold', fontFamily: 'var(--font-display)', letterSpacing: '0.1em' }}>IN CART</div>
                                <button
                                    className="remove-cart-btn"
                                    onClick={() => handleUpdateQuantity(0)}
                                    disabled={isUpdatingCart}
                                    style={{
                                        background: 'rgba(255, 70, 85, 0.1)',
                                        color: 'var(--accent-red)',
                                        border: '1px solid var(--accent-red)',
                                        padding: '8px 16px',
                                        fontFamily: 'var(--font-display)',
                                        fontWeight: '700',
                                        fontSize: '0.85rem',
                                        letterSpacing: '0.1em',
                                        textTransform: 'uppercase',
                                        cursor: 'pointer',
                                        clipPath: 'polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)',
                                        transition: 'all 0.2s',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = 'var(--accent-red)';
                                        e.currentTarget.style.color = '#fff';
                                        e.currentTarget.style.boxShadow = '0 0 15px rgba(255,70,85,0.4)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = 'rgba(255, 70, 85, 0.1)';
                                        e.currentTarget.style.color = 'var(--accent-red)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                >
                                    <AlertTriangle size={16} />
                                    {isUpdatingCart ? 'REMOVING...' : 'REMOVE FROM CART'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="cart-actions">
                            <div className="quantity-control">
                                <button className="qty-btn" onClick={() => setLocalQuantity(Math.max(1, localQuantity - 1))}>-</button>
                                <span className="qty-display">{localQuantity}</span>
                                <button className="qty-btn" onClick={() => setLocalQuantity(localQuantity + 1)}>+</button>
                            </div>

                            <button
                                className="add-cart-main-btn"
                                onClick={handleAddToCart}
                                disabled={isUpdatingCart}
                            >
                                {isUpdatingCart ? 'ADDING...' : 'ADD TO CART'}
                            </button>
                        </div>
                    )}

                    <AnimatePresence>
                        {showNotification && (
                            <motion.div
                                className="add-to-cart-notification"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                            >
                                Product added to cart!
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {product.productType === 'Game' && (
                        <Link to={`/community/${product.id}`} className="community-link-btn">
                            <Users size={18} />
                            VIEW COMMUNITY
                        </Link>
                    )}
                </div>
            </motion.div>

            {/* ══════ POLICIES SECTION ══════ */}
            <motion.div
                className="detail-policies-section"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
            >
                <h2 className="section-heading">
                    <Shield size={20} />
                    Policies
                </h2>
                <div className="policies-grid">
                    <div className="policy-card">
                        <RotateCcw size={22} className="policy-icon" />
                        <div className="policy-info">
                            <span className="policy-label">Return Policy</span>
                            <span className="policy-value">{product.returnPolicy || 'Not specified'}</span>
                        </div>
                    </div>
                    <div className="policy-card">
                        <Shield size={22} className="policy-icon" />
                        <div className="policy-info">
                            <span className="policy-label">Refund Policy</span>
                            <span className="policy-value">{product.refundPolicy || 'Not specified'}</span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ══════ ADDITIONAL DETAILS SECTION ══════ */}
            {product.additionalDetails && Object.keys(product.additionalDetails).length > 0 && (
                <motion.div
                    className="detail-additional-section"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                >
                    <h2 className="section-heading">
                        {product.productType === 'Game' ? <Gamepad2 size={20} /> : <Monitor size={20} />}
                        {product.productType === 'Game' ? 'Game Details' : 'Specifications'}
                    </h2>

                    {/* ── Game Details ── */}
                    {product.productType === 'Game' && (
                        <div className="additional-content">
                            <div className="game-info-grid">
                                {ad.developer && (
                                    <div className="game-info-item">
                                        <span className="game-info-label">Developer</span>
                                        <span className="game-info-value">{ad.developer}</span>
                                    </div>
                                )}
                                {ad.publisher && (
                                    <div className="game-info-item">
                                        <span className="game-info-label">Publisher</span>
                                        <span className="game-info-value">{ad.publisher}</span>
                                    </div>
                                )}
                                {ad.platform && (
                                    <div className="game-info-item">
                                        <span className="game-info-label">Platform</span>
                                        <span className="game-info-value">{ad.platform}</span>
                                    </div>
                                )}
                            </div>

                            {genres.length > 0 && (
                                <div className="genre-section">
                                    <span className="genre-label">Genres</span>
                                    <div className="genre-tags">
                                        {genres.map((g, i) => (
                                            <span key={i} className="genre-tag">{g}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {ad.hardcopyAvailable && ad.hardcopyDetails && (
                                <div className="hardcopy-card">
                                    <div className="hardcopy-header">
                                        <Package size={18} />
                                        <span>Physical Copy Available</span>
                                    </div>
                                    <div className="hardcopy-grid">
                                        <div className="hardcopy-item">
                                            <span className="hc-label">Price</span>
                                            <span className="hc-value">₹{ad.hardcopyDetails.price?.toLocaleString('en-IN')}</span>
                                        </div>
                                        {ad.hardcopyDetails.discountPercentage > 0 && (
                                            <div className="hardcopy-item">
                                                <span className="hc-label">Discount</span>
                                                <span className="hc-value">{ad.hardcopyDetails.discountPercentage}% OFF</span>
                                            </div>
                                        )}
                                        <div className="hardcopy-item">
                                            <span className="hc-label">Delivery</span>
                                            <span className="hc-value">{ad.hardcopyDetails.deliveryIn}</span>
                                        </div>
                                        <div className="hardcopy-item">
                                            <span className="hc-label">Stock</span>
                                            <span className="hc-value">{ad.hardcopyDetails.stock?.toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Console Details ── */}
                    {product.productType === 'Console' && (
                        <div className="additional-content">
                            {ad.specifications && (
                                <div className="spec-block">
                                    <span className="spec-label">Specifications</span>
                                    <p className="spec-value">{ad.specifications}</p>
                                </div>
                            )}
                            {colors.length > 0 && (
                                <div className="color-section">
                                    <span className="color-label">Available Colors</span>
                                    <div className="color-chips">
                                        {colors.map((c, i) => (
                                            <span key={i} className="color-chip">{c}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </motion.div>
            )}

            {/* ══════ SUGGESTED PRODUCTS ══════ */}
            <div className="suggested-section">
                <ProductGrid
                    title="SIMILAR PRODUCTS"
                    subtitle="Items similar to your current selection."
                    products={suggestedProducts}
                />
            </div>

            {/* ══════ REVIEWS ══════ */}
            <div className="reviews-section">
                <h2 className="reviews-title">OPERATIVE REVIEWS</h2>

                <div className="reviews-list">
                    {reviews.map(review => (
                        <motion.div
                            key={review.id}
                            className="review-card"
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            {review.isUser && (
                                <button
                                    className="delete-review-btn"
                                    onClick={() => handleDeleteReview(review.id)}
                                >
                                    Delete
                                </button>
                            )}
                            <div className="review-header">
                                <span className="reviewer-name">{review.user}</span>
                                <span className="review-rating">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={16} fill={i < review.rating ? "#ffd700" : "transparent"} color={i < review.rating ? "#ffd700" : "#555"} />
                                    ))}
                                </span>
                            </div>
                            <p className="review-text">{review.text}</p>
                        </motion.div>
                    ))}
                </div>

                <form className="add-review-form" onSubmit={handleAddReview}>
                    <h3>Leave a Review</h3>
                    <select
                        className="review-select"
                        value={newReview.rating}
                        onChange={(e) => setNewReview({ ...newReview, rating: e.target.value })}
                    >
                        <option value="5">5 Stars - Excellent</option>
                        <option value="4">4 Stars - Good</option>
                        <option value="3">3 Stars - Average</option>
                        <option value="2">2 Stars - Poor</option>
                        <option value="1">1 Star - Terrible</option>
                    </select>
                    <textarea
                        className="review-textarea"
                        placeholder="Write your experience with this gear..."
                        value={newReview.text}
                        onChange={(e) => setNewReview({ ...newReview, text: e.target.value })}
                        required
                    />
                    <button type="submit" className="submit-review-btn">Submit Review</button>
                </form>
            </div>
        </div>
    );
};

export default ProductDetail;
