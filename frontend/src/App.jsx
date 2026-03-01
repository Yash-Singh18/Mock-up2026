import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Store from './pages/Store';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import Admin from './pages/admin/Admin';
import Chatbot from './pages/Chatbot';
import Community from './pages/Community';
import Communities from './pages/Communities';
import PublicProfile from './pages/PublicProfile';
import History from './pages/History';
import Notifications from './pages/Notifications';
import Ranked from './pages/Ranked';
import ControllerReveal from './pages/ControllerReveal';
import SpiderVerse from './pages/SpiderVerse';
import Footer from './components/Footer';
import ChatbotBubble from './components/ChatbotBubble';
import AuthModal from './components/AuthModal';
import ScrollToTop from './components/ScrollToTop';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';
import { StockProvider } from './context/StockContext';

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <CartProvider>
                    <StockProvider>
                        <Router>
                            <ScrollToTop />
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/store" element={<Store />} />
                                <Route path="/product/:id" element={<ProductDetail />} />
                                <Route path="/cart" element={<Cart />} />
                                <Route path="/chatbot" element={<Chatbot />} />
                                <Route path="/history" element={<History />} />
                                <Route path="/profile" element={<Profile />} />
                                <Route path="/orders" element={<Orders />} />
                                <Route path="/admin" element={<Admin />} />
                                <Route path="/community/:productId" element={<Community />} />
                                <Route path="/communities" element={<Communities />} />
                                <Route path="/profile/:armsoryID" element={<PublicProfile />} />
                                <Route path="/notifications" element={<Notifications />} />
                                <Route path="/ranked" element={<Ranked />} />
                                <Route path="/controller-reveal" element={<ControllerReveal />} />
                                <Route path="/spider-verse" element={<SpiderVerse />} />
                            </Routes>
                            <Footer />
                            <ChatbotBubble />
                            <AuthModal />
                        </Router>
                    </StockProvider>
                </CartProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
