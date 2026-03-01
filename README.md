<div align="center">

# 🎮 Armsory

### A full-stack gaming ecosystem — store, community, ranked leaderboard, and more.

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-Vanilla-1572B6?style=for-the-badge&logo=css3&logoColor=white)

🏆 **First Place** — Mock-Up 2026 Hackathon, organized by **GDG TSEC**

</div>

---

## 📖 Overview

Armsory is a full-stack PlayStation-inspired store with a Valorant-themed interface. Built end-to-end during a hackathon, it goes beyond a simple storefront — combining e-commerce, real-time community chat, a gamified leaderboard, and a complete admin control panel into one cohesive gaming ecosystem.

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

**1. Get the repository**

Option A — Clone via Git:
```bash
git clone https://github.com/Yash-Singh18/Mock-up2026.git
cd Mock-up2026
```

Option B — Download ZIP directly from GitHub:
1. Go to [github.com/Yash-Singh18/Mock-up2026](https://github.com/Yash-Singh18/Mock-up2026)
2. Click the green **Code** button → **Download ZIP**
3. Extract the ZIP and open the folder in your terminal

**2. Start the backend**
```bash
cd backend
npm install
node server.js
# Runs on http://localhost:5000
```

**3. Start the frontend**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## ✨ Features

### 🏠 Home Page
The landing page is built for instant product discovery.

- **Featured Products** — curated selection based on highest sales
- **New Arrivals** — recently added products highlighted separately
- **Brand History** — animated timeline of the brand story
- Smooth scroll-to-top on every page navigation

---

### 🛒 Store Page
A fully functional product browsing experience.

| Feature | Details |
|---|---|
| **Search** | By product name, brand, or tags |
| **Filter** | Category, price range, rating, availability, brand, tags |
| **Sort** | Best selling, newest, price (low→high / high→low), highest rated |
| **Themes** | Full dark & light mode support including dropdowns |

---

### 🛍️ Cart & Checkout

- Add / remove items, update quantities
- **Smart Recommendations** shown below cart — suggests products by genre or category
- **Credit-based checkout** — deducts from user balance, creates order, initializes delivery status
- Digital orders are automatically marked as **delivered**
- Physical and digital version toggle available in-cart for Game items

---

### 📦 Orders Page

- Full order history with delivery status tracking
- **Cancel Order** button with instant credit refund
- Separate display for digital vs physical delivery types

---

### 💬 Community System

- **Global Chat** — open to all authenticated users aged 18+
- **Game Communities** — auto-created when a new Game product is added by admin
- Near real-time messaging with authenticated participation
- Moderator system — mods can remove members from communities
- Clickable usernames link to public profiles

---

### 🏆 Ranked Leaderboard

- Users earn **Popularity Points (Pop Points)** via badge gifts
- Dynamic leaderboard sorted by Pop Points
- View any user's public profile directly from the leaderboard
- Gift badges to other users using credits — each badge awards Pop Points to the recipient

**Badge Tiers:**

| Badge | Credit Cost | Pop Points |
|---|---|---|
| ⚡ Spark | 50 | 5 |
| 👻 Phantom | 150 | 15 |
| 🏆 Legend | 200 | 20 |
| ⚔️ Warlord | 300 | 30 |
| 🔥 Apex | 500 | 50 |

---

### 👤 Profile & Social System

- Profile picture (via image URL)
- Editable bio, username, and social links (Instagram, Discord, Facebook)
- **Followers / Following** system
- **Dynamic Duo** — send a duo request to another user (costs 250 credits), accept/decline/cancel
- Credits awarded for filling out social links
- Public profile page visible to all users

---

### 🔔 Notifications

Users are notified when:
- A new game product is added to the store
- Another user follows them

---

### 🤖 AI Chatbot

- Context-aware assistant powered by **LangChain** (Google Gemini backend)
- Can browse the store, add items to cart, and place orders on your behalf
- Visual cart confirmation pop-up after adding items

---

### 🛡️ Admin Panel

Accessible via `/admin`. Full system control:

| Section | Capabilities |
|---|---|
| **Products** | Add new products, delete products (auto-creates community for Games) |
| **Credit Requests** | Approve or reject user credit top-up requests |
| **Delivery Management** | Update delivery status for physical orders |
| **Moderator Requests** | Grant or deny moderator access to users |
| **Subscriptions** | Add and manage subscription plans |

---

### 🔐 Authentication

- Mock OTP registration flow (OTP displayed on-screen for demo)
- Protected routes — Profile, Community, Ranked, and Orders all require login
- Session persisted via `session.json` on the backend

---

### 🌗 Theme Support

- Full **dark / light mode** toggle
- Theme persists via React Context
- Consistent styling across all pages and components

---

## 🗂️ Project Structure

```
/  (repo root)
├── frontend/                  # React + Vite frontend
│   └── src/
│       ├── pages/             # All page components (Home, Store, Cart, etc.)
│       ├── components/        # Reusable UI components (Navbar, Footer, ProductCard...)
│       ├── context/           # React Context providers (Auth, Cart, Theme, Stock)
│       └── App.jsx            # Root with routing
│
├── backend/                   # Node.js + Express backend
│   ├── server.js              # Entry point, product/cart/subscription routes
│   ├── controllers/           # Business logic (user, order, community, etc.)
│   ├── routes/                # Route definitions
│   ├── services/              # AI chatbot logic (LangChain / botLogic.js)
│   ├── database/              # JSON flat-file database
│   └── .env                   # Environment variables (chatbot API key)
│
├── reference/                 # UI mockups and reference documents
└── README.md
```

### Database Files (`backend/database/`)

| File | Purpose |
|---|---|
| `products.json` | All store products |
| `users.json` | Registered users |
| `session.json` | Active logged-in session |
| `orders.json` | Order history |
| `carts.json` | Current cart state |
| `communities.json` | Community members and chat messages |
| `notifications.json` | User notifications |
| `otps.json` | Pending OTP verifications |
| `credit_requests.json` | User credit top-up requests |
| `mod_requests.json` | Moderator role requests |
| `subscriptions.json` | Subscription plans |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, React Router v6, Vite 7 |
| **Styling** | Vanilla CSS, Framer Motion, GSAP |
| **Backend** | Node.js, Express 5 |
| **AI / Chatbot** | LangChain, Google Gemini |
| **Database** | JSON flat-file persistence |
| **Icons** | Lucide React |

---

## 🏅 Achievement

> Built entirely within hackathon time constraints and awarded **🥇 First Place** at Mock-Up 2026, organized by GDG TSEC.

Demonstrates:
- Full-stack development from scratch under pressure
- Real-time communication systems
- Gamification and role-based architecture
- Context-aware AI integration
- Product-level thinking and UX design
