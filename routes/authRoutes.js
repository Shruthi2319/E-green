const express = require('express');
const router = express.Router();
const { 
    signup, 
    login, 
    getUsers, 
    getProfile, 
    updateProfile, 
    getAdminStats,
    addAddress,
    cancelOrder
} = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/signup', signup);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/address', protect, addAddress);
router.put('/orders/cancel/:orderId', protect, cancelOrder);
router.get('/debug/token', protect, (req, res) => res.json(req.user));

// Admin Routes
router.get('/admin/users', protect, admin, getUsers);
router.get('/admin/stats', protect, admin, getAdminStats);

module.exports = router;
