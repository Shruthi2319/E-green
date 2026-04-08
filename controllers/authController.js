const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user
exports.signup = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length > 0) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [result] = await db.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword]);
        const newUser = { id: result.insertId, name, email, role: 'user' };

        res.status(201).json({ ...newUser, token: generateToken(newUser.id, newUser.role) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auth user & get token
exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                id: user.id, name: user.name, email: user.email, role: user.role,
                token: generateToken(user.id, user.role)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user profile
exports.getProfile = async (req, res) => {
    try {
        console.log("🔍 FETCHING PROFILE FOR ID:", req.user ? req.user.id : "NO USER OBJECT");
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "No ID found in token. Please logout and login again." });
        }

        const [rows] = await db.query('SELECT id, name, email, role, age, gender, address FROM users WHERE id = ?', [req.user.id]);
        
        if (rows.length > 0) {
            const [addresses] = await db.query('SELECT * FROM saved_addresses WHERE user_id = ?', [req.user.id]);
            const [orders] = await db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
            res.json({ ...rows[0], savedAddresses: addresses || [], orderHistory: orders || [] });
        } else {
            console.error(`❌ USER NOT FOUND FOR ID: ${req.user.id}`);
            res.status(404).json({ message: 'User not found in system. Please register again.' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile
exports.updateProfile = async (req, res) => {
    const { name, age, gender, address } = req.body;
    try {
        console.log(`👤 UPDATING PROFILE FOR USER: ${req.user.id}`);
        // Only update fields that are provided
        await db.query(`
            UPDATE users 
            SET name = COALESCE(?, name), 
                age = COALESCE(?, age), 
                gender = COALESCE(?, gender), 
                address = COALESCE(?, address) 
            WHERE id = ?`, 
            [name || null, age || null, gender || null, address || null, req.user.id]
        );
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error("❌ PROFILE UPDATE ERROR:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a new address for user
exports.addAddress = async (req, res) => {
    const { address } = req.body;
    try {
        console.log(`📍 ADDING NEW ADDRESS FOR USER: ${req.user.id}`);
        await db.query('INSERT INTO saved_addresses (user_id, address) VALUES (?, ?)', [req.user.id, address]);
        res.status(201).json({ message: 'Address saved successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Cancel an order
exports.cancelOrder = async (req, res) => {
    const { orderId } = req.params;
    try {
        console.log(`🚫 CANCELLING ORDER: ${orderId} FOR USER: ${req.user.id}`);
        // Only allow cancelling if order belongs to user and is still 'Pending'
        const [result] = await db.query('UPDATE orders SET status = "Cancelled" WHERE id = ? AND user_id = ? AND status = "Pending"', [orderId, req.user.id]);
        
        if (result.affectedRows > 0) {
            res.json({ message: 'Order cancelled successfully' });
        } else {
            res.status(400).json({ message: 'Order cannot be cancelled. It might be already processed or does not belong to you.' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users (admin)
exports.getUsers = async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role, age, gender FROM users');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get admin dashboard stats
exports.getAdminStats = async (req, res) => {
    try {
        const [userCount] = await db.query('SELECT COUNT(*) as count FROM users');
        const [productCount] = await db.query('SELECT COUNT(*) as count FROM products');
        const [orderCount] = await db.query('SELECT COUNT(*) as count FROM orders');
        const [totalRevenue] = await db.query('SELECT SUM(total_amount) as total FROM orders');
        const [recentOrders] = await db.query('SELECT o.*, u.name as user_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 5');

        res.json({
            users: userCount[0].count,
            products: productCount[0].count,
            orders: orderCount[0].count,
            revenue: totalRevenue[0].total || 0,
            recentOrders
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
