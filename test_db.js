const db = require('./db');
(async () => {
    try {
        console.log("Testing queries...");
        const userId = 1; // dummy
        const [rows] = await db.query('SELECT id, name, email, role, age, gender, address FROM users LIMIT 1');
        console.log("Users:", rows);
        const [addresses] = await db.query('SELECT * FROM saved_addresses LIMIT 1');
        console.log("Addresses:", addresses);
        const [orders] = await db.query('SELECT * FROM orders LIMIT 1');
        console.log("Orders:", orders);
        console.log("✅ ALL QUERIES PASSED");
        process.exit(0);
    } catch (e) {
        console.error("❌ QUERY FAILED:", e.message);
        process.exit(1);
    }
})();
