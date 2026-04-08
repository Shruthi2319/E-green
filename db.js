const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a database connection pool for better performance and promise support
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'egreen_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Immediate check to verify connectivity to XAMPP MySQL
(async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ CONNECTED TO MYSQL (XAMPP)');
        
        // Increase packet size for the session to allow large image uploads
        try {
            await connection.query('SET SESSION max_allowed_packet = 104857600'); // 100MB
            console.log('✅ MYSQL PACKET SIZE INCREASED FOR SESSION');
        } catch (e) {
            console.warn('⚠️ Could not set packet size: ' + e.message);
        }

        connection.release();
    } catch (err) {
        console.error('❌ DATABASE CONNECTION ERROR:', err.message);
        console.error('Check if XAMPP MySQL is running and database "egreen_db" exists.');
    }
})();

module.exports = pool;