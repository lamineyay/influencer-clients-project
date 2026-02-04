const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createAdmin() {
  let connection;
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3308,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'influencer_platform'
    });

    console.log('✅ Connected to database');

    // Hash password
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Insert or update admin user
    const [result] = await connection.execute(
      `INSERT INTO users (id, email, password, name, role, is_active, created_at) 
       VALUES (UUID(), ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE password = VALUES(password), role = VALUES(role), is_active = VALUES(is_active)`,
      ['admin@influmarket.com', hashedPassword, 'Admin User', 'admin', true]
    );

    console.log('✅ Admin user created/updated successfully!');
    console.log('');
    console.log('Admin credentials:');
    console.log('  Email: admin@influmarket.com');
    console.log('  Password: admin123');
    console.log('');
    console.log('You can now login at: http://localhost:3000/login');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createAdmin();
