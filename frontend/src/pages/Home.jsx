import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import BrandHistory from '../components/BrandHistory';
import ProductGrid from '../components/ProductGrid';
import productsData from '../../../backend/database/products.json';

const Home = () => {
    // 1. Featured Section: Top 10 products by sales
    const featuredProducts = [...productsData]
        .sort((a, b) => (b.sales || 0) - (a.sales || 0))
        .slice(0, 10);

    // 2. Newly Added Section: 5 games sorted by createdOn
    const newProducts = productsData
        .filter(p => p.productType === 'Game')
        .sort((a, b) => new Date(b.createdOn || 0) - new Date(a.createdOn || 0))
        .slice(0, 5);

    // 3. Discount Section: Products with discount > 20%
    const discountedProducts = productsData
        .filter(p => (p.discountPercentage || p.discount || 0) > 20)
        .sort((a, b) => (b.discountPercentage || b.discount || 0) - (a.discountPercentage || a.discount || 0))
        .slice(0, 5);

    // 4. Consoles & Controllers
    const consoleControllers = productsData
        .filter(p => p.productType === 'Console' || p.productType === 'Controller')
        .slice(0, 10);

    return (
        <div>
            <Navbar />
            <Hero />
            <BrandHistory />

            <ProductGrid
                title="FEATURED GEAR"
                subtitle="The top choices for peak performance."
                products={featuredProducts}
            />

            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1px 0' }}>
                <ProductGrid
                    title="NEWLY ADDED GAMES"
                    subtitle="Fresh drops. Equip them before they're gone."
                    products={newProducts}
                    tag="NEW"
                />
            </div>

            <ProductGrid
                title="SPECIAL OPERATIONS"
                subtitle="High tier gear. Discount > 20%."
                products={discountedProducts}
            />

            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1px 0' }}>
                <ProductGrid
                    title="CONSOLES & CONTROLLERS"
                    subtitle="Elevate your setup with premium hardware."
                    products={consoleControllers}
                />
            </div>
        </div>
    );
};

export default Home;
