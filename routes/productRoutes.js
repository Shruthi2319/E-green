const express = require('express');
const router = express.Router();
const { 
    getProducts, 
    addToCart, 
    getCart, 
    checkout, 
    getOrders, 
    submitPlant, 
    getSubmissions 
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/products', getProducts);
router.post('/cart/add', protect, addToCart);
router.get('/cart/:userId', protect, getCart);
router.post('/checkout', protect, checkout);
router.get('/admin/orders', protect, admin, getOrders);

// Supply Plant Endpoints
router.post('/supply', protect, submitPlant);
router.get('/submissions/:userId', protect, getSubmissions);

module.exports = router;
