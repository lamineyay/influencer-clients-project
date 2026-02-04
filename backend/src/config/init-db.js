const mysql = require('mysql2/promise');
require('dotenv').config();

const initDatabase = async () => {
  let connection;
  
  try {
    // Connect without database first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3308,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    console.log('🔌 Connected to MySQL server');

    // Create database if not exists
    const dbName = process.env.DB_NAME || 'influencer_platform';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`📦 Database '${dbName}' created or already exists`);

    // Use the database
    await connection.query(`USE \`${dbName}\``);

    // Create tables
    const tables = [
      // Users table
      `CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role ENUM('client', 'influencer', 'admin') NOT NULL,
        avatar VARCHAR(500),
        is_active BOOLEAN DEFAULT TRUE,
        email_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role)
      )`,

      // Client profiles table
      `CREATE TABLE IF NOT EXISTS client_profiles (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL UNIQUE,
        company VARCHAR(255),
        industry VARCHAR(100),
        website VARCHAR(500),
        description TEXT,
        location VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`,

      // Influencer profiles table
      `CREATE TABLE IF NOT EXISTS influencer_profiles (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL UNIQUE,
        bio TEXT,
        location VARCHAR(255),
        rating DECIMAL(3,2) DEFAULT 0.00,
        review_count INT DEFAULT 0,
        is_available BOOLEAN DEFAULT TRUE,
        price_story DECIMAL(10,2) DEFAULT 0.00,
        price_post DECIMAL(10,2) DEFAULT 0.00,
        price_video DECIMAL(10,2) DEFAULT 0.00,
        price_reel DECIMAL(10,2) DEFAULT 0.00,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`,

      // Influencer niches (many-to-many)
      `CREATE TABLE IF NOT EXISTS influencer_niches (
        id VARCHAR(36) PRIMARY KEY,
        influencer_id VARCHAR(36) NOT NULL,
        niche VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (influencer_id) REFERENCES influencer_profiles(id) ON DELETE CASCADE,
        UNIQUE KEY unique_influencer_niche (influencer_id, niche)
      )`,

      // Influencer languages (many-to-many)
      `CREATE TABLE IF NOT EXISTS influencer_languages (
        id VARCHAR(36) PRIMARY KEY,
        influencer_id VARCHAR(36) NOT NULL,
        language VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (influencer_id) REFERENCES influencer_profiles(id) ON DELETE CASCADE,
        UNIQUE KEY unique_influencer_language (influencer_id, language)
      )`,

      // Social accounts table
      `CREATE TABLE IF NOT EXISTS social_accounts (
        id VARCHAR(36) PRIMARY KEY,
        influencer_id VARCHAR(36) NOT NULL,
        platform ENUM('instagram', 'tiktok', 'youtube', 'twitter', 'linkedin') NOT NULL,
        username VARCHAR(255) NOT NULL,
        followers INT DEFAULT 0,
        url VARCHAR(500),
        is_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (influencer_id) REFERENCES influencer_profiles(id) ON DELETE CASCADE,
        UNIQUE KEY unique_platform_account (influencer_id, platform)
      )`,

      // Campaigns table
      `CREATE TABLE IF NOT EXISTS campaigns (
        id VARCHAR(36) PRIMARY KEY,
        client_id VARCHAR(36) NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        budget_min DECIMAL(10,2) DEFAULT 0.00,
        budget_max DECIMAL(10,2) DEFAULT 0.00,
        deadline DATE,
        status ENUM('draft', 'active', 'completed', 'cancelled') DEFAULT 'draft',
        applications_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_status (status),
        INDEX idx_client (client_id)
      )`,

      // Campaign platforms (many-to-many)
      `CREATE TABLE IF NOT EXISTS campaign_platforms (
        id VARCHAR(36) PRIMARY KEY,
        campaign_id VARCHAR(36) NOT NULL,
        platform ENUM('instagram', 'tiktok', 'youtube', 'twitter', 'linkedin') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
        UNIQUE KEY unique_campaign_platform (campaign_id, platform)
      )`,

      // Campaign niches (many-to-many)
      `CREATE TABLE IF NOT EXISTS campaign_niches (
        id VARCHAR(36) PRIMARY KEY,
        campaign_id VARCHAR(36) NOT NULL,
        niche VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
        UNIQUE KEY unique_campaign_niche (campaign_id, niche)
      )`,

      // Campaign requirements
      `CREATE TABLE IF NOT EXISTS campaign_requirements (
        id VARCHAR(36) PRIMARY KEY,
        campaign_id VARCHAR(36) NOT NULL,
        requirement TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
      )`,

      // Campaign deliverables
      `CREATE TABLE IF NOT EXISTS campaign_deliverables (
        id VARCHAR(36) PRIMARY KEY,
        campaign_id VARCHAR(36) NOT NULL,
        deliverable TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
      )`,

      // Collaborations table
      `CREATE TABLE IF NOT EXISTS collaborations (
        id VARCHAR(36) PRIMARY KEY,
        campaign_id VARCHAR(36) NOT NULL,
        influencer_id VARCHAR(36) NOT NULL,
        status ENUM('pending', 'accepted', 'rejected', 'completed') DEFAULT 'pending',
        proposed_price DECIMAL(10,2) DEFAULT 0.00,
        message TEXT,
        completed_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
        FOREIGN KEY (influencer_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_campaign_influencer (campaign_id, influencer_id),
        INDEX idx_status (status)
      )`,

      // Reviews table
      `CREATE TABLE IF NOT EXISTS reviews (
        id VARCHAR(36) PRIMARY KEY,
        reviewer_id VARCHAR(36) NOT NULL,
        reviewed_id VARCHAR(36) NOT NULL,
        campaign_id VARCHAR(36),
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (reviewed_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,
        INDEX idx_reviewed (reviewed_id)
      )`,

      // Reports table
      `CREATE TABLE IF NOT EXISTS reports (
        id VARCHAR(36) PRIMARY KEY,
        reporter_id VARCHAR(36) NOT NULL,
        reported_id VARCHAR(36) NOT NULL,
        type ENUM('profile', 'campaign', 'message') NOT NULL,
        reason VARCHAR(255) NOT NULL,
        description TEXT,
        status ENUM('pending', 'reviewed', 'resolved', 'dismissed') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (reported_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_status (status)
      )`,

      // Notifications table
      `CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        type ENUM('offer', 'collaboration', 'review', 'system', 'message') NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT,
        is_read BOOLEAN DEFAULT FALSE,
        related_id VARCHAR(36),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_read (user_id, is_read)
      )`,

      // Password reset tokens
      `CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        token VARCHAR(255) NOT NULL UNIQUE,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`,

      // Email verification tokens
      `CREATE TABLE IF NOT EXISTS email_verification_tokens (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        token VARCHAR(255) NOT NULL UNIQUE,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`
    ];

    // Execute each table creation
    for (const tableSQL of tables) {
      await connection.query(tableSQL);
    }

    console.log('✅ All tables created successfully');

    // Insert default admin user
    const bcrypt = require('bcryptjs');
    const { v4: uuidv4 } = require('uuid');
    
    const adminId = uuidv4();
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    // Check if admin exists
    const [existingAdmin] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      ['admin@influmarket.com']
    );

    if (existingAdmin.length === 0) {
      await connection.query(
        `INSERT INTO users (id, email, password, name, role, is_active, email_verified)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [adminId, 'admin@influmarket.com', hashedPassword, 'Admin InfluMarket', 'admin', true, true]
      );
      console.log('👤 Default admin user created (admin@influmarket.com / admin123)');
    } else {
      console.log('👤 Admin user already exists');
    }

    console.log('\n🎉 Database initialization completed successfully!\n');

  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run if called directly
if (require.main === module) {
  initDatabase();
}

module.exports = { initDatabase };
