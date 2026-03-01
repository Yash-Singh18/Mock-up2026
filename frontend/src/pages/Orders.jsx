import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Orders.css';

const Orders = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dateFilter, setDateFilter] = useState('all'); // all, week, 3months, year

    useEffect(() => {
        if (!user) {
            navigate('/');
            return;
        }

        const fetchOrders = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/orders/${user.armsoryID}`);
                let data = await res.json();

                // Auto-fix: patch digital-only orders stuck at 'processing' → 'delivered'
                const stuckDigital = data.filter(o =>
                    o.orderStatus === 'processing' &&
                    o.cartDetail &&
                    o.cartDetail.length > 0 &&
                    o.cartDetail.every(i => i.deliveryType === 'digital')
                );

                if (stuckDigital.length > 0) {
                    await Promise.all(stuckDigital.map(o =>
                        fetch(`http://localhost:5000/api/orders/${o.orderID}/status`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: 'delivered' })
                        })
                    ));
                    // Patch the local data too so we don't need a second fetch
                    data = data.map(o =>
                        stuckDigital.find(s => s.orderID === o.orderID)
                            ? { ...o, orderStatus: 'delivered' }
                            : o
                    );
                }

                // Sort by newest first
                data.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

                setOrders(data);
                setFilteredOrders(data);
            } catch (err) {
                setError('Failed to fetch deployment records.');
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [user, navigate]);

    useEffect(() => {
        if (dateFilter === 'all') {
            setFilteredOrders(orders);
            return;
        }

        const now = new Date();
        let cutoffDate = new Date();

        if (dateFilter === 'week') cutoffDate.setDate(now.getDate() - 7);
        if (dateFilter === '3months') cutoffDate.setMonth(now.getMonth() - 3);
        if (dateFilter === 'year') cutoffDate.setFullYear(now.getFullYear() - 1);

        const filtered = orders.filter(o => new Date(o.orderDate) >= cutoffDate);
        setFilteredOrders(filtered);
    }, [dateFilter, orders]);

    const handleCancelOrder = async (orderID) => {
        if (!window.confirm("Are you sure you want to cancel this deployment? Credits will be refunded immediately.")) return;

        try {
            const res = await fetch(`http://localhost:5000/api/orders/${orderID}/cancel`, {
                method: 'PUT'
            });
            const data = await res.json();

            if (res.ok) {
                // Update local order status
                setOrders(prev => prev.map(o => o.orderID === orderID ? { ...o, orderStatus: 'cancelled' } : o));
                alert(`Success: ${data.message}`);
            } else {
                alert(`Error: ${data.message}`);
            }
        } catch (err) {
            alert('Failed to contact server.');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'processing': return '#f39c12';
            case 'shipped': return '#3498db';
            case 'out for delivery': return '#9b59b6';
            case 'delivered': return 'var(--neon-cyan)';
            case 'cancelled': return 'var(--valorant-red)';
            default: return '#ccc';
        }
    };

    if (loading) return <div className="page-loader">Decrypting Records...</div>;

    return (
        <div className="orders-page">
            <Navbar />

            <div className="orders-container">
                <div className="orders-header">
                    <h1 className="glitch" data-text="DEPLOYMENT HISTORY">DEPLOYMENT HISTORY</h1>
                    <div className="filter-controls">
                        <label>View: </label>
                        <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
                            <option value="all">All Time</option>
                            <option value="week">Past 7 Days</option>
                            <option value="3months">Past 3 Months</option>
                            <option value="year">Past Year</option>
                        </select>
                    </div>
                </div>

                {error && <div className="error-box">{error}</div>}

                <div className="orders-list">
                    {filteredOrders.length === 0 ? (
                        <div className="empty-orders">No records found for this timeframe.</div>
                    ) : (
                        filteredOrders.map(order => (
                            <div key={order.orderID} className="order-card">
                                <div className="order-card-header">
                                    <div className="order-id">
                                        Tracker: <span>{order.orderID}</span>
                                    </div>
                                    <div
                                        className="order-status-badge"
                                        style={{ backgroundColor: `${getStatusColor(order.orderStatus)}22`, color: getStatusColor(order.orderStatus), border: `1px solid ${getStatusColor(order.orderStatus)}` }}
                                    >
                                        {order.orderStatus.toUpperCase()}
                                    </div>
                                </div>

                                <div className="order-card-body">
                                    <div className="order-meta">
                                        <p><strong>Placed On:</strong> {new Date(order.orderDate).toLocaleDateString()}</p>
                                        <p><strong>Delivery Address:</strong> {order.deliveryAddress}</p>
                                        {order.deliverySlot !== 'Instant Digital Delivery' && (
                                            <p><strong>Est. Delivery:</strong> {new Date(order.deliveryDate).toLocaleDateString()} ({order.deliverySlot})</p>
                                        )}
                                        <p className="order-total"><strong>Total:</strong> ₹{order.totalAmount} (Credits)</p>
                                    </div>

                                    <div className="order-items-scroll">
                                        {order.cartDetail && order.cartDetail.map((item, idx) => (
                                            <div key={idx} className="order-mini-item">
                                                <img src={item.images?.[0] || 'https://via.placeholder.com/50'} alt={item.productName} />
                                                <div className="mini-item-info">
                                                    <p className="m-title">{item.productName}</p>
                                                    <p className="m-qty">Qty: {item.quantity}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="order-card-footer">
                                    {/* Hide cancel for digital-only orders (they're instantly delivered) */}
                                    {(order.orderStatus === 'processing' || order.orderStatus === 'shipped') &&
                                        order.cartDetail &&
                                        !order.cartDetail.every(i => i.deliveryType === 'digital') && (
                                            <button className="cancel-order-btn" onClick={() => handleCancelOrder(order.orderID)}>
                                                ABORT DEPLOYMENT (CANCEL)
                                            </button>
                                        )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Orders;
