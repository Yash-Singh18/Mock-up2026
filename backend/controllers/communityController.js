const fs = require('fs');
const path = require('path');

const communitiesPath = path.join(__dirname, '../database/communities.json');
const modRequestsPath = path.join(__dirname, '../database/mod_requests.json');
const usersPath = path.join(__dirname, '../database/users.json');
const sessionPath = path.join(__dirname, '../database/session.json');

const readJSON = (filePath) => {
    try {
        if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, '[]');
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data || '[]');
    } catch { return []; }
};

const writeJSON = (filePath, data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 4));

// Helper: resolve username from armsoryID
const resolveUsername = (armsoryID) => {
    const users = readJSON(usersPath);
    const user = users.find(u => u.armsoryID === armsoryID);
    return user ? user.username : 'Unknown Agent';
};

// GET /api/communities/:productId
const getCommunityByProductId = (req, res) => {
    const { productId } = req.params;
    const communities = readJSON(communitiesPath);
    const community = communities.find(c => c.productId === productId);

    if (!community) {
        return res.status(404).json({ message: 'Community not found for this product.' });
    }

    return res.status(200).json(community);
};

// POST /api/communities/:productId/join
const joinCommunity = (req, res) => {
    const { productId } = req.params;
    const { armsoryID } = req.body;

    if (!armsoryID) {
        return res.status(400).json({ message: 'armsoryID is required.' });
    }

    const communities = readJSON(communitiesPath);
    const idx = communities.findIndex(c => c.productId === productId);

    if (idx === -1) {
        return res.status(404).json({ message: 'Community not found.' });
    }

    if (communities[idx].members.includes(armsoryID)) {
        return res.status(400).json({ message: 'You are already a member of this community.' });
    }

    communities[idx].members.push(armsoryID);
    writeJSON(communitiesPath, communities);

    // Also update user's communities array
    const users = readJSON(usersPath);
    const userIdx = users.findIndex(u => u.armsoryID === armsoryID);
    if (userIdx !== -1) {
        if (!users[userIdx].communities) users[userIdx].communities = [];
        if (!users[userIdx].communities.includes(productId)) {
            users[userIdx].communities.push(productId);
            writeJSON(usersPath, users);
        }
        // Update session only if this user is the active session
        try {
            const session = JSON.parse(fs.readFileSync(sessionPath, 'utf8') || '{}');
            if (session.armsoryID === armsoryID) {
                writeJSON(sessionPath, users[userIdx]);
            }
        } catch { }
    }

    return res.status(200).json({ message: 'Joined community successfully.', community: communities[idx] });
};

// POST /api/communities/global/join  — age-gated join for Global community
const joinGlobal = (req, res) => {
    const { armsoryID } = req.body;

    if (!armsoryID) {
        return res.status(400).json({ message: 'armsoryID is required.' });
    }

    // Check user age
    const users = readJSON(usersPath);
    const userIdx = users.findIndex(u => u.armsoryID === armsoryID);

    if (userIdx === -1) {
        return res.status(404).json({ message: 'User not found.' });
    }

    const age = parseInt(users[userIdx].age || 0);
    if (age < 18) {
        return res.status(403).json({ message: 'You must be 18 or older to join the Global community.' });
    }

    const communities = readJSON(communitiesPath);
    const globalIdx = communities.findIndex(c => c.productId === 'global');

    if (globalIdx === -1) {
        return res.status(404).json({ message: 'Global community not found.' });
    }

    if (communities[globalIdx].members.includes(armsoryID)) {
        return res.status(400).json({ message: 'You are already a member of the Global community.' });
    }

    communities[globalIdx].members.push(armsoryID);
    writeJSON(communitiesPath, communities);

    if (!users[userIdx].communities) users[userIdx].communities = [];
    if (!users[userIdx].communities.includes('global')) {
        users[userIdx].communities.push('global');
        writeJSON(usersPath, users);
    }

    // Update session only if this user is the active session
    try {
        const session = JSON.parse(fs.readFileSync(sessionPath, 'utf8') || '{}');
        if (session.armsoryID === armsoryID) {
            writeJSON(sessionPath, users[userIdx]);
        }
    } catch { }

    return res.status(200).json({ message: 'Joined Global community!', community: communities[globalIdx] });
};

// POST /api/communities/:productId/chat
const sendMessage = (req, res) => {
    const { productId } = req.params;
    const { armsoryID, message } = req.body;

    if (!armsoryID || !message || !message.trim()) {
        return res.status(400).json({ message: 'armsoryID and message are required.' });
    }

    const communities = readJSON(communitiesPath);
    const idx = communities.findIndex(c => c.productId === productId);

    if (idx === -1) {
        return res.status(404).json({ message: 'Community not found.' });
    }

    if (!communities[idx].members.includes(armsoryID)) {
        return res.status(403).json({ message: 'You must join the community to send messages.' });
    }

    const chatEntry = {
        armsoryID,
        message: message.trim(),
        timestamp: new Date().toISOString()
    };

    communities[idx].chats.push(chatEntry);
    writeJSON(communitiesPath, communities);

    return res.status(201).json({ message: 'Message sent.', chat: chatEntry });
};

// GET /api/communities/:productId/chats?limit=10
const getChats = (req, res) => {
    const { productId } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    const communities = readJSON(communitiesPath);
    const community = communities.find(c => c.productId === productId);

    if (!community) {
        return res.status(404).json({ message: 'Community not found.' });
    }

    // Get last N chats
    const recentChats = community.chats.slice(-limit);

    // Resolve usernames
    const users = readJSON(usersPath);
    const enrichedChats = recentChats.map(chat => {
        const user = users.find(u => u.armsoryID === chat.armsoryID);
        return {
            ...chat,
            username: user ? user.username : 'Unknown Agent',
            profilePic: user ? (user.profilePic || '') : ''
        };
    });

    return res.status(200).json(enrichedChats);
};

// POST /api/communities/:productId/mod-request
const requestMod = (req, res) => {
    const { productId } = req.params;
    const { armsoryID, username } = req.body;

    if (!armsoryID) {
        return res.status(400).json({ message: 'armsoryID is required.' });
    }

    const communities = readJSON(communitiesPath);
    const community = communities.find(c => c.productId === productId);

    if (!community) {
        return res.status(404).json({ message: 'Community not found.' });
    }

    if (!community.members.includes(armsoryID)) {
        return res.status(403).json({ message: 'You must be a member to request mod status.' });
    }

    if (community.mods.includes(armsoryID)) {
        return res.status(400).json({ message: 'You are already a moderator.' });
    }

    const modRequests = readJSON(modRequestsPath);

    // Check if a pending request already exists
    const existing = modRequests.find(r => r.armsoryID === armsoryID && r.communityId === community.communityId && r.status === 'pending');
    if (existing) {
        return res.status(400).json({ message: 'You already have a pending mod request for this community.' });
    }

    const newRequest = {
        requestId: `MODREQ-${Date.now()}`,
        communityId: community.communityId,
        productId,
        productName: community.productName,
        armsoryID,
        username: username || resolveUsername(armsoryID),
        status: 'pending',
        date: new Date().toISOString()
    };

    modRequests.push(newRequest);
    writeJSON(modRequestsPath, modRequests);

    return res.status(201).json({ message: 'Mod request submitted.', request: newRequest });
};

// GET /api/communities/mod-requests/all
const getModRequests = (req, res) => {
    const modRequests = readJSON(modRequestsPath);
    return res.status(200).json(modRequests);
};

// PUT /api/communities/mod-requests/:requestId
const resolveModRequest = (req, res) => {
    const { requestId } = req.params;
    const { status } = req.body; // 'approved' or 'declined'

    if (status !== 'approved' && status !== 'declined') {
        return res.status(400).json({ message: "Status must be 'approved' or 'declined'." });
    }

    const modRequests = readJSON(modRequestsPath);
    const reqIdx = modRequests.findIndex(r => r.requestId === requestId);

    if (reqIdx === -1) {
        return res.status(404).json({ message: 'Mod request not found.' });
    }

    if (modRequests[reqIdx].status !== 'pending') {
        return res.status(400).json({ message: `Request is already ${modRequests[reqIdx].status}.` });
    }

    modRequests[reqIdx].status = status;
    writeJSON(modRequestsPath, modRequests);

    if (status === 'approved') {
        // Add user to mods array in the community
        const communities = readJSON(communitiesPath);
        const comIdx = communities.findIndex(c => c.communityId === modRequests[reqIdx].communityId);
        if (comIdx !== -1 && !communities[comIdx].mods.includes(modRequests[reqIdx].armsoryID)) {
            communities[comIdx].mods.push(modRequests[reqIdx].armsoryID);
            writeJSON(communitiesPath, communities);
        }
    }

    return res.status(200).json({ message: `Mod request ${status}.`, request: modRequests[reqIdx] });
};

// GET /api/communities/all
const getAllCommunities = (req, res) => {
    const communities = readJSON(communitiesPath);
    // Separate Global from the rest; sort the rest by member count
    const global = communities.find(c => c.productId === 'global');
    const others = communities
        .filter(c => c.productId !== 'global')
        .sort((a, b) => (b.members?.length || 0) - (a.members?.length || 0));

    const sorted = global ? [global, ...others] : others;
    return res.status(200).json(sorted);
};

// DELETE /api/communities/:productId/members/:armsoryID  (mod only)
const kickMember = (req, res) => {
    const { productId, armsoryID } = req.params;
    const { modArmsoryID } = req.body;

    if (!modArmsoryID) return res.status(400).json({ message: 'modArmsoryID required.' });

    const communities = readJSON(communitiesPath);
    const idx = communities.findIndex(c => c.productId === productId);

    if (idx === -1) return res.status(404).json({ message: 'Community not found.' });

    if (!communities[idx].mods.includes(modArmsoryID)) {
        return res.status(403).json({ message: 'Only moderators can kick members.' });
    }

    if (communities[idx].mods.includes(armsoryID)) {
        return res.status(403).json({ message: 'Cannot kick a moderator.' });
    }

    communities[idx].members = communities[idx].members.filter(m => m !== armsoryID);
    writeJSON(communitiesPath, communities);

    // Also remove from user's communities list
    const usersPath2 = path.join(__dirname, '../database/users.json');
    try {
        const users = JSON.parse(require('fs').readFileSync(usersPath2, 'utf8') || '[]');
        const userIdx = users.findIndex(u => u.armsoryID === armsoryID);
        if (userIdx !== -1 && users[userIdx].communities) {
            users[userIdx].communities = users[userIdx].communities.filter(c => c !== productId);
            require('fs').writeFileSync(usersPath2, JSON.stringify(users, null, 4));
        }
    } catch (e) { /* ignore */ }

    return res.status(200).json({ message: 'Member kicked.', community: communities[idx] });
};

module.exports = {
    getCommunityByProductId,
    joinCommunity,
    joinGlobal,
    sendMessage,
    getChats,
    requestMod,
    getModRequests,
    resolveModRequest,
    getAllCommunities,
    kickMember
};
