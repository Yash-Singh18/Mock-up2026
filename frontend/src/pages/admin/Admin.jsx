import React, { useState, useEffect } from 'react';
import './Admin.css';

const GAME_GENRES = [
    "Adventure", "Action-Adventure", "Shooter", "Role-Playing Game (RPG)",
    "Simulation", "Strategy", "Sports", "Racing", "Fighting", "Platformer",
    "Puzzle", "Survival", "Horror", "Stealth", "Sandbox", "Open World",
    "MMO (Massively Multiplayer Online)", "Battle Royale", "Rhythm / Music",
    "Party", "Card / Deck-Building", "Board Game", "Educational", "Trivia",
    "Visual Novel", "Interactive Movie", "Idle / Clicker", "Roguelike",
    "Roguelite", "Metroidvania", "Soulslike", "Tactical", "Tower Defense",
    "City Builder", "Tycoon", "Dating Sim", "Social Deduction", "Extraction",
    "Auto Battler", "MOBA (Multiplayer Online Battle Arena)", "Hero Shooter",
    "Looter Shooter", "Gacha", "AR (Augmented Reality)", "VR (Virtual Reality)"
];

const Admin = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const [products, setProducts] = useState([]);
    const [requests, setRequests] = useState([]);
    const [allOrders, setAllOrders] = useState([]);
    const [subscriptions, setSubscriptions] = useState([]);
    const [modRequests, setModRequests] = useState([]);
    const [notification, setNotification] = useState('');
    const [activeTab, setActiveTab] = useState('products');

    // Form State
    const [formData, setFormData] = useState({
        id: '',
        productImages: '',
        productName: '',
        productType: 'Console',
        price: '',
        discountPercentage: '',
        displayPrice: '',
        stock: '',
        deliveryIn: '',
        description: '',
        returnPolicy: '',
        refundPolicy: '',
        minAge: '',

        // Console / Controller
        specifications: '',
        colors: '',

        // Game
        developer: '',
        publisher: '',
        genre: [],
        platform: 'PS5',
        hardcopyAvailable: false,
        hardcopyPrice: '',
        hardcopyDiscount: '',
        hardcopyStock: '',
        hardcopyDeliveryIn: '',
    });

    const [subFormData, setSubFormData] = useState({
        id: '',
        name: '',
        type: 'Duration Based',
        priceAmount: '',
        priceFrequency: 'Month',
        description: ''
    });

    const handleLogin = (e) => {
        e.preventDefault();
        if (username === 'Yash' && password === 'Yash@1812') {
            setIsLoggedIn(true);
        } else {
            alert('Invalid Credentials!');
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/credits/requests');
            if (res.ok) {
                const data = await res.json();
                setRequests(data);
            }
        } catch (error) {
            console.error('Error fetching requests:', error);
        }
    };

    const fetchAllOrders = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/orders/all');
            if (res.ok) {
                const data = await res.json();
                data.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
                setAllOrders(data);
            }
        } catch (error) {
            console.error('Error fetching global orders:', error);
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/products');
            if (res.ok) {
                const data = await res.json();
                setProducts(data);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const fetchSubscriptions = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/subscriptions');
            if (res.ok) {
                const data = await res.json();
                setSubscriptions(data);
            }
        } catch (error) {
            console.error('Error fetching subscriptions:', error);
        }
    };

    useEffect(() => {
        if (isLoggedIn) {
            fetchProducts();
            fetchRequests();
            fetchAllOrders();
            fetchSubscriptions();
            fetchModRequests();
        }
    }, [isLoggedIn]);

    const fetchModRequests = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/communities/mod-requests/all');
            if (res.ok) {
                const data = await res.json();
                setModRequests(data);
            }
        } catch (error) {
            console.error('Error fetching mod requests:', error);
        }
    };

    const handleResolveModRequest = async (requestId, status) => {
        try {
            const res = await fetch(`http://localhost:5000/api/communities/mod-requests/${requestId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            const data = await res.json();
            if (res.ok) {
                setNotification(`Mod request ${status} successfully.`);
                fetchModRequests();
            } else {
                alert(`Error: ${data.message}`);
            }
            setTimeout(() => setNotification(''), 3000);
        } catch (error) {
            console.error('Error resolving mod request:', error);
        }
    };

    const toggleGenre = (g) => {
        setFormData(prev => {
            const currentGenres = prev.genre;
            if (currentGenres.includes(g)) {
                return { ...prev, genre: currentGenres.filter(item => item !== g) };
            } else {
                return { ...prev, genre: [...currentGenres, g] };
            }
        });
    };

    const handleSubChange = (e) => {
        const { name, value } = e.target;
        setSubFormData(prev => {
            const newData = { ...prev, [name]: value };
            if (name === 'type' && value === 'Permanent') {
                newData.priceFrequency = 'Lifetime';
            } else if (name === 'type' && value === 'Duration Based' && newData.priceFrequency === 'Lifetime') {
                newData.priceFrequency = 'Month';
            }
            return newData;
        });
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData(prev => {
            const newData = { ...prev, [name]: type === 'checkbox' ? checked : value };

            // Auto-calculate displayPrice if price or discountPercentage changes
            if (name === 'price' || name === 'discountPercentage') {
                const priceVal = name === 'price' ? Number(value) : Number(newData.price);
                const discountVal = name === 'discountPercentage' ? Number(value) : Number(newData.discountPercentage);
                const originalPrice = priceVal || 0;
                const discount = discountVal || 0;
                newData.displayPrice = Math.floor(originalPrice - (discount / 100) * originalPrice).toString();
            }

            return newData;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Transform flat state into nested JSON structure matching requirements
        const newProduct = {
            id: formData.id,
            productImages: formData.productImages.split('|').map(img => img.trim()).filter(img => img !== ''),
            productName: formData.productName,
            productType: formData.productType,
            price: Number(formData.price),
            discountPercentage: Number(formData.discountPercentage),
            displayPrice: Number(formData.displayPrice),
            stock: formData.productType === 'Game' ? "Infinite" : Number(formData.stock),
            deliveryIn: formData.productType === 'Game' ? "Instant" : formData.deliveryIn,
            description: formData.description,
            returnPolicy: formData.returnPolicy,
            refundPolicy: formData.refundPolicy,
            minAge: formData.minAge === '' ? 0 : Number(formData.minAge),
            reviews: [],
            rating: 0,
            sales: 0,
            createdOn: new Date().toISOString(),
            additionalDetails: {}
        };

        if (formData.productType === 'Console' || formData.productType === 'Controller') {
            newProduct.additionalDetails = {
                specifications: formData.specifications,
                colors: formData.colors.split(',').map(c => c.trim()).filter(c => c !== '')
            };
        } else if (formData.productType === 'Game') {
            newProduct.additionalDetails = {
                developer: formData.developer,
                publisher: formData.publisher,
                genre: formData.genre,
                platform: formData.platform,
                hardcopyAvailable: formData.hardcopyAvailable,
                communityId: Math.floor(100000 + Math.random() * 900000)
            };
            if (formData.hardcopyAvailable) {
                newProduct.additionalDetails.hardcopyDetails = {
                    price: Number(formData.hardcopyPrice),
                    discountPercentage: Number(formData.hardcopyDiscount),
                    deliveryIn: formData.hardcopyDeliveryIn,
                    stock: Number(formData.hardcopyStock)
                }
            }
        }

        try {
            const res = await fetch('http://localhost:5000/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newProduct)
            });

            const resData = await res.json();

            if (res.ok) {
                setNotification('Product Added Successfully!');
                fetchProducts(); // Refresh list

                // Reset form
                setFormData({
                    id: '', productImages: '', productName: '', productType: 'Console', price: '', discountPercentage: '', displayPrice: '',
                    stock: '', deliveryIn: '', description: '', returnPolicy: '', refundPolicy: '', minAge: '',
                    specifications: '', colors: '', developer: '', publisher: '', genre: [], platform: 'PS5',
                    hardcopyAvailable: false, hardcopyPrice: '', hardcopyDiscount: '', hardcopyStock: '', hardcopyDeliveryIn: ''
                });

                // Clear notification after 3s
                setTimeout(() => setNotification(''), 3000);
            } else {
                alert(resData.message || 'Error adding product');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to connect to backend server');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(`Are you sure you want to remove product with ID: ${id}?`)) {
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/products/${id}`, {
                method: 'DELETE',
            });

            const resData = await res.json();

            if (res.ok) {
                setNotification(`Product ${id} removed successfully!`);
                setProducts(products.filter(p => p.id !== id));
                setTimeout(() => setNotification(''), 3000);
            } else {
                alert(resData.message || 'Error removing product');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to connect to backend server');
        }
    };

    const handleSubSubmit = async (e) => {
        e.preventDefault();

        // Calculate Validity depending on Frequency
        let validityValue = 'Lifetime';
        if (subFormData.priceFrequency === 'Week') validityValue = 7;
        else if (subFormData.priceFrequency === 'Month') validityValue = 30;
        else if (subFormData.priceFrequency === 'Year') validityValue = 365;
        else if (subFormData.priceFrequency === 'Lifetime') validityValue = 'Lifetime';

        const newSub = {
            id: subFormData.id,
            name: subFormData.name,
            type: subFormData.type,
            price: Number(subFormData.priceAmount),
            priceType: subFormData.priceFrequency,
            validity: validityValue,
            description: subFormData.description,
            sales: 0
        };

        try {
            const res = await fetch('http://localhost:5000/api/subscriptions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newSub)
            });
            const resData = await res.json();
            if (res.ok) {
                setNotification('Subscription Added Successfully!');
                fetchSubscriptions();
                setSubFormData({ id: '', name: '', type: 'Duration Based', priceAmount: '', priceFrequency: 'Month', description: '' });
                setTimeout(() => setNotification(''), 3000);
            } else {
                alert(resData.message || 'Error adding subscription');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to connect to backend server');
        }
    };

    const handleSubDelete = async (id) => {
        if (!window.confirm(`Are you sure you want to remove subscription with ID: ${id}?`)) return;
        try {
            const res = await fetch(`http://localhost:5000/api/subscriptions/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setNotification(`Subscription ${id} removed successfully!`);
                setSubscriptions(subscriptions.filter(s => s.id !== id));
                setTimeout(() => setNotification(''), 3000);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to connect to backend server');
        }
    };

    const handleResolveRequest = async (requestID, status) => {
        try {
            const res = await fetch(`http://localhost:5000/api/admin/credits/requests/${requestID}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            const data = await res.json();
            if (res.ok) {
                setNotification(`Request ${status} successfully.`);
                fetchRequests();
            } else {
                alert(`Error: ${data.message}`);
            }
            setTimeout(() => setNotification(''), 3000);
        } catch (error) {
            console.error('Error resolving request:', error);
        }
    };

    const handleOrderStatusChange = async (orderID, newStatus) => {
        try {
            const res = await fetch(`http://localhost:5000/api/orders/${orderID}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await res.json();

            if (res.ok) {
                setNotification(`Order ${orderID} updated to ${newStatus}`);
                fetchAllOrders(); // refresh view
            } else {
                alert(`Error: ${data.message}`);
            }
            setTimeout(() => setNotification(''), 3000);
        } catch (error) {
            console.error('Error updating order:', error);
        }
    };

    if (!isLoggedIn) {
        return (
            <div className="admin-login-container">
                <form className="admin-login-form" onSubmit={handleLogin}>
                    <h2>Admin Access</h2>
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit">Login</button>
                </form>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            {/* Adminheader · JSX
Copy */}

            <div className="admin-header">
                <h2>Store Administration</h2>
                <div className="header-actions">
                    <button
                        className={`nav-btn ${activeTab === 'products' ? 'nav-btn--active' : ''}`}
                        onClick={() => setActiveTab('products')}
                    >
                        Products
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'requests' ? 'nav-btn--active' : ''}`}
                        onClick={() => setActiveTab('requests')}
                    >
                        Credit Requests
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'delivery' ? 'nav-btn--active' : ''}`}
                        onClick={() => setActiveTab('delivery')}
                    >
                        Delivery Management
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'subscriptions' ? 'nav-btn--active' : ''}`}
                        onClick={() => setActiveTab('subscriptions')}
                    >
                        Subscriptions
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'modRequests' ? 'nav-btn--active' : ''}`}
                        onClick={() => setActiveTab('modRequests')}
                    >
                        Mod Requests
                    </button>
                    <button className="logout-btn" onClick={() => setIsLoggedIn(false)}>
                        Logout
                    </button>
                </div>
            </div>

            {notification && <div className="admin-notification">{notification}</div>}

            <div className="admin-content-grid">
                {activeTab === 'products' && (
                    <>
                        <div className="admin-form-section">
                            <h3>Add New Product</h3>
                            <form className="admin-add-form" onSubmit={handleSubmit}>
                                <div className="form-group-full">
                                    <label>Product ID</label>
                                    <input type="text" name="id" value={formData.id} onChange={handleChange} required placeholder="e.g. ps5-001" />
                                </div>

                                <div className="form-row">
                                    <div className="form-group" style={{ flex: 2 }}>
                                        <label>Product Name</label>
                                        <input type="text" name="productName" value={formData.productName} onChange={handleChange} required />
                                    </div>
                                    <div className="form-group" style={{ flex: 1 }}>
                                        <label>Product Type</label>
                                        <select name="productType" value={formData.productType} onChange={handleChange} required className="admin-select">
                                            <option value="Console">Console</option>
                                            <option value="Game">Game</option>
                                            <option value="Controller">Controller</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group-full">
                                    <label>Images (Pipe separated URLs | )</label>
                                    <textarea name="productImages" value={formData.productImages} onChange={handleChange} required placeholder="https://image1.jpg | https://image2.jpg" rows="2" />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Original Price (₹)</label>
                                        <input type="number" name="price" value={formData.price} onChange={handleChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Discount (%)</label>
                                        <input type="number" name="discountPercentage" value={formData.discountPercentage} onChange={handleChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Display Price (₹)</label>
                                        <input type="number" name="displayPrice" value={formData.displayPrice} onChange={handleChange} required />
                                    </div>
                                </div>

                                {formData.productType !== 'Game' && (
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Stock Quantity</label>
                                            <input type="number" name="stock" value={formData.stock} onChange={handleChange} required={formData.productType !== 'Game'} />
                                        </div>
                                        <div className="form-group">
                                            <label>Delivered In</label>
                                            <input type="text" name="deliveryIn" value={formData.deliveryIn} onChange={handleChange} required={formData.productType !== 'Game'} placeholder="e.g. 2-3 Business Days" />
                                        </div>
                                    </div>
                                )}

                                <div className="form-group-full">
                                    <label>Description</label>
                                    <textarea name="description" value={formData.description} onChange={handleChange} required rows="3" />
                                </div>

                                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label>Return Policy</label>
                                        <input type="text" name="returnPolicy" value={formData.returnPolicy} onChange={handleChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Refund Policy</label>
                                        <input type="text" name="refundPolicy" value={formData.refundPolicy} onChange={handleChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Minimum Age limit</label>
                                        <input type="number" name="minAge" value={formData.minAge} onChange={handleChange} placeholder="e.g. 18 (default 0)" />
                                    </div>
                                </div>

                                <h4 className="section-title">Additional Info - {formData.productType}</h4>

                                {(formData.productType === 'Console' || formData.productType === 'Controller') && (
                                    <div className="form-row-multi">
                                        <div className="form-group">
                                            <label>Specifications</label>
                                            <input type="text" name="specifications" value={formData.specifications} onChange={handleChange} placeholder="e.g. 825GB SSD, 4K 120Hz" />
                                        </div>
                                        <div className="form-group">
                                            <label>Colors (Comma separated)</label>
                                            <input type="text" name="colors" value={formData.colors} onChange={handleChange} placeholder="White, Midnight Black" />
                                        </div>
                                    </div>
                                )}

                                {formData.productType === 'Game' && (
                                    <>
                                        <div className="form-row-multi">
                                            <div className="form-group">
                                                <label>Developer</label>
                                                <input type="text" name="developer" value={formData.developer} onChange={handleChange} placeholder="e.g. Naughty Dog" />
                                            </div>
                                            <div className="form-group">
                                                <label>Publisher</label>
                                                <input type="text" name="publisher" value={formData.publisher} onChange={handleChange} placeholder="e.g. Sony Interactive" />
                                            </div>
                                            <div className="form-group-full" style={{ gridColumn: '1 / -1' }}>
                                                <label>Genre (Select Multiple)</label>
                                                <div className="genre-grid">
                                                    {GAME_GENRES.map(g => (
                                                        <button
                                                            type="button"
                                                            key={g}
                                                            className={`genre-pill ${formData.genre.includes(g) ? 'active' : ''}`}
                                                            onClick={() => toggleGenre(g)}
                                                        >
                                                            {g}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="form-group">
                                                <label>Platform</label>
                                                <select name="platform" value={formData.platform} onChange={handleChange} className="admin-select">
                                                    <option value="PS5">PS5</option>
                                                    <option value="PS4">PS4</option>
                                                    <option value="PS5 & PS4">PS5 & PS4</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="form-group-full" style={{ marginTop: '1rem', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                                            <input
                                                type="checkbox"
                                                name="hardcopyAvailable"
                                                checked={formData.hardcopyAvailable}
                                                onChange={handleChange}
                                                id="hardcopyAvailable"
                                                style={{ width: 'auto' }}
                                            />
                                            <label htmlFor="hardcopyAvailable" style={{ margin: 0 }}>Hardcopy Available?</label>
                                        </div>

                                        {formData.hardcopyAvailable && (
                                            <div className="form-row" style={{ marginTop: '1rem', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '4px' }}>
                                                <div className="form-group">
                                                    <label>Hardcopy Price (₹)</label>
                                                    <input type="number" name="hardcopyPrice" value={formData.hardcopyPrice} onChange={handleChange} required />
                                                </div>
                                                <div className="form-group">
                                                    <label>Hardcopy Discount (%)</label>
                                                    <input type="number" name="hardcopyDiscount" value={formData.hardcopyDiscount} onChange={handleChange} required />
                                                </div>
                                                <div className="form-group">
                                                    <label>Hardcopy Stock</label>
                                                    <input type="number" name="hardcopyStock" value={formData.hardcopyStock} onChange={handleChange} required />
                                                </div>
                                                <div className="form-group">
                                                    <label>Delivery In</label>
                                                    <input type="text" name="hardcopyDeliveryIn" value={formData.hardcopyDeliveryIn} onChange={handleChange} required placeholder="2-3 Days" />
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}

                                <button type="submit" className="admin-submit-btn">Add Product to Database</button>
                            </form>
                        </div>

                        <div className="admin-table-section">
                            <h3>Current Products Database</h3>
                            <div className="table-wrapper">
                                <table className="products-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Image</th>
                                            <th>Name</th>
                                            <th>Type</th>
                                            <th>Price</th>
                                            <th>Stock</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No products found or backend server is not running.</td>
                                            </tr>
                                        ) : (
                                            products.map(p => (
                                                <tr key={p.id}>
                                                    <td>{p.id}</td>
                                                    <td>
                                                        <img
                                                            src={p.productImages && p.productImages.length > 0 ? p.productImages[0] : ''}
                                                            alt="product thumb"
                                                            className="table-thumb"
                                                        />
                                                    </td>
                                                    <td>{p.productName}</td>
                                                    <td>{p.productType}</td>
                                                    <td>₹{p.displayPrice}</td>
                                                    <td>{p.stock}</td>
                                                    <td>
                                                        <button
                                                            className="remove-btn"
                                                            onClick={() => handleDelete(p.id)}
                                                        >
                                                            Remove
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'requests' && (
                    <div className="admin-table-section" style={{ gridColumn: '1 / -1' }}>
                        <h3>User Credit Requests</h3>
                        <div className="table-wrapper">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th>Request ID</th>
                                        <th>Date</th>
                                        <th>Username</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No requests pending.</td>
                                        </tr>
                                    ) : (
                                        requests.map(r => (
                                            <tr key={r.requestID}>
                                                <td>{r.requestID}</td>
                                                <td>{new Date(r.date).toLocaleDateString()}</td>
                                                <td>{r.username}</td>
                                                <td style={{ color: 'var(--neon-cyan)', fontWeight: 'bold' }}>₹{r.amount}</td>
                                                <td style={{
                                                    color: r.status === 'approved' ? '#4caf50' :
                                                        r.status === 'declined' ? '#f44336' : '#ffc107',
                                                    textTransform: 'uppercase'
                                                }}>{r.status}</td>
                                                <td>
                                                    {r.status === 'pending' ? (
                                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                            <button
                                                                style={{ background: '#4caf50', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', color: 'white' }}
                                                                onClick={() => handleResolveRequest(r.requestID, 'approved')}
                                                            >Approve</button>
                                                            <button
                                                                style={{ background: '#f44336', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', color: 'white' }}
                                                                onClick={() => handleResolveRequest(r.requestID, 'declined')}
                                                            >Decline</button>
                                                        </div>
                                                    ) : (
                                                        <span>Resolved</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'delivery' && (
                    <div className="admin-table-section" style={{ gridColumn: '1 / -1' }}>
                        <h3>Global Delivery Logistics</h3>
                        <div className="table-wrapper">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Armsory ID</th>
                                        <th>Placed On</th>
                                        <th>Delivery Address</th>
                                        <th>Delivery Slot</th>
                                        <th>Total (Credits)</th>
                                        <th>Current Status</th>
                                        <th>Modify Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allOrders.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>No orders found.</td>
                                        </tr>
                                    ) : (
                                        allOrders.map(o => (
                                            <tr key={o.orderID}>
                                                <td>{o.orderID}</td>
                                                <td>{o.armsoryID}</td>
                                                <td>{new Date(o.orderDate).toLocaleDateString()}</td>
                                                <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={o.deliveryAddress}>{o.deliveryAddress}</td>
                                                <td>{new Date(o.deliveryDate).toLocaleDateString()} ({o.deliverySlot ? o.deliverySlot.split(' ')[0] : 'N/A'})</td>
                                                <td style={{ color: 'var(--neon-cyan)', fontWeight: 'bold' }}>₹{o.totalAmount}</td>
                                                <td style={{ textTransform: 'uppercase', fontWeight: 'bold', color: o.orderStatus === 'cancelled' ? 'var(--valorant-red)' : o.orderStatus === 'delivered' ? 'var(--neon-cyan)' : '#f1c40f' }}>
                                                    {o.orderStatus}
                                                </td>
                                                <td>
                                                    <select
                                                        value={o.orderStatus}
                                                        onChange={(e) => handleOrderStatusChange(o.orderID, e.target.value)}
                                                        disabled={o.orderStatus === 'cancelled'}
                                                        style={{
                                                            padding: '5px',
                                                            background: 'rgba(0,0,0,0.5)',
                                                            color: 'white',
                                                            border: '1px solid var(--neon-cyan)'
                                                        }}
                                                    >
                                                        <option value="processing">Processing</option>
                                                        <option value="shipped">Shipped</option>
                                                        <option value="out for delivery">Out for Delivery</option>
                                                        <option value="delivered">Delivered</option>
                                                        <option value="cancelled" disabled>Cancelled</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'subscriptions' && (
                    <>
                        <div className="admin-form-section">
                            <h3>Add New Subscription</h3>
                            <form className="admin-add-form" onSubmit={handleSubSubmit}>
                                <div className="form-group-full">
                                    <label>Subscription ID</label>
                                    <input type="text" name="id" value={subFormData.id} onChange={handleSubChange} required placeholder="e.g. sub01" />
                                </div>
                                <div className="form-group-full">
                                    <label>Subscription Name</label>
                                    <input type="text" name="name" value={subFormData.name} onChange={handleSubChange} required />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Type</label>
                                        <select name="type" value={subFormData.type} onChange={handleSubChange} required className="admin-select">
                                            <option value="Duration Based">Duration Based</option>
                                            <option value="Permanent">Permanent</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Price Amount (₹)</label>
                                        <input type="number" name="priceAmount" value={subFormData.priceAmount} onChange={handleSubChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Price Frequency</label>
                                        <select
                                            name="priceFrequency"
                                            value={subFormData.priceFrequency}
                                            onChange={handleSubChange}
                                            required
                                            className="admin-select"
                                            disabled={subFormData.type === 'Permanent'}
                                        >
                                            <option value="Week">Week</option>
                                            <option value="Month">Month</option>
                                            <option value="Year">Year</option>
                                            <option value="Lifetime">Lifetime</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group-full">
                                    <label>Description (Optional)</label>
                                    <textarea name="description" value={subFormData.description} onChange={handleSubChange} rows="3" />
                                </div>
                                <button type="submit" className="admin-submit-btn">Add Subscription</button>
                            </form>
                        </div>

                        <div className="admin-table-section">
                            <h3>Current Subscriptions Database</h3>
                            <div className="table-wrapper">
                                <table className="products-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Name</th>
                                            <th>Type</th>
                                            <th>Price</th>
                                            <th>Validity</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {subscriptions.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No subscriptions found.</td>
                                            </tr>
                                        ) : (
                                            subscriptions.map(s => (
                                                <tr key={s.id}>
                                                    <td>{s.id}</td>
                                                    <td>{s.name}</td>
                                                    <td>{s.type}</td>
                                                    <td>₹{s.price} / {s.priceType}</td>
                                                    <td>{s.validity === 'Lifetime' ? 'Lifetime' : `${s.validity} Days`}</td>
                                                    <td>
                                                        <button className="remove-btn" onClick={() => handleSubDelete(s.id)}>Remove</button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'modRequests' && (
                    <div className="admin-table-section" style={{ gridColumn: '1 / -1' }}>
                        <h3>Community Mod Requests</h3>
                        <div className="table-wrapper">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th>Request ID</th>
                                        <th>Date</th>
                                        <th>Username</th>
                                        <th>Game</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {modRequests.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No mod requests found.</td>
                                        </tr>
                                    ) : (
                                        modRequests.map(r => (
                                            <tr key={r.requestId}>
                                                <td>{r.requestId}</td>
                                                <td>{new Date(r.date).toLocaleDateString()}</td>
                                                <td>{r.username}</td>
                                                <td>{r.productName}</td>
                                                <td style={{
                                                    color: r.status === 'approved' ? '#4caf50' :
                                                        r.status === 'declined' ? '#f44336' : '#ffc107',
                                                    textTransform: 'uppercase'
                                                }}>{r.status}</td>
                                                <td>
                                                    {r.status === 'pending' ? (
                                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                            <button
                                                                style={{ background: '#4caf50', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', color: 'white' }}
                                                                onClick={() => handleResolveModRequest(r.requestId, 'approved')}
                                                            >Approve</button>
                                                            <button
                                                                style={{ background: '#f44336', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', color: 'white' }}
                                                                onClick={() => handleResolveModRequest(r.requestId, 'declined')}
                                                            >Decline</button>
                                                        </div>
                                                    ) : (
                                                        <span>Resolved</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Admin;
