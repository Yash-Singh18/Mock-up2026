const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.post('/register', userController.register);
router.post('/verify', userController.verifyOTP);
router.post('/login', userController.login);
router.post('/logout', userController.logout);
router.get('/session', userController.getSession);
router.put('/addresses', userController.saveAddress);

// Profile
router.put('/profile', userController.updateProfile);
router.get('/profile/:armsoryID', userController.getPublicProfile);

// Social graph
router.post('/follow', userController.followUser);
router.post('/unfollow', userController.unfollowUser);

// Dynamic Duo
router.post('/duo-request', userController.sendDuoRequest);
router.delete('/duo-request', userController.cancelDuoRequest);
router.put('/duo-request/accept', userController.acceptDuoRequest);
router.put('/duo-request/decline', userController.declineDuoRequest);
router.delete('/duo', userController.breakDuo);

// Badge Gifting & Ranking
router.post('/gift-badge', userController.giftBadge);
router.get('/ranked', userController.getRankedUsers);
router.get('/badges/definitions', userController.getBadgeDefinitions);

module.exports = router;
