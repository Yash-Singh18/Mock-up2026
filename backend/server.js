const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, 'database', 'products.json');
const subsDbPath = path.join(__dirname, 'database', 'subscriptions.json');

// Get all products
app.get('/api/products', (req, res) => {
    try {
        const data = fs.readFileSync(dbPath, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        console.error('Error reading database:', error);
        res.status(500).json({ message: 'Error reading database' });
    }
});

// Add a new product
app.post('/api/products', (req, res) => {
    try {
        const data = fs.readFileSync(dbPath, 'utf8');
        const products = JSON.parse(data);

        const newProduct = req.body;

        if (!newProduct.id || newProduct.id.trim() === '') {
            return res.status(400).json({ message: 'Product ID is required' });
        }

        if (products.find(p => p.id === newProduct.id)) {
            return res.status(400).json({ message: 'Product with this ID already exists' });
        }

        products.unshift(newProduct);
        fs.writeFileSync(dbPath, JSON.stringify(products, null, 4));

        // Auto-create community for Game products
        if (newProduct.productType === 'Game') {
            try {
                const commDbPath = path.join(__dirname, 'database', 'communities.json');
                if (!fs.existsSync(commDbPath)) fs.writeFileSync(commDbPath, '[]');
                const communities = JSON.parse(fs.readFileSync(commDbPath, 'utf8') || '[]');
                const newCommunity = {
                    communityId: `COM-${Date.now()}`,
                    productId: newProduct.id,
                    productName: newProduct.productName,
                    members: [],
                    chats: [],
                    mods: []
                };
                communities.push(newCommunity);
                fs.writeFileSync(commDbPath, JSON.stringify(communities, null, 4));
            } catch (err) {
                console.error('Error auto-creating community:', err);
            }
        }

        res.status(201).json({ message: 'Product added successfully', product: newProduct });
    } catch (error) {
        console.error('Error writing to database:', error);
        res.status(500).json({ message: 'Error writing to database' });
    }
});

// Delete a product
app.delete('/api/products/:id', (req, res) => {
    try {
        const data = fs.readFileSync(dbPath, 'utf8');
        let products = JSON.parse(data);

        const productId = req.params.id;
        const initialLength = products.length;

        products = products.filter(p => p.id !== productId);

        if (products.length === initialLength) {
            return res.status(404).json({ message: 'Product not found' });
        }

        fs.writeFileSync(dbPath, JSON.stringify(products, null, 4));
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting from database:', error);
        res.status(500).json({ message: 'Error deleting from database' });
    }
});

// Get a specific product by ID
app.get('/api/products/:id', (req, res) => {
    try {
        const data = fs.readFileSync(dbPath, 'utf8');
        const products = JSON.parse(data);
        const product = products.find(p => p.id === req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        console.error('Error reading database:', error);
        res.status(500).json({ message: 'Error reading database' });
    }
});

// SUBCRIPTIONS ENDPOINTS
// Get all subscriptions
app.get('/api/subscriptions', (req, res) => {
    try {
        if (!fs.existsSync(subsDbPath)) {
            fs.writeFileSync(subsDbPath, '[]');
        }
        const data = fs.readFileSync(subsDbPath, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        console.error('Error reading subscriptions database:', error);
        res.status(500).json({ message: 'Error reading subscriptions database' });
    }
});

// Add a new subscription
app.post('/api/subscriptions', (req, res) => {
    try {
        if (!fs.existsSync(subsDbPath)) {
            fs.writeFileSync(subsDbPath, '[]');
        }
        const data = fs.readFileSync(subsDbPath, 'utf8');
        const subscriptions = JSON.parse(data);

        const newSubscription = req.body;

        if (!newSubscription.id || newSubscription.id.trim() === '') {
            return res.status(400).json({ message: 'Subscription ID is required' });
        }

        if (subscriptions.find(s => s.id === newSubscription.id)) {
            return res.status(400).json({ message: 'Subscription with this ID already exists' });
        }

        subscriptions.unshift(newSubscription);
        fs.writeFileSync(subsDbPath, JSON.stringify(subscriptions, null, 4));

        res.status(201).json({ message: 'Subscription added successfully', subscription: newSubscription });
    } catch (error) {
        console.error('Error writing to subscriptions database:', error);
        res.status(500).json({ message: 'Error writing to subscriptions database' });
    }
});

// Delete a subscription
app.delete('/api/subscriptions/:id', (req, res) => {
    try {
        if (!fs.existsSync(subsDbPath)) {
            fs.writeFileSync(subsDbPath, '[]');
        }
        const data = fs.readFileSync(subsDbPath, 'utf8');
        let subscriptions = JSON.parse(data);

        const subId = req.params.id;
        const initialLength = subscriptions.length;

        subscriptions = subscriptions.filter(s => s.id !== subId);

        if (subscriptions.length === initialLength) {
            return res.status(404).json({ message: 'Subscription not found' });
        }

        fs.writeFileSync(subsDbPath, JSON.stringify(subscriptions, null, 4));
        res.status(200).json({ message: 'Subscription deleted successfully' });
    } catch (error) {
        console.error('Error deleting from subscriptions database:', error);
        res.status(500).json({ message: 'Error deleting from database' });
    }
});

const cartsDbPath = path.join(__dirname, 'database', 'carts.json');

// Get cart
app.get('/api/cart', (req, res) => {
    try {
        if (!fs.existsSync(cartsDbPath)) {
            fs.writeFileSync(cartsDbPath, '[]');
        }
        const data = fs.readFileSync(cartsDbPath, 'utf8');
        res.json(JSON.parse(data || '[]'));
    } catch (error) {
        console.error('Error reading cart database:', error);
        res.status(500).json({ message: 'Error reading cart database' });
    }
});

// Add to cart
app.post('/api/cart', (req, res) => {
    try {
        if (!fs.existsSync(cartsDbPath)) {
            fs.writeFileSync(cartsDbPath, '[]');
        }
        const data = fs.readFileSync(cartsDbPath, 'utf8');
        let cart = JSON.parse(data || '[]');

        const itemStr = req.body;
        // Verify we have required fields
        if (!itemStr.id) {
            return res.status(400).json({ message: 'Product ID is required' });
        }

        const existingItemIndex = cart.findIndex(item => item.id === itemStr.id);

        if (existingItemIndex > -1) {
            // update quantity if exists
            cart[existingItemIndex].quantity += (itemStr.quantity || 1);
        } else {
            // add new with quantity
            cart.push({ ...itemStr, quantity: itemStr.quantity || 1 });
        }

        fs.writeFileSync(cartsDbPath, JSON.stringify(cart, null, 4));
        res.status(200).json({ message: 'Added to cart successfully', cart });
    } catch (error) {
        console.error('Error writing to cart database:', error);
        res.status(500).json({ message: 'Error writing to cart database' });
    }
});

// Update cart item quantity
app.put('/api/cart/:id', (req, res) => {
    try {
        if (!fs.existsSync(cartsDbPath)) {
            fs.writeFileSync(cartsDbPath, '[]');
        }
        const data = fs.readFileSync(cartsDbPath, 'utf8');
        let cart = JSON.parse(data || '[]');
        const { quantity } = req.body;

        if (quantity === undefined || quantity < 0) {
            return res.status(400).json({ message: 'Valid quantity is required' });
        }

        const itemIndex = cart.findIndex(item => item.id === req.params.id);
        if (itemIndex === -1) {
            return res.status(404).json({ message: 'Item not found in cart' });
        }

        if (quantity === 0) {
            // Remove item
            cart.splice(itemIndex, 1);
        } else {
            // Update quantity
            cart[itemIndex].quantity = quantity;
        }

        fs.writeFileSync(cartsDbPath, JSON.stringify(cart, null, 4));
        res.status(200).json({ message: 'Cart updated', cart });
    } catch (error) {
        console.error('Error updating cart database:', error);
        res.status(500).json({ message: 'Error updating cart database' });
    }
});

// Clear entire cart
app.delete('/api/cart/clear', (req, res) => {
    try {
        if (!fs.existsSync(cartsDbPath)) {
            fs.writeFileSync(cartsDbPath, '[]');
        }
        fs.writeFileSync(cartsDbPath, '[]');
        res.status(200).json({ message: 'Cart cleared' });
    } catch (error) {
        console.error('Error clearing cart:', error);
        res.status(500).json({ message: 'Error clearing cart' });
    }
});

// Delete cart item entirely
app.delete('/api/cart/:id', (req, res) => {
    try {
        if (!fs.existsSync(cartsDbPath)) {
            fs.writeFileSync(cartsDbPath, '[]');
        }
        const data = fs.readFileSync(cartsDbPath, 'utf8');
        let cart = JSON.parse(data || '[]');

        const initialLength = cart.length;
        cart = cart.filter(item => item.id !== req.params.id);

        if (cart.length === initialLength) {
            return res.status(404).json({ message: 'Item not found in cart' });
        }

        fs.writeFileSync(cartsDbPath, JSON.stringify(cart, null, 4));
        res.status(200).json({ message: 'Item removed from cart', cart });
    } catch (error) {
        console.error('Error deleting from cart database:', error);
        res.status(500).json({ message: 'Error deleting from cart database' });
    }
});

const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const communityRoutes = require('./routes/communityRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/notifications', notificationRoutes);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

