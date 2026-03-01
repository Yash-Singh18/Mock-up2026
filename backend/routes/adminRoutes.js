const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.post('/credits/requests', adminController.requestCredits);
router.get('/credits/requests', adminController.getCreditRequests);
router.put('/credits/requests/:requestID', adminController.resolveCreditRequest);

module.exports = router;
