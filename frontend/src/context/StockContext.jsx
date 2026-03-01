import React, { createContext, useState, useEffect, useCallback } from 'react';

export const StockContext = createContext();

export const StockProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [isStockLoading, setIsStockLoading] = useState(true);

    const refreshStock = useCallback(async () => {
        try {
            const res = await fetch('http://localhost:5000/api/products');
            const data = await res.json();
            setProducts(data);
        } catch (err) {
            console.error('Error fetching products for stock:', err);
        } finally {
            setIsStockLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshStock();
    }, [refreshStock]);

    // Helper: get stock for a specific product ID
    const getStock = useCallback((productId) => {
        const isHardcopy = productId && productId.endsWith('-hardcopy');
        const baseId = isHardcopy ? productId.replace('-hardcopy', '') : productId;
        const product = products.find(p => p.id === baseId);
        if (!product) return null;

        if (isHardcopy) {
            return product.additionalDetails?.hardcopyDetails?.stock ?? null;
        }
        return product.stock;
    }, [products]);

    return (
        <StockContext.Provider value={{ products, isStockLoading, refreshStock, getStock }}>
            {children}
        </StockContext.Provider>
    );
};
