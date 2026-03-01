import React from 'react';
import { motion } from 'framer-motion';
import ProductCard from './ProductCard';
import './ProductGrid.css';

const ProductGrid = ({ title, subtitle, products, tag, noPaddingTop }) => {
    if (!products || products.length === 0) return null;

    return (
        <section className="product-grid-section" style={noPaddingTop ? { paddingTop: 0 } : {}}>
            <div className="product-grid-container">
                {title && (
                    <motion.div
                        className="section-header-left"
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.6 }}
                    >
                        <h2 className="grid-title">{title}</h2>
                        {subtitle && <p className="grid-subtitle">{subtitle}</p>}
                    </motion.div>
                )}

                <div className="grid-wrapper">
                    {products.map((product, index) => (
                        <ProductCard
                            key={`${product.id}-${index}`}
                            product={product}
                            tag={tag}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ProductGrid;
