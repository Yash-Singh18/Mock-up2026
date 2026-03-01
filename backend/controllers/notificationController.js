const fs = require('fs');
const path = require('path');

const notificationsPath = path.join(__dirname, '../database/notifications.json');

const readJSON = (filePath) => {
    try {
        if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, '[]');
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data || '[]');
    } catch { return []; }
};

const writeJSON = (filePath, data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 4));

// GET /api/notifications/:armsoryID
const getNotifications = (req, res) => {
    const { armsoryID } = req.params;
    if (!armsoryID) return res.status(400).json({ message: 'armsoryID required.' });

    const notifications = readJSON(notificationsPath);
    const userNotifs = notifications
        .filter(n => n.recipientArmsoryID === armsoryID)
        .reverse(); // newest first

    return res.status(200).json(userNotifs);
};

// PUT /api/notifications/:armsoryID/read-all
const markAllRead = (req, res) => {
    const { armsoryID } = req.params;
    if (!armsoryID) return res.status(400).json({ message: 'armsoryID required.' });

    const notifications = readJSON(notificationsPath);
    let changed = false;
    notifications.forEach(n => {
        if (n.recipientArmsoryID === armsoryID && !n.read) {
            n.read = true;
            changed = true;
        }
    });

    if (changed) writeJSON(notificationsPath, notifications);
    return res.status(200).json({ message: 'All notifications marked as read.' });
};

// GET /api/notifications/:armsoryID/unread-count
const getUnreadCount = (req, res) => {
    const { armsoryID } = req.params;
    if (!armsoryID) return res.status(400).json({ message: 'armsoryID required.' });

    const notifications = readJSON(notificationsPath);
    const count = notifications.filter(n => n.recipientArmsoryID === armsoryID && !n.read).length;
    return res.status(200).json({ count });
};

// Internal helper — called from userController when someone follows a user
const createFollowNotification = (recipientArmsoryID, fromArmsoryID, fromUsername) => {
    try {
        const notifications = readJSON(notificationsPath);
        const entry = {
            notificationId: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            recipientArmsoryID,
            type: 'follow',
            fromArmsoryID,
            fromUsername,
            message: `${fromUsername} started following you`,
            read: false,
            timestamp: new Date().toISOString()
        };
        notifications.push(entry);
        writeJSON(notificationsPath, notifications);
    } catch (e) {
        console.error('Failed to create follow notification:', e.message);
    }
};

module.exports = {
    getNotifications,
    markAllRead,
    getUnreadCount,
    createFollowNotification
};
