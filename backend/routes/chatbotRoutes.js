/**
 * chatbotRoutes.js - Express Router for Chatbot API
 * Location: store/backend/routes/chatbotRoutes.js
 *
 * Mount in server.js with:
 *   const chatbotRoutes = require('./routes/chatbotRoutes');
 *   app.use('/api/chatbot', chatbotRoutes);
 */

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { processMessage } = require('../services/botLogic');

// ─── Session Validation Middleware ────────────────────────────────────────────

const SESSION_FILE = path.join(__dirname, '../database/session.json');

/**
 * requireAuth – checks that there is an active ArmsoryID in session.json.
 * Replace/extend this with your real session/JWT middleware as needed.
 */
function requireAuth(req, res, next) {
    try {
        const raw = fs.readFileSync(SESSION_FILE, 'utf8');
        const session = JSON.parse(raw || '{}');

        let armsoryID = null;

        if (Array.isArray(session)) {
            const active = session.find(s => s.active);
            armsoryID = active ? active.armsoryID : null;
        } else {
            armsoryID = session.armsoryID || null;
        }

        if (!armsoryID) {
            return res.status(401).json({
                error: 'Unauthorized. Please log in to use the chatbot.',
            });
        }

        req.armsoryID = armsoryID; // attach to request for downstream use
        next();
    } catch (err) {
        console.error('[ChatbotAuth] Session read error:', err.message);
        return res.status(401).json({ error: 'Unauthorized. Session could not be verified.' });
    }
}

// ─── In-Memory Conversation Store ────────────────────────────────────────────
// For production, replace with Redis or a database-backed store.

const conversationStore = new Map(); // armsoryID -> history[]

const MAX_HISTORY_TURNS = 20; // keep last 20 turns (40 messages) per session

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/chatbot/message
 * Body: { message: string }
 * Response: { reply: string }
 */
router.post('/message', requireAuth, async (req, res) => {
    const { message } = req.body;
    const armsoryID = req.armsoryID;

    if (!message || typeof message !== 'string' || message.trim() === '') {
        return res.status(400).json({ error: 'Message is required.' });
    }

    // Retrieve or initialise conversation history
    const history = conversationStore.get(armsoryID) || [];

    try {
        console.log(`[Chatbot] [${armsoryID}] User: ${message.slice(0, 80)}`);

        const { reply, updatedHistory, actionMetadata } = await processMessage(message.trim(), history);

        // Trim history if it grows too long
        const trimmed = updatedHistory.slice(-MAX_HISTORY_TURNS * 2);
        conversationStore.set(armsoryID, trimmed);

        console.log(`[Chatbot] [${armsoryID}] Bot: ${reply.slice(0, 80)}`);

        return res.status(200).json({ reply, actionMetadata });
    } catch (err) {
        console.error(`[Chatbot] Error for ${armsoryID}:`, err);

        if (err.message.includes('API_KEY_CHATBOT')) {
            return res.status(500).json({ error: 'Chatbot API key not configured.' });
        }

        if (err.status === 429 || (err.message && err.message.includes('429'))) {
            return res.status(429).json({
                error: 'We are currently experiencing heavy traffic (OpenRouter API Rate Limit). Please wait 30 seconds and try again.'
            });
        }

        return res.status(500).json({
            error: 'The chatbot encountered an error processing your query. Please try again.',
        });
    }
});

/**
 * DELETE /api/chatbot/history
 * Clears the conversation history for the current user.
 */
router.delete('/history', requireAuth, (req, res) => {
    conversationStore.delete(req.armsoryID);
    return res.status(200).json({ message: 'Conversation history cleared.' });
});

/**
 * GET /api/chatbot/health
 * Quick health-check for the chatbot service (no auth required).
 */
router.get('/health', (req, res) => {
    return res.status(200).json({ status: 'ok', service: 'chatbot' });
});

module.exports = router;    