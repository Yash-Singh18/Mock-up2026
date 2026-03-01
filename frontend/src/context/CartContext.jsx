import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [isCartLoading, setIsCartLoading] = useState(true);

    const fetchCart = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/cart');
            const data = await res.json();
            setCartItems(data);
        } catch (err) {
            console.error('Error fetching cart:', err);
        } finally {
            setIsCartLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const addToCart = async (product, quantity = 1) => {
        try {
            // Determine delivery type based on product deliveryIn field
            const deliveryType = product.deliveryIn && product.deliveryIn.toLowerCase() === "instant" ? "digital" : "physical";
            const status = deliveryType === "digital" ? "delivered" : "pending";
            const res = await fetch('http://localhost:5000/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...product, quantity, deliveryType, status })
            });
            if (res.ok) {
                await fetchCart();
                return true;
            }
        } catch (err) {
            console.error('Error adding to cart:', err);
        }
        return false;
    };

    const updateQuantity = async (id, quantity) => {
        try {
            if (quantity === 0) {
                const res = await fetch(`http://localhost:5000/api/cart/${id}`, {
                    method: 'DELETE'
                });
                if (res.ok) await fetchCart();
            } else {
                const res = await fetch(`http://localhost:5000/api/cart/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ quantity })
                });
                if (res.ok) await fetchCart();
            }
        } catch (err) {
            console.error('Error updating cart:', err);
        }
    };

    const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <CartContext.Provider value={{ cartItems, isCartLoading, fetchCart, addToCart, updateQuantity, cartCount }}>
            {children}
        </CartContext.Provider>
    );
};
