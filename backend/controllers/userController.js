const fs = require('fs');
const path = require('path');
require('dotenv').config();

const usersPath = path.join(__dirname, '../database/users.json');
const sessionPath = path.join(__dirname, '../database/session.json');
const otpsPath = path.join(__dirname, '../database/otps.json');
const communitiesPath = path.join(__dirname, '../database/communities.json');
const { createFollowNotification } = require('./notificationController');

// ── Badge definitions ──────────────────────────────────────────────────────
const BADGES = {
    spark: { id: 'spark', name: '⚡ Spark', creditCost: 50, popPoints: 5 },
    phantom: { id: 'phantom', name: '👻 Phantom', creditCost: 150, popPoints: 15 },
    legend: { id: 'legend', name: '🏆 Legend', creditCost: 200, popPoints: 20 },
    warlord: { id: 'warlord', name: '⚔️ Warlord', creditCost: 300, popPoints: 30 },
    apex: { id: 'apex', name: '🔥 Apex', creditCost: 500, popPoints: 50 },
};

const DEFAULT_BADGE_COUNT = () => ({ spark: 0, phantom: 0, legend: 0, warlord: 0, apex: 0 });

// Helpers to read/write JSON
const readJSON = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data || '[]');
    } catch { return []; }
};

const readObjJSON = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data || '{}');
    } catch { return {}; }
};

const writeJSON = (filePath, data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 4));

// Migration helper — ensures all new fields exist on a user object
const ensureUserFields = (user) => {
    if (!user.bio) user.bio = '';
    if (!user.socials) user.socials = { instagram: '', discord: '', facebook: '' };
    if (!user.socialsRewarded) user.socialsRewarded = [];
    if (!user.followers) user.followers = [];
    if (!user.following) user.following = [];
    if (user.dynamicDuo === undefined) user.dynamicDuo = null;
    if (user.dynamicDuoRequest === undefined) user.dynamicDuoRequest = null;
    if (!user.badges) user.badges = [];
    if (user.profilePic === undefined) user.profilePic = '';
    // Badge gifting system fields
    if (user.popPoints === undefined) user.popPoints = 0;
    if (!user.badgeCount) user.badgeCount = DEFAULT_BADGE_COUNT();
    else {
        // Ensure all badge keys exist (handle future badge additions)
        Object.keys(BADGES).forEach(k => {
            if (user.badgeCount[k] === undefined) user.badgeCount[k] = 0;
        });
    }
    return user;
};

// Helper: auto-join Global community if user age >= 18
const autoJoinGlobal = (armsoryID, userAge) => {
    try {
        if (parseInt(userAge) < 18) return;
        const data = fs.readFileSync(communitiesPath, 'utf8');
        const communities = JSON.parse(data || '[]');
        const gIdx = communities.findIndex(c => c.productId === 'global');
        if (gIdx === -1) return;
        if (!communities[gIdx].members.includes(armsoryID)) {
            communities[gIdx].members.push(armsoryID);
            fs.writeFileSync(communitiesPath, JSON.stringify(communities, null, 4));
        }
        // Also update users.json
        const usersData = JSON.parse(fs.readFileSync(usersPath, 'utf8') || '[]');
        const uIdx = usersData.findIndex(u => u.armsoryID === armsoryID);
        if (uIdx !== -1) {
            if (!usersData[uIdx].communities) usersData[uIdx].communities = [];
            if (!usersData[uIdx].communities.includes('global')) {
                usersData[uIdx].communities.push('global');
                fs.writeFileSync(usersPath, JSON.stringify(usersData, null, 4));
            }
        }
    } catch (e) {
        console.error('autoJoinGlobal error:', e.message);
    }
};

const register = async (req, res) => {
    const { name, age, email, userpassword } = req.body;
    if (!name || !age || !email || !userpassword) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const otps = readObjJSON(otpsPath);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    otps[email] = {
        otp,
        userData: { name, age, email, userpassword }
    };
    writeJSON(otpsPath, otps);

    console.log(`OTP for ${email}: ${otp}`);

    return res.status(200).json({ message: "OTP sent to email", mockOtp: otp });
};

const verifyOTP = (req, res) => {
    const { email, otp } = req.body;
    const otps = readObjJSON(otpsPath);

    if (!otps[email] || otps[email].otp !== otp) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const users = readJSON(usersPath);
    const userData = otps[email].userData;

    if (users.find(u => u.useremail === email)) {
        return res.status(400).json({ message: "User already exists with this email" });
    }

    let newUserId;
    do {
        newUserId = Math.floor(10000 + Math.random() * 90000);
    } while (users.find(u => u.userid === newUserId));

    const newUser = {
        armsoryID: `ARM-${Date.now()}`,
        userid: newUserId,
        username: userData.name,
        useremail: userData.email,
        userpassword: userData.userpassword,
        "credits points": 100,
        "user addresses": [],
        age: parseInt(userData.age),
        subscriptionType: 'free-tier',
        subscriptionValidity: 'lifetime',
        communities: [],
        gamesowned: [],
        bio: '',
        socials: { instagram: '', discord: '', facebook: '' },
        socialsRewarded: [],
        followers: [],
        following: [],
        dynamicDuo: null,
        dynamicDuoRequest: null,
        badges: [],
        popPoints: 0,
        badgeCount: DEFAULT_BADGE_COUNT(),
        profilePic: ''
    };

    users.push(newUser);
    writeJSON(usersPath, users);

    delete otps[email];
    writeJSON(otpsPath, otps);

    // Auto-join Global community if age >= 18
    autoJoinGlobal(newUser.armsoryID, newUser.age);

    // Re-read updated user data (communities may have been updated)
    const updatedUsers = readJSON(usersPath);
    const updatedNew = updatedUsers.find(u => u.armsoryID === newUser.armsoryID) || newUser;
    const sessionData = { ...updatedNew };
    writeJSON(sessionPath, sessionData);

    return res.status(201).json({ message: "User registered successfully", user: updatedNew });
};

const login = (req, res) => {
    const { identifier, userpassword } = req.body;
    const users = readJSON(usersPath);

    const user = users.find(u =>
        (u.userid == identifier || u.useremail === identifier || u.username === identifier) &&
        u.userpassword === userpassword
    );

    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    ensureUserFields(user);

    // Auto-join Global community if age >= 18 and not already in it
    autoJoinGlobal(user.armsoryID, user.age);

    // Re-read to include any updates from autoJoinGlobal
    const freshUsers = readJSON(usersPath);
    const freshUser = freshUsers.find(u => u.armsoryID === user.armsoryID) || user;
    const sessionData = { ...freshUser };
    writeJSON(sessionPath, sessionData);

    return res.status(200).json({ message: "Login successful", user: freshUser });
};

const logout = (req, res) => {
    writeJSON(sessionPath, {});
    return res.status(200).json({ message: "Logout successful" });
};

const getSession = (req, res) => {
    const session = readObjJSON(sessionPath);
    if (!session || Object.keys(session).length === 0) {
        return res.status(401).json({ message: "No active session" });
    }
    return res.status(200).json(session);
};

const saveAddress = (req, res) => {
    const { armsoryID, address } = req.body;
    if (!armsoryID || !address) {
        return res.status(400).json({ message: "armsoryID and address are required" });
    }

    const users = readJSON(usersPath);
    const userIndex = users.findIndex(u => u.armsoryID === armsoryID);

    if (userIndex === -1) {
        return res.status(404).json({ message: "User not found" });
    }

    const user = users[userIndex];
    if (!user["user addresses"]) {
        user["user addresses"] = [];
    }

    if (!user["user addresses"].includes(address)) {
        user["user addresses"].push(address);
        writeJSON(usersPath, users);

        const session = readObjJSON(sessionPath);
        if (session.armsoryID === armsoryID) {
            writeJSON(sessionPath, user);
        }
    }

    return res.status(200).json({ message: "Address saved", addresses: user["user addresses"] });
};

// PUT /api/users/profile
const SOCIAL_REWARD = 10;
const DUO_COST = 250;

const updateProfile = (req, res) => {
    const { armsoryID, username, bio, socials, profilePic } = req.body;
    if (!armsoryID) return res.status(400).json({ message: 'armsoryID required.' });

    const users = readJSON(usersPath);
    const idx = users.findIndex(u => u.armsoryID === armsoryID);
    if (idx === -1) return res.status(404).json({ message: 'User not found.' });

    ensureUserFields(users[idx]);

    if (username && username.trim()) users[idx].username = username.trim();
    if (bio !== undefined) users[idx].bio = bio;
    if (profilePic !== undefined) users[idx].profilePic = profilePic.trim();

    let creditsEarned = 0;
    if (socials) {
        ['instagram', 'discord', 'facebook'].forEach(platform => {
            if (socials[platform] !== undefined) {
                const newVal = socials[platform].trim();
                const wasEmpty = !users[idx].socials[platform];
                const alreadyRewarded = users[idx].socialsRewarded.includes(platform);
                users[idx].socials[platform] = newVal;
                if (newVal && wasEmpty && !alreadyRewarded) {
                    users[idx]['credits points'] = (users[idx]['credits points'] || 0) + SOCIAL_REWARD;
                    users[idx].socialsRewarded.push(platform);
                    creditsEarned += SOCIAL_REWARD;
                }
            }
        });
    }

    writeJSON(usersPath, users);
    const session = readObjJSON(sessionPath);
    if (session.armsoryID === armsoryID) writeJSON(sessionPath, users[idx]);

    return res.status(200).json({ message: 'Profile updated.', user: users[idx], creditsEarned });
};

// GET /api/users/profile/:armsoryID
const getPublicProfile = (req, res) => {
    const { armsoryID } = req.params;
    const users = readJSON(usersPath);
    const user = users.find(u => u.armsoryID === armsoryID);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    ensureUserFields(user);

    return res.status(200).json({
        armsoryID: user.armsoryID,
        username: user.username,
        bio: user.bio || '',
        socials: user.socials || {},
        followers: user.followers || [],
        following: user.following || [],
        dynamicDuo: user.dynamicDuo || null,
        dynamicDuoRequest: user.dynamicDuoRequest || null,
        communities: user.communities || [],
        gamesowned: user.gamesowned || [],
        badges: user.badges || [],
        subscriptionType: user.subscriptionType,
        profilePic: user.profilePic || '',
    });
};

// POST /api/users/follow
const followUser = (req, res) => {
    const { armsoryID, targetArmsoryID } = req.body;
    if (!armsoryID || !targetArmsoryID) return res.status(400).json({ message: 'Both armsoryIDs required.' });
    if (armsoryID === targetArmsoryID) return res.status(400).json({ message: "Can't follow yourself." });

    const users = readJSON(usersPath);
    const selfIdx = users.findIndex(u => u.armsoryID === armsoryID);
    const targetIdx = users.findIndex(u => u.armsoryID === targetArmsoryID);
    if (selfIdx === -1 || targetIdx === -1) return res.status(404).json({ message: 'User not found.' });

    ensureUserFields(users[selfIdx]);
    ensureUserFields(users[targetIdx]);

    if (users[selfIdx].following.includes(targetArmsoryID)) {
        return res.status(400).json({ message: 'Already following.' });
    }

    users[selfIdx].following.push(targetArmsoryID);
    users[targetIdx].followers.push(armsoryID);
    writeJSON(usersPath, users);

    const session = readObjJSON(sessionPath);
    if (session.armsoryID === armsoryID) writeJSON(sessionPath, users[selfIdx]);

    // Create a follow notification for the target user
    createFollowNotification(targetArmsoryID, armsoryID, users[selfIdx].username);

    return res.status(200).json({ message: 'Now following.', following: users[selfIdx].following });
};

// POST /api/users/unfollow
const unfollowUser = (req, res) => {
    const { armsoryID, targetArmsoryID } = req.body;
    if (!armsoryID || !targetArmsoryID) return res.status(400).json({ message: 'Both armsoryIDs required.' });

    const users = readJSON(usersPath);
    const selfIdx = users.findIndex(u => u.armsoryID === armsoryID);
    const targetIdx = users.findIndex(u => u.armsoryID === targetArmsoryID);
    if (selfIdx === -1 || targetIdx === -1) return res.status(404).json({ message: 'User not found.' });

    ensureUserFields(users[selfIdx]);
    ensureUserFields(users[targetIdx]);

    users[selfIdx].following = users[selfIdx].following.filter(id => id !== targetArmsoryID);
    users[targetIdx].followers = users[targetIdx].followers.filter(id => id !== armsoryID);
    writeJSON(usersPath, users);

    const session = readObjJSON(sessionPath);
    if (session.armsoryID === armsoryID) writeJSON(sessionPath, users[selfIdx]);

    return res.status(200).json({ message: 'Unfollowed.', following: users[selfIdx].following });
};

// POST /api/users/duo-request
const sendDuoRequest = (req, res) => {
    const { armsoryID, targetArmsoryID } = req.body;
    if (!armsoryID || !targetArmsoryID) return res.status(400).json({ message: 'Both armsoryIDs required.' });
    if (armsoryID === targetArmsoryID) return res.status(400).json({ message: "Can't duo with yourself." });

    const users = readJSON(usersPath);
    const selfIdx = users.findIndex(u => u.armsoryID === armsoryID);
    const targetIdx = users.findIndex(u => u.armsoryID === targetArmsoryID);
    if (selfIdx === -1 || targetIdx === -1) return res.status(404).json({ message: 'User not found.' });

    ensureUserFields(users[selfIdx]);
    ensureUserFields(users[targetIdx]);

    if (users[selfIdx].dynamicDuo) return res.status(400).json({ message: 'You already have a Dynamic Duo.' });
    if (users[selfIdx].dynamicDuoRequest) return res.status(400).json({ message: 'You already have a pending duo request.' });
    if (users[targetIdx].dynamicDuo) return res.status(400).json({ message: 'This user already has a Dynamic Duo.' });

    if ((users[selfIdx]['credits points'] || 0) < DUO_COST) {
        return res.status(400).json({ message: `Not enough credits. Sending a Duo Request costs ${DUO_COST} credits.` });
    }

    users[selfIdx]['credits points'] -= DUO_COST;
    users[selfIdx].dynamicDuoRequest = { to: targetArmsoryID, from: armsoryID, status: 'pending', sentAt: new Date().toISOString() };
    users[targetIdx].dynamicDuoRequest = { to: targetArmsoryID, from: armsoryID, status: 'incoming', sentAt: new Date().toISOString() };

    writeJSON(usersPath, users);
    const session = readObjJSON(sessionPath);
    if (session.armsoryID === armsoryID) writeJSON(sessionPath, users[selfIdx]);

    return res.status(200).json({ message: 'Duo request sent.', user: users[selfIdx] });
};

// DELETE /api/users/duo-request  (cancel outgoing)
const cancelDuoRequest = (req, res) => {
    const { armsoryID } = req.body;
    if (!armsoryID) return res.status(400).json({ message: 'armsoryID required.' });

    const users = readJSON(usersPath);
    const selfIdx = users.findIndex(u => u.armsoryID === armsoryID);
    if (selfIdx === -1) return res.status(404).json({ message: 'User not found.' });

    ensureUserFields(users[selfIdx]);
    const req_ = users[selfIdx].dynamicDuoRequest;

    if (!req_ || req_.status !== 'pending') {
        return res.status(400).json({ message: 'No pending outgoing duo request to cancel.' });
    }

    users[selfIdx]['credits points'] += DUO_COST;
    users[selfIdx].dynamicDuoRequest = null;

    const targetIdx = users.findIndex(u => u.armsoryID === req_.to);
    if (targetIdx !== -1) {
        ensureUserFields(users[targetIdx]);
        if (users[targetIdx].dynamicDuoRequest && users[targetIdx].dynamicDuoRequest.from === armsoryID) {
            users[targetIdx].dynamicDuoRequest = null;
        }
    }

    writeJSON(usersPath, users);
    const session = readObjJSON(sessionPath);
    if (session.armsoryID === armsoryID) writeJSON(sessionPath, users[selfIdx]);

    return res.status(200).json({ message: 'Duo request cancelled. Credits refunded.', user: users[selfIdx] });
};

// PUT /api/users/duo-request/accept
const acceptDuoRequest = (req, res) => {
    const { armsoryID } = req.body;
    if (!armsoryID) return res.status(400).json({ message: 'armsoryID required.' });

    const users = readJSON(usersPath);
    const selfIdx = users.findIndex(u => u.armsoryID === armsoryID);
    if (selfIdx === -1) return res.status(404).json({ message: 'User not found.' });

    ensureUserFields(users[selfIdx]);
    const req_ = users[selfIdx].dynamicDuoRequest;

    if (!req_ || req_.status !== 'incoming') {
        return res.status(400).json({ message: 'No incoming duo request to accept.' });
    }

    const senderIdx = users.findIndex(u => u.armsoryID === req_.from);
    if (senderIdx === -1) return res.status(404).json({ message: 'Sender not found.' });
    ensureUserFields(users[senderIdx]);

    users[selfIdx].dynamicDuo = req_.from;
    users[selfIdx].dynamicDuoRequest = null;
    users[senderIdx].dynamicDuo = armsoryID;
    users[senderIdx].dynamicDuoRequest = null;

    writeJSON(usersPath, users);
    const session = readObjJSON(sessionPath);
    if (session.armsoryID === armsoryID) writeJSON(sessionPath, users[selfIdx]);

    return res.status(200).json({ message: 'Dynamic Duo formed!', user: users[selfIdx] });
};

// PUT /api/users/duo-request/decline
const declineDuoRequest = (req, res) => {
    const { armsoryID } = req.body;
    if (!armsoryID) return res.status(400).json({ message: 'armsoryID required.' });

    const users = readJSON(usersPath);
    const selfIdx = users.findIndex(u => u.armsoryID === armsoryID);
    if (selfIdx === -1) return res.status(404).json({ message: 'User not found.' });

    ensureUserFields(users[selfIdx]);
    const req_ = users[selfIdx].dynamicDuoRequest;

    if (!req_ || req_.status !== 'incoming') {
        return res.status(400).json({ message: 'No incoming duo request to decline.' });
    }

    const senderIdx = users.findIndex(u => u.armsoryID === req_.from);
    if (senderIdx !== -1) {
        ensureUserFields(users[senderIdx]);
        users[senderIdx]['credits points'] += DUO_COST;
        users[senderIdx].dynamicDuoRequest = null;
    }

    users[selfIdx].dynamicDuoRequest = null;
    writeJSON(usersPath, users);

    return res.status(200).json({ message: 'Duo request declined. Credits refunded to sender.' });
};

// DELETE /api/users/duo  — break existing duo
const breakDuo = (req, res) => {
    const { armsoryID } = req.body;
    if (!armsoryID) return res.status(400).json({ message: 'armsoryID required.' });

    const users = readJSON(usersPath);
    const selfIdx = users.findIndex(u => u.armsoryID === armsoryID);
    if (selfIdx === -1) return res.status(404).json({ message: 'User not found.' });

    ensureUserFields(users[selfIdx]);
    const partnerId = users[selfIdx].dynamicDuo;
    if (!partnerId) return res.status(400).json({ message: 'No active duo to break.' });

    users[selfIdx].dynamicDuo = null;
    const partnerIdx = users.findIndex(u => u.armsoryID === partnerId);
    if (partnerIdx !== -1) {
        ensureUserFields(users[partnerIdx]);
        users[partnerIdx].dynamicDuo = null;
    }

    writeJSON(usersPath, users);
    const session = readObjJSON(sessionPath);
    if (session.armsoryID === armsoryID) writeJSON(sessionPath, users[selfIdx]);

    return res.status(200).json({ message: 'Dynamic Duo broken.', user: users[selfIdx] });
};

// POST /api/users/gift-badge
const giftBadge = async (req, res) => {
    const { gifterArmsoryID, recipientArmsoryID, badgeId } = req.body;
    if (!gifterArmsoryID || !recipientArmsoryID || !badgeId) {
        return res.status(400).json({ message: 'gifterArmsoryID, recipientArmsoryID, and badgeId are required.' });
    }
    if (gifterArmsoryID === recipientArmsoryID) {
        return res.status(400).json({ message: "You can't gift a badge to yourself." });
    }
    const badge = BADGES[badgeId];
    if (!badge) {
        return res.status(400).json({ message: `Invalid badge ID. Valid badges: ${Object.keys(BADGES).join(', ')}` });
    }

    const users = readJSON(usersPath);
    const gifterIdx = users.findIndex(u => u.armsoryID === gifterArmsoryID);
    const recipientIdx = users.findIndex(u => u.armsoryID === recipientArmsoryID);
    if (gifterIdx === -1) return res.status(404).json({ message: 'Gifter not found.' });
    if (recipientIdx === -1) return res.status(404).json({ message: 'Recipient not found.' });

    ensureUserFields(users[gifterIdx]);
    ensureUserFields(users[recipientIdx]);

    if ((users[gifterIdx]['credits points'] || 0) < badge.creditCost) {
        return res.status(400).json({
            message: `Not enough credits. ${badge.name} costs ${badge.creditCost} credits. You have ${users[gifterIdx]['credits points']} credits.`
        });
    }

    // Deduct credits from gifter
    users[gifterIdx]['credits points'] -= badge.creditCost;

    // Award badge count + pop points to recipient
    users[recipientIdx].badgeCount[badgeId] = (users[recipientIdx].badgeCount[badgeId] || 0) + 1;
    users[recipientIdx].popPoints = (users[recipientIdx].popPoints || 0) + badge.popPoints;

    writeJSON(usersPath, users);

    // Update session if gifter or recipient is logged in
    const session = readObjJSON(sessionPath);
    if (session.armsoryID === gifterArmsoryID) writeJSON(sessionPath, users[gifterIdx]);
    else if (session.armsoryID === recipientArmsoryID) writeJSON(sessionPath, users[recipientIdx]);

    return res.status(200).json({
        message: `${badge.name} gifted successfully!`,
        gifterCreditsRemaining: users[gifterIdx]['credits points'],
        recipientPopPoints: users[recipientIdx].popPoints,
        recipientBadgeCount: users[recipientIdx].badgeCount,
        badge
    });
};

// GET /api/users/ranked
const getRankedUsers = async (req, res) => {
    const users = readJSON(usersPath);
    const ranked = users
        .map(u => {
            ensureUserFields(u);
            return {
                armsoryID: u.armsoryID,
                username: u.username,
                profilePic: u.profilePic || '',
                popPoints: u.popPoints || 0,
                badgeCount: u.badgeCount || DEFAULT_BADGE_COUNT(),
                followers: (u.followers || []).length,
                subscriptionType: u.subscriptionType || 'free-tier',
            };
        })
        .sort((a, b) => b.popPoints - a.popPoints);
    return res.status(200).json(ranked);
};

// GET /api/users/badges/definitions
const getBadgeDefinitions = async (req, res) => {
    return res.status(200).json(Object.values(BADGES));
};

module.exports = {
    register,
    verifyOTP,
    login,
    logout,
    getSession,
    saveAddress,
    updateProfile,
    getPublicProfile,
    followUser,
    unfollowUser,
    sendDuoRequest,
    cancelDuoRequest,
    acceptDuoRequest,
    declineDuoRequest,
    breakDuo,
    giftBadge,
    getRankedUsers,
    getBadgeDefinitions
};
