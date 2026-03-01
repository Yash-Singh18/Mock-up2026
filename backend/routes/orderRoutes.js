const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.post('/', orderController.placeOrder);
router.get('/all', orderController.getAllOrders);
router.get('/:armsoryID', orderController.getUserOrders);
router.put('/:orderID/cancel', orderController.cancelOrder);
router.put('/:orderID/status', orderController.updateOrderStatus);

module.exports = router;
