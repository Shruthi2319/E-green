const db = require('../db');

// @desc    Fetch all products
// @route   GET /api/products
exports.getProducts = async (req, res) => {
    try {
        const [products] = await db.query('SELECT * FROM products');
        res.json(products);
    } catch (error) {
        console.error("❌ GET PRODUCTS ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add product to cart
// @route   POST /api/cart/add
exports.addToCart = async (req, res) => {
    const { userId, productId, quantity } = req.body;
    try {
        const [rows] = await db.query('SELECT * FROM cart WHERE user_id = ? AND product_id = ?', [userId, productId]);
        if (rows.length > 0) {
            await db.query('UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?', [quantity, userId, productId]);
        } else {
            await db.query('INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)', [userId, productId, quantity]);
        }
        res.status(201).json({ message: 'Product added to cart' });
    } catch (error) {
        console.error("❌ ADD TO CART ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get cart items for a user
// @route   GET /api/cart/:userId
exports.getCart = async (req, res) => {
    const { userId } = req.params;
    try {
        const [cartItems] = await db.query('SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.image FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?', [userId]);
        res.json(cartItems);
    } catch (error) {
        console.error("❌ GET CART ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Checkout and create order
// @route   POST /api/checkout
exports.checkout = async (req, res) => {
    const { userId, totalAmount, address, customerName, customerPhone, cartItems } = req.body;
    try {
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            const [orderResult] = await connection.query(
                'INSERT INTO orders (user_id, customer_name, customer_phone, total_amount, address, status, created_at) VALUES (?, ?, ?, ?, ?, "Pending", NOW())', 
                [userId, customerName, customerPhone, totalAmount, address]
            );
            const orderId = orderResult.insertId;

            for (const item of cartItems) {
                const productId = item.product_id || null;
                await connection.query(
                    'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                    [orderId, productId, item.quantity || 1, item.price]
                );
                // Only update stock for DB-linked products
                if (productId) {
                    await connection.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity || 1, productId]);
                }
            }

            await connection.query('DELETE FROM cart WHERE user_id = ?', [userId]);

            await connection.commit();
            res.status(201).json({ message: 'Order placed successfully', orderId });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error("❌ CHECKOUT ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Submit a plant for supply (Updates store automatically)
// @route   POST /api/supply
exports.submitPlant = async (req, res) => {
    const { userId, plantName, category, price, stock, description, image } = req.body;
    try {
        // Start transaction for atomic store update
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // 1. Record the submission in history
            const [result] = await connection.query(
                'INSERT INTO plant_submissions (user_id, plant_name, category, price, stock, description, image, status) VALUES (?, ?, ?, ?, ?, ?, ?, "approved")',
                [userId, plantName, category, price, stock, description, image]
            );

            // 2. Check if the product already exists in the store by name
            const [existing] = await connection.query('SELECT * FROM products WHERE name = ?', [plantName]);

            if (existing.length > 0) {
                // UPDATE EXISTING PRODUCT (Add stock)
                await connection.query(
                    'UPDATE products SET stock = stock + ?, price = ?, image = ? WHERE id = ?',
                    [stock, price, image, existing[0].id]
                );
                console.log(`✅ Updated existing plant "${plantName}" with new stock.`);
            } else {
                // CREATE NEW PRODUCT
                await connection.query(
                    'INSERT INTO products (name, price, image, stock, category) VALUES (?, ?, ?, ?, ?)',
                    [plantName, price, image, stock, category]
                );
                console.log(`✅ Created new plant "${plantName}" in store.`);
            }

            await connection.commit();
            res.status(201).json({ message: 'Plant supplied successfully! It is now available in the store.', submissionId: result.insertId });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error("❌ SUBMIT PLANT ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all plant submissions for a user
// @route   GET /api/submissions/:userId
exports.getSubmissions = async (req, res) => {
    const { userId } = req.params;
    try {
        const [submissions] = await db.query('SELECT * FROM plant_submissions WHERE user_id = ? ORDER BY created_at DESC', [userId]);
        res.json(submissions);
    } catch (error) {
        console.error("❌ GET SUBMISSIONS ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all orders (admin)
// @route   GET /api/admin/orders
exports.getOrders = async (req, res) => {
    try {
        const [orders] = await db.query('SELECT o.*, u.name as user_name FROM orders o JOIN users u ON o.user_id = u.id');
        res.json(orders);
    } catch (error) {
        console.error("❌ GET ORDERS ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};
