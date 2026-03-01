# Armsory

Hackathon Winning Project – 🏆 First Place @ Mock-Up 2026 organized by GDG TSEC

## 1. Introduction

This project is a full stack PlayStation store built with a Valorant inspired interface and interaction style. It was developed during a hackathon and awarded first place 🏆

The objective was to design a platform that combines e commerce functionality with community engagement, real time communication, gamification mechanics, anad administrative control. Instead of building a simple storefront, the system was designed as a small scale gaming ecosystem.

---

## 2. Core Modules

### 2.1 Home Page

The home page is structured to highlight platform activity and product discovery.

Key sections include:

• Featured products based on highest sales

• Newly added products

• Recently added products

• Structured footer navigation

The layout prioritizes visibility of high performing and fresh content.

---

### 2.2 Store Page

The store page is designed for structured product exploration.

#### Filtering Capabilities

Users can filter products by:

• Category

• Price range

• Rating

• Availability

• Brand

• Tags

Filtering updates results dynamically for a smooth browsing experience.

#### Sorting Options

Users can sort products by:

• Best selling

• Newest

• Price low to high

• Price high to low

• Highest rated

#### Search

Search functionality supports:

• Product name search

• Brand search

• Tag based search

---

### 2.3 Cart and Recommendation System

The cart allows users to:

• Add products

• Review selected items

• Proceed to checkout

Below the cart items, a contextual recommendation system suggests products based on:

• Same category

• Same genre in case of games

This introduces similarity based upselling logic.

---

### 2.4 Checkout and Credit System

The platform uses a credit based purchase model.

During checkout:

• User credits are deducted

• An order is created

• Delivery status is initialized

Credit consistency is maintained between user balance and order state.

---

### 2.5 Orders Page

The orders page displays:

• Complete order history

• Delivery status tracking

• Functional cancel button

On cancellation:

• Credits are refunded immediately

• Order state is updated accordingly

This required implementing reliable refund logic and state synchronization.

---

### 2.6 Community System

The platform includes a real time communication layer.

It consists of:

• A global chat accessible to all logged in users

• Game specific communities automatically created when a new game is added

Features include:

• Near real time messaging

• Authenticated participation

• Moderation control

---

### 2.7 Ranked System

The ranked module introduces gamification through popularity points.

Each user has popularity points that determine leaderboard position.

Users can:

• Visit other profiles

• Gift popularity points

• Influence rankings dynamically

Leaderboard updates occur in real time based on point changes.

---

### 2.8 Profile System

Each user profile contains:

• Profile picture via image link

• Followers and following

• Credit balance

• Popularity points

• Social media links

• Profile editing section

Access to profile, community, orders, and ranked sections requires authentication.

---

## 3. Authentication

Account creation uses a mock OTP flow designed for demonstration purposes.

Features include:

• OTP displayed during registration

• Login required for interactive features

• Route protection for restricted pages

Protected sections include:

• Profile

• Community

• Ranked

• Orders

---

## 4. Notification System

The system notifies users when:

• New games are added

• New followers are gained

Notifications help maintain user engagement within the platform.

---

## 5. Theme Support

The platform supports both dark and light modes.

• Dynamic theme toggle

• Consistent UI across all pages

• Persistent visual state

---

## 6. Credit Management

Users can request credits from the admin.

Admin capabilities include:

• Approve credit requests

• Reject credit requests

This creates a controlled virtual economy inside the platform.

---

## 7. Admin Panel

The admin dashboard provides full system level control.

### 7.1 Product Management

• Add new products

• Manage inventory

### 7.2 Credit Request Management

• Approve requests

• Reject requests

### 7.3 Delivery Management

• Update delivery status

• Track order flow

### 7.4 Moderator Management

• Users can request moderator role

• Admin grants or denies moderator access

• Moderators can remove members from communities

### 7.5 Subscription Management

• Add subscription plans

• Manage subscription visibility and access

---

## 8. Technical Highlights

The project implements:

• Real time communication using socket based architecture

• Role based access control

• Context aware recommendation logic

• Dynamic filtering and sorting algorithms

• Credit deduction and refund handling

• Leaderboard recalculation in real time

• Protected routes and authentication gating

---

9. Tech Stack
Frontend

React with TypeScript and JavaScript (TSX and JSX)
CSS for styling and theme management

Backend
Node.js
Express.js
Data Layer

File based persistence using structured JSON files

## 10. Achievement

This project was built within hackathon constraints and awarded first place. It demonstrates:

• Full stack development capability

• Real time systems implementation

• Logical state management

• Role based architecture design

• Product level thinking under time pressure

