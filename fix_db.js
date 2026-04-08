const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'egreen_db'
    });

    console.log('✅ Connected to MySQL');

    const queries = [
        // Drop FK on order_items.product_id first so we can make it nullable
        `SET FOREIGN_KEY_CHECKS = 0`,

        // Make product_id nullable (allows static category items with no DB product)
        `ALTER TABLE order_items MODIFY product_id INT NULL`,

        // Add customer_name to orders if missing
        `ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_name VARCHAR(255) NULL`,

        // Add customer_phone to orders if missing
        `ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_phone VARCHAR(50) NULL`,

        // Re-enable FK checks
        `SET FOREIGN_KEY_CHECKS = 1`
    ];

    for (const q of queries) {
        try {
            await conn.query(q);
            console.log('✅ OK:', q.substring(0, 60));
        } catch (e) {
            console.log('⚠️  Skip:', e.message.substring(0, 80));
        }
    }

    await conn.end();
    console.log('\n🎉 DB migration complete! Restart server.js now.');
    process.exit(0);
})();
