const db = require('./db');
require('dotenv').config();

const emailToPromote = 'sanjana@example.com'; // 👈 Change this to the user's email

(async () => {
    try {
        const [result] = await db.query('UPDATE users SET role = "admin" WHERE email = ?', [emailToPromote]);
        
        if (result.affectedRows > 0) {
            console.log(`✅ Success! ${emailToPromote} is now an ADMIN.`);
        } else {
            console.log(`❌ User with email "${emailToPromote}" not found.`);
        }
    } catch (err) {
        console.error('❌ Error updating user:', err.message);
    } finally {
        process.exit(0);
    }
})();
