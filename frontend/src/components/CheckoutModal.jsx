import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { StockContext } from '../context/StockContext';
import './CheckoutModal.css';

// Simple Indian Festival mapping for the next couple of months relative to Feb 2026.
const fetchFestival = (dateStr) => {
    const festivals = {
        "2026-03-03": "Holi",
        "2026-03-14": "Gudi Padwa",
        "2026-03-19": "Ram Navami",
        "2026-04-03": "Mahavir Jayanti",
        "2026-04-14": "Vaisakhi/Bihu",
        "2026-08-15": "Independence Day",
        "2026-10-09": "Diwali"
    };
    return festivals[dateStr] || null;
};

const getFutureDate = (daysAhead) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d;
};

const formatDateForDisplay = (dateObj) => {
    return dateObj.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
};

const formatDateForDB = (dateObj) => {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const CheckoutModal = ({ onClose, onSuccess, cartItems }) => {
    const { user, fetchSession } = useContext(AuthContext);
    const { refreshStock } = useContext(StockContext);

    // Detect if the entire cart is digital
    const isAllDigital = cartItems.length > 0 && cartItems.every(i => i.deliveryType === 'digital');

    const [step, setStep] = useState(1);

    // Address State
    const [selectedAddress, setSelectedAddress] = useState('');
    const [newAddressRaw, setNewAddressRaw] = useState('');
    const [isAddingAddress, setIsAddingAddress] = useState(false);
    const [isSavingAddress, setIsSavingAddress] = useState(false);

    // Date/Time State
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedSlot, setSelectedSlot] = useState('');

    const [error, setError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    // Calculate Dates
    const day2 = getFutureDate(2);
    const day3 = getFutureDate(3);

    const day2Str = formatDateForDB(day2);
    const day3Str = formatDateForDB(day3);

    const day2Fest = fetchFestival(day2Str);
    const day3Fest = fetchFestival(day3Str);

    const handleSaveNewAddress = async () => {
        if (!newAddressRaw.trim()) return;
        setIsSavingAddress(true);
        setError('');

        try {
            const res = await fetch('http://localhost:5000/api/users/addresses', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ armsoryID: user.armsoryID, address: newAddressRaw })
            });
            const data = await res.json();

            if (res.ok) {
                await fetchSession(); // refresh context user
                setSelectedAddress(newAddressRaw);
                setNewAddressRaw('');
                setIsAddingAddress(false);
            } else {
                setError(data.message || "Failed to save address");
            }
        } catch (err) {
            setError("Server error.");
        }
        setIsSavingAddress(false);
    };

    const handleNextStep = () => {
        if (!selectedAddress) {
            setError('Please select or add a delivery address.');
            return;
        }
        setError('');
        setStep(2);
    };

    // For digital-only carts: instant confirm
    const handleDigitalConfirm = async () => {
        if (!cartItems || cartItems.length === 0) {
            setError('Cart is empty.');
            return;
        }
        setIsProcessing(true);
        setError('');
        try {
            const res = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    armsoryID: user.armsoryID,
                    items: cartItems
                })
            });
            const data = await res.json();
            if (res.ok) {
                // Clear the global cart
                await fetch('http://localhost:5000/api/cart/clear', { method: 'DELETE' }).catch(() => { });
                await fetchSession();
                refreshStock(); // Update stock across all pages
                onSuccess(data.order.orderID);
            } else {
                setError(data.message || 'Error processing order.');
            }
        } catch (err) {
            setError('System error establishing satellite uplink with server.');
        }
        setIsProcessing(false);
    };

    const handlePlaceOrder = async () => {
        if (!selectedDate || !selectedSlot) {
            setError('Please select a valid delivery date and time slot.');
            return;
        }
        if (!cartItems || cartItems.length === 0) {
            setError('Cart is empty.');
            return;
        }
        setIsProcessing(true);
        setError('');
        try {
            // Split items by deliveryType
            const digitalItems = cartItems.filter(i => i.deliveryType === 'digital');
            const physicalItems = cartItems.filter(i => i.deliveryType !== 'digital');
            const ordersPayload = [];
            if (digitalItems.length) {
                ordersPayload.push({
                    armsoryID: user.armsoryID,
                    items: digitalItems
                    // digital orders get address/date/slot set by backend automatically
                });
            }
            if (physicalItems.length) {
                ordersPayload.push({
                    armsoryID: user.armsoryID,
                    deliveryAddress: selectedAddress,
                    deliveryDate: selectedDate,
                    deliverySlot: selectedSlot,
                    items: physicalItems
                });
            }
            // Send each order
            const promises = ordersPayload.map(order =>
                fetch('http://localhost:5000/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(order)
                })
            );
            const responses = await Promise.all(promises);
            const results = await Promise.all(responses.map(r => r.json()));
            const allOk = responses.every(r => r.ok);
            if (allOk) {
                // Clear global cart via API
                await fetch('http://localhost:5000/api/cart/clear', { method: 'DELETE' }).catch(() => { });
                await fetchSession();
                refreshStock(); // Update stock across all pages
                onSuccess(results[0].order.orderID);
            } else {
                const firstError = results.find((res, idx) => !responses[idx].ok);
                setError(firstError?.message || 'Error processing one of the orders.');
            }
        } catch (err) {
            setError('System error establishing satellite uplink with server.');
        }
        setIsProcessing(false);
    };

    return (
        <div className="checkout-modal-overlay">
            <div className="checkout-modal-content">
                <button className="close-checkout" onClick={onClose}>&times;</button>
                <h2 className="glitch" data-text="DEPLOYMENT LOGISTICS">DEPLOYMENT LOGISTICS</h2>

                {error && <div className="checkout-error">{error}</div>}

                {/* All-digital fast checkout */}
                {isAllDigital && (
                    <div className="checkout-step">
                        <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>⚡</div>
                            <h3 style={{ color: 'var(--neon-cyan)', marginBottom: '0.5rem' }}>INSTANT DIGITAL DELIVERY</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                                All items in your cart are digital — they'll be delivered instantly to your
                                <strong> Account Library</strong>.
                                No shipping address needed.
                            </p>
                            <div style={{ background: 'var(--card-bg)', borderRadius: '8px', padding: '1rem', marginBottom: '1.5rem', border: '1px solid var(--border-color)' }}>
                                {cartItems.map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: idx < cartItems.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                        <span>{item.productName}</span>
                                        <span style={{ color: 'var(--neon-cyan)' }}>₹{item.displayPrice} × {item.quantity}</span>
                                    </div>
                                ))}
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0 0', fontWeight: 'bold' }}>
                                    <span>Total</span>
                                    <span style={{ color: 'var(--primary-accent)' }}>₹{cartItems.reduce((t, i) => t + i.displayPrice * i.quantity, 0).toFixed(2)}</span>
                                </div>
                            </div>
                            <button
                                className="confirm-order-btn"
                                onClick={handleDigitalConfirm}
                                disabled={isProcessing}
                                style={{ width: '100%' }}
                            >
                                {isProcessing ? 'AUTHORIZING...' : '⚡ CONFIRM & DEPLOY INSTANTLY'}
                            </button>
                        </div>
                    </div>
                )}

                {!isAllDigital && step === 1 && (
                    <div className="checkout-step">
                        <h3>1. SECURE DEPLOYMENT ADDRESS</h3>

                        <div className="address-list">
                            {user['user addresses'] && user['user addresses'].map((addr, idx) => (
                                <div
                                    key={idx}
                                    className={`address-card ${selectedAddress === addr ? 'selected' : ''}`}
                                    onClick={() => setSelectedAddress(addr)}
                                >
                                    <p>{addr}</p>
                                </div>
                            ))}
                        </div>

                        {isAddingAddress ? (
                            <div className="add-address-form">
                                <textarea
                                    placeholder="Enter encrypted coordinates or standard earth address..."
                                    value={newAddressRaw}
                                    onChange={(e) => setNewAddressRaw(e.target.value)}
                                    rows={3}
                                />
                                <div className="addr-actions">
                                    <button className="save-addr-btn" onClick={handleSaveNewAddress} disabled={isSavingAddress}>
                                        {isSavingAddress ? 'SAVING...' : 'SAVE TO PROFILE'}
                                    </button>
                                    <button className="cancel-addr-btn" onClick={() => setIsAddingAddress(false)}>CANCEL</button>
                                </div>
                            </div>
                        ) : (
                            <button className="new-addr-btn" onClick={() => setIsAddingAddress(true)}>
                                + ADD NEW COORDINATES
                            </button>
                        )}

                        <div className="checkout-nav">
                            <button className="next-step-btn" onClick={handleNextStep}>NEXT STEP ➔</button>
                        </div>
                    </div>
                )}

                {!isAllDigital && step === 2 && (
                    <div className="checkout-step">
                        <h3>2. DEPLOYMENT SCHEDULE</h3>

                        <div className="schedule-box">
                            <h4>SELECT DELIVERY DATE</h4>
                            <div className="date-options">
                                <div
                                    className={`date-card ${selectedDate === day2Str ? 'selected' : ''}`}
                                    onClick={() => setSelectedDate(day2Str)}
                                >
                                    <div className="date-main">{formatDateForDisplay(day2)}</div>
                                    <div className="date-sub">Fast Delivery</div>
                                    {day2Fest && <div className="festival-tag">🎉 {day2Fest} Expected Delay </div>}
                                </div>

                                <div
                                    className={`date-card ${selectedDate === day3Str ? 'selected' : ''}`}
                                    onClick={() => setSelectedDate(day3Str)}
                                >
                                    <div className="date-main">{formatDateForDisplay(day3)}</div>
                                    <div className="date-sub">Standard Delivery</div>
                                    {day3Fest && <div className="festival-tag">🎉 {day3Fest}</div>}
                                </div>
                            </div>

                            <h4 style={{ marginTop: '20px' }}>SELECT TIME SLOT</h4>
                            <div className="slot-options">
                                <button
                                    className={`slot-btn ${selectedSlot === 'Morning (8AM - 1PM)' ? 'selected' : ''}`}
                                    onClick={() => setSelectedSlot('Morning (8AM - 1PM)')}>
                                    Morning (8AM - 1PM)
                                </button>
                                <button
                                    className={`slot-btn ${selectedSlot === 'Evening (3PM - 8PM)' ? 'selected' : ''}`}
                                    onClick={() => setSelectedSlot('Evening (3PM - 8PM)')}>
                                    Evening (3PM - 8PM)
                                </button>
                            </div>
                        </div>

                        <div className="checkout-nav split">
                            <button className="prev-step-btn" onClick={() => setStep(1)}>← BACK</button>
                            <button className="confirm-order-btn" onClick={handlePlaceOrder} disabled={isProcessing}>
                                {isProcessing ? 'AUTHORIZING...' : 'CONFIRM DEPLOYMENT (DEDUCT CREDITS)'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CheckoutModal;
