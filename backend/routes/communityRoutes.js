const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/communityController');

// Static routes first to avoid conflicting with :productId
router.get('/all', getAllCommunities);
router.get('/mod-requests/all', getModRequests);
router.put('/mod-requests/:requestId', resolveModRequest);

// Global community (age-gated) — must come before /:productId
router.post('/global/join', joinGlobal);

// Community by product
router.get('/:productId', getCommunityByProductId);
router.post('/:productId/join', joinCommunity);
router.post('/:productId/chat', sendMessage);
router.get('/:productId/chats', getChats);
router.post('/:productId/mod-request', requestMod);
router.delete('/:productId/members/:armsoryID', kickMember);

module.exports = router;
