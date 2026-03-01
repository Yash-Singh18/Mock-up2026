const fs = require('fs');
const path = require('path');

const requestsPath = path.join(__dirname, '../database/credit_requests.json');
const usersPath = path.join(__dirname, '../database/users.json');

const readJSON = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data || '[]');
    } catch { return []; }
};

const writeJSON = (filePath, data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 4));

const requestCredits = (req, res) => {
    const { armsoryID, username, amount } = req.body;

    if (!armsoryID || !username || !amount || amount <= 0) {
        return res.status(400).json({ message: "Valid armsoryID, username, and amount are required." });
    }

    const requests = readJSON(requestsPath);
    const newRequest = {
        requestID: `REQ-${Date.now()}`,
        armsoryID,
        username,
        amount: parseInt(amount),
        status: "pending",
        date: new Date().toISOString()
    };

    requests.push(newRequest);
    writeJSON(requestsPath, requests);

    return res.status(201).json({ message: "Credit request submitted successfully.", request: newRequest });
};

const getCreditRequests = (req, res) => {
    const requests = readJSON(requestsPath);
    return res.status(200).json(requests);
};

const resolveCreditRequest = (req, res) => {
    const { requestID } = req.params;
    const { status } = req.body; // 'approved' or 'declined'

    if (status !== 'approved' && status !== 'declined') {
        return res.status(400).json({ message: "Status must be 'approved' or 'declined'." });
    }

    const requests = readJSON(requestsPath);
    const reqIndex = requests.findIndex(r => r.requestID === requestID);

    if (reqIndex === -1) {
        return res.status(404).json({ message: "Credit request not found." });
    }

    if (requests[reqIndex].status !== 'pending') {
        return res.status(400).json({ message: `Request is already ${requests[reqIndex].status}.` });
    }

    requests[reqIndex].status = status;
    writeJSON(requestsPath, requests);

    if (status === 'approved') {
        const users = readJSON(usersPath);
        const userIndex = users.findIndex(u => u.armsoryID === requests[reqIndex].armsoryID);

        if (userIndex !== -1) {
            users[userIndex]["credits points"] += requests[reqIndex].amount;
            writeJSON(usersPath, users);

            // Note: Since Admin updates this, the user's local session will not reflect this 
            // until the user logs out and logs back in, OR fetches session again.
            // But we update session.json just in case they are the ONLY user on the backend.
            const sessionPath = path.join(__dirname, '../database/session.json');
            const currentSession = readJSON(sessionPath);
            if (!Array.isArray(currentSession) && currentSession.armsoryID === users[userIndex].armsoryID) {
                writeJSON(sessionPath, users[userIndex]);
            }
        }
    }

    return res.status(200).json({ message: `Credit request ${status}.`, request: requests[reqIndex] });
};

module.exports = {
    requestCredits,
    getCreditRequests,
    resolveCreditRequest
};
