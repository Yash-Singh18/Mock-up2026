const fs = require('fs');
const path = require('path');

const ordersPath = path.join(__dirname, '../database/orders.json');
const usersPath = path.join(__dirname, '../database/users.json');
const cartsPath = path.join(__dirname, '../database/carts.json');
const productsPath = path.join(__dirname, '../database/products.json');

const readJSON = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data || '[]');
    } catch { return []; }
};

const writeJSON = (filePath, data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 4));

const placeOrder = (req, res) => {
    const { armsoryID, deliveryAddress, deliveryDate, deliverySlot, items } = req.body;

    if (!armsoryID) {
        return res.status(400).json({ message: "armsoryID is required to place an order." });
    }

    const users = readJSON(usersPath);
    const userIndex = users.findIndex(u => u.armsoryID === armsoryID);

    if (userIndex === -1) {
        return res.status(404).json({ message: "User not found." });
    }

    const user = users[userIndex];

    // Use items sent in request body (from split digital/physical checkout)
    // Fall back to global cart if no items provided (legacy support)
    let orderItems = items && items.length > 0 ? items : readJSON(cartsPath);

    if (!orderItems || orderItems.length === 0) {
        return res.status(400).json({ message: "Cart is empty." });
    }

    const totalAmount = orderItems.reduce((total, item) => total + (item.displayPrice * item.quantity), 0);

    if (user["credits points"] < totalAmount) {
        return res.status(400).json({ message: "Insufficient credits." });
    }

    // ── Stock Validation & Deduction ──
    const products = readJSON(productsPath);
    for (const item of orderItems) {
        // Determine base product ID (strip "-hardcopy" suffix if present)
        const isHardcopy = item.id && item.id.endsWith('-hardcopy');
        const baseProductId = isHardcopy ? item.id.replace('-hardcopy', '') : item.id;
        const product = products.find(p => p.id === baseProductId);

        if (!product) continue; // product not found, skip validation

        if (isHardcopy) {
            // Physical copy — check hardcopyDetails.stock
            const hd = product.additionalDetails?.hardcopyDetails;
            if (hd && typeof hd.stock === 'number') {
                if (hd.stock < item.quantity) {
                    return res.status(400).json({ message: `Insufficient stock for ${item.productName}. Only ${hd.stock} available.` });
                }
            }
        } else {
            // Digital or regular product — check product.stock
            if (product.stock !== 'Infinite' && typeof product.stock === 'number') {
                if (product.stock < item.quantity) {
                    return res.status(400).json({ message: `Insufficient stock for ${item.productName}. Only ${product.stock} available.` });
                }
            }
        }
    }

    // Actually deduct stock & increment sales
    for (const item of orderItems) {
        const isHardcopy = item.id && item.id.endsWith('-hardcopy');
        const baseProductId = isHardcopy ? item.id.replace('-hardcopy', '') : item.id;
        const productIndex = products.findIndex(p => p.id === baseProductId);

        if (productIndex === -1) continue;

        if (isHardcopy) {
            const hd = products[productIndex].additionalDetails?.hardcopyDetails;
            if (hd && typeof hd.stock === 'number') {
                hd.stock -= item.quantity;
            }
        } else {
            if (products[productIndex].stock !== 'Infinite' && typeof products[productIndex].stock === 'number') {
                products[productIndex].stock -= item.quantity;
            }
        }

        // Increment sales count
        products[productIndex].sales = (products[productIndex].sales || 0) + item.quantity;
    }
    writeJSON(productsPath, products);

    // Deduct credits
    users[userIndex]["credits points"] -= totalAmount;
    writeJSON(usersPath, users);

    // Determine if this is a purely digital order
    const isAllDigital = orderItems.every(item => item.deliveryType === 'digital');

    // Create Order
    const orders = readJSON(ordersPath);
    const generatedDeliveryDate = new Date();
    generatedDeliveryDate.setDate(generatedDeliveryDate.getDate() + 3);

    const newOrder = {
        orderID: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        armsoryID,
        orderDate: new Date().toISOString(),
        orderStatus: isAllDigital ? "delivered" : "processing",
        cartDetail: [...orderItems],
        paymentMode: "credits",
        totalAmount,
        deliveryDate: isAllDigital ? new Date().toISOString() : (deliveryDate || generatedDeliveryDate.toISOString()),
        deliverySlot: isAllDigital ? 'Instant Digital Delivery' : (deliverySlot || 'Not Specified'),
        deliveryAddress: isAllDigital ? 'Account Library' : (deliveryAddress || 'Store Pickup')
    };

    orders.push(newOrder);
    writeJSON(ordersPath, orders);

    // Clear global cart after successful order (clear only if we used global cart, or always clear on checkout)
    if (!items || items.length === 0) {
        writeJSON(cartsPath, []);
    }

    // Update Session JSON (only if this user is the active session)
    const sessionPath = path.join(__dirname, '../database/session.json');
    try {
        const session = JSON.parse(fs.readFileSync(sessionPath, 'utf8') || '{}');
        if (session.armsoryID === armsoryID) {
            writeJSON(sessionPath, users[userIndex]);
        }
    } catch { /* session update failed — non-critical */ }

    return res.status(201).json({ message: "Order placed successfully!", order: newOrder, newCredits: users[userIndex]["credits points"] });
};

const getUserOrders = (req, res) => {
    const { armsoryID } = req.params;
    const orders = readJSON(ordersPath);

    const userOrders = orders.filter(o => o.armsoryID === armsoryID);
    return res.status(200).json(userOrders);
};

const getAllOrders = (req, res) => {
    const orders = readJSON(ordersPath);
    return res.status(200).json(orders);
};

const cancelOrder = (req, res) => {
    const { orderID } = req.params;
    const orders = readJSON(ordersPath);

    const orderIndex = orders.findIndex(o => o.orderID === orderID);
    if (orderIndex === -1) {
        return res.status(404).json({ message: "Order not found." });
    }

    const order = orders[orderIndex];
    if (order.orderStatus === 'cancelled' || order.orderStatus === 'delivered') {
        return res.status(400).json({ message: `Order cannot be cancelled. It is already ${order.orderStatus}.` });
    }

    // ── Restore Stock ──
    const products = readJSON(productsPath);
    if (order.cartDetail && order.cartDetail.length > 0) {
        for (const item of order.cartDetail) {
            const isHardcopy = item.id && item.id.endsWith('-hardcopy');
            const baseProductId = isHardcopy ? item.id.replace('-hardcopy', '') : item.id;
            const productIndex = products.findIndex(p => p.id === baseProductId);

            if (productIndex === -1) continue;

            if (isHardcopy) {
                const hd = products[productIndex].additionalDetails?.hardcopyDetails;
                if (hd && typeof hd.stock === 'number') {
                    hd.stock += item.quantity;
                }
            } else {
                if (products[productIndex].stock !== 'Infinite' && typeof products[productIndex].stock === 'number') {
                    products[productIndex].stock += item.quantity;
                }
            }

            // Decrement sales count
            products[productIndex].sales = Math.max(0, (products[productIndex].sales || 0) - item.quantity);
        }
        writeJSON(productsPath, products);
    }

    // Refund credits
    const users = readJSON(usersPath);
    const userIndex = users.findIndex(u => u.armsoryID === order.armsoryID);

    if (userIndex !== -1) {
        users[userIndex]["credits points"] += order.totalAmount;
        writeJSON(usersPath, users);

        const sessionPath = path.join(__dirname, '../database/session.json');
        try {
            const session = JSON.parse(fs.readFileSync(sessionPath, 'utf8') || '{}');
            if (session && session.armsoryID === users[userIndex].armsoryID) {
                writeJSON(sessionPath, users[userIndex]);
            }
        } catch { }
    }

    orders[orderIndex].orderStatus = 'cancelled';
    writeJSON(ordersPath, orders);

    return res.status(200).json({ message: "Order cancelled and credits refunded successfully.", order: orders[orderIndex] });
};

const updateOrderStatus = (req, res) => {
    const { orderID } = req.params;
    const { status } = req.body;

    const allowedStatuses = ['processing', 'shipped', 'out for delivery', 'delivered', 'cancelled'];
    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status provided." });
    }

    const orders = readJSON(ordersPath);
    const orderIndex = orders.findIndex(o => o.orderID === orderID);

    if (orderIndex === -1) {
        return res.status(404).json({ message: "Order not found." });
    }

    orders[orderIndex].orderStatus = status;
    writeJSON(ordersPath, orders);

    return res.status(200).json({ message: "Order status updated successfully.", order: orders[orderIndex] });
};

module.exports = {
    placeOrder,
    getUserOrders,
    getAllOrders,
    cancelOrder,
    updateOrderStatus
};
