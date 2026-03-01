import React, { useState, useEffect, useMemo, useContext } from 'react';
import { Search } from 'lucide-react';
import Navbar from '../components/Navbar';
import ProductGrid from '../components/ProductGrid';
import { StockContext } from '../context/StockContext';
import './Store.css';

const Store = () => {
    const { products: allStockProducts, isStockLoading } = useContext(StockContext);
    const [products, setProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const loading = isStockLoading;

    // Filter states
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [minRating, setMinRating] = useState(0);
    const [availability, setAvailability] = useState('All');
    const [selectedBrands, setSelectedBrands] = useState([]);
    const [brandSearchQuery, setBrandSearchQuery] = useState('');
    const [activeTags, setActiveTags] = useState([]);
    const [sortBy, setSortBy] = useState('best-selling');
    const [isSortOpen, setIsSortOpen] = useState(false);

    // Sync products from StockContext
    useEffect(() => {
        const validProducts = allStockProducts.filter(p => p.id && p.productName);
        setProducts(validProducts);
    }, [allStockProducts]);

    const allCategories = useMemo(() => Array.from(new Set(products.map(p => p.productType))).filter(Boolean), [products]);
    const allBrands = useMemo(() => {
        const brands = new Set();
        products.forEach(p => {
            if (p.additionalDetails?.publisher) brands.add(p.additionalDetails.publisher);
            else if (p.additionalDetails?.developer) brands.add(p.additionalDetails.developer);
        });
        return Array.from(brands);
    }, [products]);

    const filteredBrands = useMemo(() => {
        if (!brandSearchQuery) return allBrands;
        return allBrands.filter(b => b.toLowerCase().includes(brandSearchQuery.toLowerCase()));
    }, [allBrands, brandSearchQuery]);

    const highestPrice = useMemo(() => {
        let max = 0;
        products.forEach(p => {
            const pPrice = p.displayPrice || p.price || 0;
            if (pPrice > max) max = pPrice;
        });
        return max;
    }, [products]);

    const toggleArrayItem = (setState, item) => {
        setState(prev =>
            prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
        );
    };

    const filteredAndSortedProducts = useMemo(() => {
        return products.filter(product => {
            if (searchQuery && !product.productName.toLowerCase().includes(searchQuery.toLowerCase()) && !(product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()))) {
                return false;
            }
            if (selectedCategories.length > 0 && !selectedCategories.includes(product.productType)) return false;

            if (selectedBrands.length > 0) {
                const brand = product.additionalDetails?.publisher || product.additionalDetails?.developer;
                if (!brand || !selectedBrands.includes(brand)) return false;
            }

            const pPrice = product.displayPrice || product.price || 0;
            const minP = priceRange.min !== '' ? Number(priceRange.min) : 0;
            const maxP = priceRange.max !== '' ? Number(priceRange.max) : Infinity;
            if (pPrice < minP || pPrice > maxP) return false;

            if (minRating > 0 && (product.rating || 0) < minRating) return false;

            if (availability === 'In Stock') {
                if (product.stock !== 'Infinite' && (!product.stock || product.stock <= 0)) return false;
            } else if (availability === 'Out of Stock') {
                if (product.stock === 'Infinite' || product.stock > 0) return false;
            }

            if (activeTags.includes('New')) {
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                const pDate = new Date(product.createdOn || 0);
                if (pDate < thirtyDaysAgo) return false;
            }
            if (activeTags.includes('Best Seller')) {
                if ((product.sales || 0) < 5) return false;
            }
            if (activeTags.includes('Trending')) {
                if ((product.discountPercentage || product.discount || 0) < 10 && (product.sales || 0) < 2) return false;
            }

            return true;
        }).sort((a, b) => {
            const priceA = a.displayPrice || a.price || 0;
            const priceB = b.displayPrice || b.price || 0;

            switch (sortBy) {
                case 'newest':
                    return new Date(b.createdOn || 0) - new Date(a.createdOn || 0);
                case 'price-low':
                    return priceA - priceB;
                case 'price-high':
                    return priceB - priceA;
                case 'highest-rated':
                    return (b.rating || 0) - (a.rating || 0);
                case 'best-selling':
                default:
                    return (b.sales || 0) - (a.sales || 0);
            }
        });
    }, [products, searchQuery, selectedCategories, priceRange, minRating, availability, selectedBrands, activeTags, sortBy]);

    return (
        <div className="store-page">
            <Navbar />

            <div className="store-header">
                <h1 className="store-title">Arsenal</h1>
                <div className="search-container">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search for gear..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="store-container">
                {/* FILTER SIDEBAR */}
                <aside className="filter-sidebar">
                    <h2 className="sidebar-title">Requisition Filters</h2>

                    {/* Category */}
                    <div className="filter-section">
                        <h3 className="filter-title">Category</h3>
                        {allCategories.map(cat => (
                            <label key={cat} className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={selectedCategories.includes(cat)}
                                    onChange={() => toggleArrayItem(setSelectedCategories, cat)}
                                />
                                {cat}
                            </label>
                        ))}
                    </div>

                    {/* Price Range */}
                    <div className="filter-section">
                        <h3 className="filter-title">Price Range</h3>
                        <div className="price-slider-container" style={{ marginBottom: '12px' }}>
                            <input
                                type="range"
                                min="0"
                                max={highestPrice > 0 ? highestPrice : 1000}
                                value={priceRange.max || (highestPrice > 0 ? highestPrice : 1000)}
                                onChange={e => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                                className="custom-range-slider"
                                style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--accent-red)' }}
                            />
                        </div>
                        <div className="price-inputs">
                            <input
                                type="number"
                                className="price-input"
                                placeholder="Min"
                                value={priceRange.min}
                                onChange={e => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                            />
                            <span>-</span>
                            <input
                                type="number"
                                className="price-input"
                                placeholder={`Max (₹${highestPrice})`}
                                value={priceRange.max}
                                onChange={e => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                            />
                        </div>
                    </div>

                    {/* Rating */}
                    <div className="filter-section">
                        <h3 className="filter-title">Minimum Rating</h3>
                        {[4, 3, 2, 1].map(stars => (
                            <label key={stars} className="checkbox-label">
                                <input
                                    type="radio"
                                    name="rating"
                                    checked={minRating === stars}
                                    onChange={() => setMinRating(stars)}
                                />
                                {stars} Stars & Up
                            </label>
                        ))}
                        <label className="checkbox-label">
                            <input
                                type="radio"
                                name="rating"
                                checked={minRating === 0}
                                onChange={() => setMinRating(0)}
                            />
                            Any Rating
                        </label>
                    </div>

                    {/* Availability */}
                    <div className="filter-section">
                        <h3 className="filter-title">Availability</h3>
                        {['All', 'In Stock', 'Out of Stock'].map(status => (
                            <label key={status} className="checkbox-label">
                                <input
                                    type="radio"
                                    name="availability"
                                    checked={availability === status}
                                    onChange={() => setAvailability(status)}
                                />
                                {status}
                            </label>
                        ))}
                    </div>

                    {/* Brand */}
                    {allBrands.length > 0 && (
                        <div className="filter-section">
                            <h3 className="filter-title">Brand / Publisher</h3>
                            <input
                                type="text"
                                className="search-input brand-search"
                                placeholder="Search brands..."
                                value={brandSearchQuery}
                                onChange={e => setBrandSearchQuery(e.target.value)}
                                style={{ marginBottom: '12px', padding: '10px 14px', fontSize: '0.85rem' }}
                            />
                            <div className="brand-list" style={{ maxHeight: '180px', overflowY: 'auto', paddingRight: '8px' }}>
                                {filteredBrands.length > 0 ? filteredBrands.map(brand => (
                                    <label key={brand} className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={selectedBrands.includes(brand)}
                                            onChange={() => toggleArrayItem(setSelectedBrands, brand)}
                                        />
                                        {brand}
                                    </label>
                                )) : (
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No brands found</div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Tags */}
                    <div className="filter-section">
                        <h3 className="filter-title">Tags</h3>
                        <div className="tags-container">
                            {['New', 'Best Seller', 'Trending'].map(tag => (
                                <button
                                    key={tag}
                                    className={`filter-tag ${activeTags.includes(tag) ? 'active' : ''}`}
                                    onClick={() => toggleArrayItem(setActiveTags, tag)}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* MAIN CONTENT */}
                <main className="main-content">
                    <div className="store-controls">
                        <span className="results-count">
                            <span>{filteredAndSortedProducts.length}</span> Results Found
                        </span>
                        <div className="sort-container" style={{ position: 'relative' }}>
                            <label style={{ marginRight: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.05em' }}>SORT BY:</label>
                            <div className="custom-sort-dropdown" onClick={() => setIsSortOpen(!isSortOpen)}>
                                <span>
                                    {sortBy === 'best-selling' ? 'Best Selling' :
                                        sortBy === 'newest' ? 'Newest' :
                                            sortBy === 'price-low' ? 'Price: Low - High' :
                                                sortBy === 'price-high' ? 'Price: High - Low' :
                                                    sortBy === 'highest-rated' ? 'Highest Rated' : 'Best Selling'}
                                </span>
                                <span className={`dropdown-arrow ${isSortOpen ? 'open' : ''}`}>▼</span>
                            </div>

                            {isSortOpen && (
                                <div className="sort-options-menu">
                                    {[
                                        { value: 'best-selling', label: 'Best Selling' },
                                        { value: 'newest', label: 'Newest' },
                                        { value: 'price-low', label: 'Price: Low - High' },
                                        { value: 'price-high', label: 'Price: High - Low' },
                                        { value: 'highest-rated', label: 'Highest Rated' }
                                    ].map(opt => (
                                        <div
                                            key={opt.value}
                                            className={`sort-option ${sortBy === opt.value ? 'active' : ''}`}
                                            onClick={() => { setSortBy(opt.value); setIsSortOpen(false); }}
                                        >
                                            {opt.label}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {loading ? (
                        <div className="no-results" style={{ width: '100%' }}>Loading gear...</div>
                    ) : filteredAndSortedProducts.length > 0 ? (
                        <div style={{ paddingBottom: '50px' }}>
                            <ProductGrid
                                products={filteredAndSortedProducts}
                                noPaddingTop={true}
                            />
                        </div>
                    ) : (
                        <div className="no-results" style={{ width: '100%' }}>
                            <div className="no-results-inner">
                                <span>NO RESULTS</span>
                                <p>No equipment matches your filters.</p>
                                <button className="btn-primary" style={{ marginTop: '20px' }} onClick={() => {
                                    setSearchQuery('');
                                    setSelectedCategories([]);
                                    setPriceRange({ min: '', max: '' });
                                    setMinRating(0);
                                    setAvailability('All');
                                    setSelectedBrands([]);
                                    setActiveTags([]);
                                }}>
                                    Clear All Filters
                                </button>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default Store;
