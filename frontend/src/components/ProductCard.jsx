import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingCart, Plus, Minus } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import './ProductCard.css';

const ProductCard = ({ product, tag }) => {
    const navigate = useNavigate();
    const { cartItems, addToCart, updateQuantity } = useContext(CartContext);

    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [isUpdatingCart, setIsUpdatingCart] = useState(false);

    const [selectedVersion, setSelectedVersion] = useState('softcopy');

    const isGame = product.productType === 'Game';
    const hasHardcopy = isGame && product.additionalDetails?.hardcopyAvailable;
    const isSoftcopyGame = isGame && (!hasHardcopy || selectedVersion === 'softcopy');

    const currentId = hasHardcopy && selectedVersion === 'hardcopy' ? `${product.id}-hardcopy` : product.id;
    const cartItem = cartItems.find(i => i.id === currentId);
    const cartQuantity = cartItem ? cartItem.quantity : 0;

    let displayPrice = product.displayPrice;
    let originalPrice = product.price || product.originalPrice;
    let discount = product.discountPercentage || product.discount;

    if (hasHardcopy && selectedVersion === 'hardcopy' && product.additionalDetails.hardcopyDetails) {
        const hd = product.additionalDetails.hardcopyDetails;
        originalPrice = hd.price;
        discount = hd.discountPercentage || 0;
        displayPrice = Math.floor(originalPrice - (discount / 100) * originalPrice);
    }

    const imagesArray = product.productImages || product.images;
    const images = imagesArray && imagesArray.length > 0
        ? imagesArray
        : ['https://via.placeholder.com/400x400?text=No+Image'];

    const nextImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const setSpecificImage = (e, index) => {
        e.stopPropagation();
        setCurrentImageIndex(index);
    };

    const handleCardClick = () => {
        navigate(`/product/${product.id}`);
    };

    const handleAddToCart = async (e) => {
        e.stopPropagation();
        if (isUpdatingCart) return;
        setIsUpdatingCart(true);

        const cartProduct = { ...product };
        cartProduct.id = currentId;

        if (hasHardcopy && selectedVersion === 'hardcopy') {
            cartProduct.price = originalPrice;
            cartProduct.discountPercentage = discount;
            cartProduct.displayPrice = displayPrice;
            cartProduct.productName = `${product.productName} (Physical)`;
            cartProduct.stock = product.additionalDetails.hardcopyDetails.stock;
        } else if (isSoftcopyGame) {
            cartProduct.productName = `${product.productName} (Digital)`;
        }

        await addToCart(cartProduct, 1);
        setIsUpdatingCart(false);
    };

    const handleUpdateQuantity = async (e, newQuantity) => {
        e.stopPropagation();
        if (isUpdatingCart || newQuantity < 0) return;
        setIsUpdatingCart(true);
        await updateQuantity(currentId, newQuantity);
        setIsUpdatingCart(false);
    };

    return (
        <motion.div
            className="product-card glass"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={handleCardClick}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5 }}
            whileHover={{ y: -5 }}
        >
            <div className="product-image-container">
                {tag && <div className="product-tag">{tag}</div>}
                {discount > 0 && !tag && (
                    <div className="product-tag discount-tag">-{discount}%</div>
                )}

                <AnimatePresence mode="wait">
                    <motion.img
                        key={currentImageIndex}
                        src={images[currentImageIndex]}
                        alt={product.productName}
                        className="product-image"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        transition={{ duration: 0.3 }}
                    />
                </AnimatePresence>

                {images.length > 1 && isHovered && (
                    <>
                        <button className="img-nav-btn prev" onClick={prevImage}>
                            <ChevronLeft size={20} />
                        </button>
                        <button className="img-nav-btn next" onClick={nextImage}>
                            <ChevronRight size={20} />
                        </button>
                        <div className="img-dots">
                            {images.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`img-dot ${idx === currentImageIndex ? 'active' : ''}`}
                                    onClick={(e) => setSpecificImage(e, idx)}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            <div className="product-info">
                <h3 className="product-name" title={product.productName}>
                    {product.productName}
                </h3>

                {hasHardcopy && (
                    <div className="version-toggle">
                        <button
                            className={`version-btn ${selectedVersion === 'softcopy' ? 'active' : ''}`}
                            onClick={(e) => { e.stopPropagation(); setSelectedVersion('softcopy'); }}
                        >
                            Digital
                        </button>
                        <button
                            className={`version-btn ${selectedVersion === 'hardcopy' ? 'active' : ''}`}
                            onClick={(e) => { e.stopPropagation(); setSelectedVersion('hardcopy'); }}
                        >
                            Physical
                        </button>
                    </div>
                )}

                <div className="product-price-row">
                    <div className="price-container">
                        <span className="display-price">₹{displayPrice}</span>
                        {originalPrice > displayPrice && (
                            <span className="original-price">₹{originalPrice}</span>
                        )}
                    </div>
                    {cartQuantity > 0 ? (
                        isSoftcopyGame ? (
                            <button
                                className="add-to-cart-btn added"
                                onClick={(e) => handleUpdateQuantity(e, 0)}
                                disabled={isUpdatingCart}
                                title="Digital copy already purchased - Click to remove"
                            >
                                <ShoppingCart size={18} fill="currentColor" />
                            </button>
                        ) : (
                            <div className="cart-counter" onClick={(e) => e.stopPropagation()}>
                                <button className="counter-btn" onClick={(e) => handleUpdateQuantity(e, cartQuantity - 1)}>
                                    <Minus size={14} />
                                </button>
                                <span className="counter-val" style={{ opacity: isUpdatingCart ? 0.5 : 1 }}>{cartQuantity}</span>
                                <button className="counter-btn" onClick={(e) => handleUpdateQuantity(e, cartQuantity + 1)}>
                                    <Plus size={14} />
                                </button>
                            </div>
                        )
                    ) : (
                        <button
                            className="add-to-cart-btn"
                            onClick={handleAddToCart}
                            title="Add to Cart"
                            disabled={isUpdatingCart}
                        >
                            <ShoppingCart size={18} />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default ProductCard;
