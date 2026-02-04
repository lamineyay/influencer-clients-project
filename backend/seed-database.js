require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('./src/config/database');

async function seedDatabase() {
  console.log('🌱 Seeding database with sample data...\n');

  try {
    // Clear existing sample data
    console.log('Clearing existing sample data...');
    await pool.query('DELETE FROM users WHERE email IN (?, ?, ?, ?, ?)', [
      'marie@beautybrand.com', 'emma@gmail.com', 'lucas@gmail.com', 
      'sarah@fashionhouse.fr', 'sophie@gmail.com'
    ]);
    console.log('✅ Cleared existing data\n');

    // Create sample users
    const users = [
      {
        id: uuidv4(),
        email: 'marie@beautybrand.com',
        password: await bcrypt.hash('demo123', 10),
        name: 'Marie Dubois',
        role: 'client',
        avatar: '/avatars/marie.jpg'
      },
      {
        id: uuidv4(),
        email: 'emma@gmail.com',
        password: await bcrypt.hash('demo123', 10),
        name: 'Emma Laurent',
        role: 'influencer',
        avatar: '/avatars/emma.jpg'
      },
      {
        id: uuidv4(),
        email: 'lucas@gmail.com',
        password: await bcrypt.hash('demo123', 10),
        name: 'Lucas Martin',
        role: 'influencer',
        avatar: '/avatars/lucas.jpg'
      },
      {
        id: uuidv4(),
        email: 'sarah@fashionhouse.fr',
        password: await bcrypt.hash('demo123', 10),
        name: 'Sarah Johnson',
        role: 'client',
        avatar: '/avatars/sarah.jpg'
      },
      {
        id: uuidv4(),
        email: 'sophie@gmail.com',
        password: await bcrypt.hash('demo123', 10),
        name: 'Sophie Bernard',
        role: 'influencer',
        avatar: '/avatars/sophie.jpg'
      }
    ];

    console.log('Creating users...');
    for (const user of users) {
      await pool.query(
        `INSERT INTO users (id, email, password, name, role, avatar, is_active, email_verified, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, TRUE, TRUE, NOW())`,
        [user.id, user.email, user.password, user.name, user.role, user.avatar]
      );
    }
    console.log(`✅ Created ${users.length} users\n`);

    // Create client profiles
    const clientProfiles = [
      {
        id: uuidv4(),
        userId: users[0].id, // Marie
        company: 'Beauty Brand Co',
        industry: 'Cosmétiques',
        website: 'https://beautybrand.com',
        description: 'Marque de cosmétiques naturels et bio',
        location: 'Paris, France'
      },
      {
        id: uuidv4(),
        userId: users[3].id, // Sarah
        company: 'Fashion House',
        industry: 'Mode',
        website: 'https://fashionhouse.fr',
        description: 'Marque de prêt-à-porter haut de gamme',
        location: 'Lyon, France'
      }
    ];

    console.log('Creating client profiles...');
    for (const profile of clientProfiles) {
      await pool.query(
        `INSERT INTO client_profiles (id, user_id, company, industry, website, description, location)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [profile.id, profile.userId, profile.company, profile.industry, profile.website, profile.description, profile.location]
      );
    }
    console.log(`✅ Created ${clientProfiles.length} client profiles\n`);

    // Create influencer profiles
    const influencerProfiles = [
      {
        id: uuidv4(),
        userId: users[1].id, // Emma
        bio: 'Passionnée de beauté et lifestyle. J\'adore partager mes découvertes avec ma communauté.',
        location: 'Paris, France',
        rating: 4.8,
        reviewCount: 24,
        isAvailable: true,
        priceStory: 150,
        pricePost: 500,
        priceVideo: 800,
        priceReel: 600
      },
      {
        id: uuidv4(),
        userId: users[2].id, // Lucas
        bio: 'Tech reviewer et gamer. Je teste et partage mon avis sur les derniers gadgets.',
        location: 'Lyon, France',
        rating: 4.6,
        reviewCount: 18,
        isAvailable: true,
        priceStory: 100,
        pricePost: 400,
        priceVideo: 700,
        priceReel: 500
      },
      {
        id: uuidv4(),
        userId: users[4].id, // Sophie
        bio: 'Fitness et nutrition. Je partage mes routines et recettes healthy.',
        location: 'Marseille, France',
        rating: 4.9,
        reviewCount: 32,
        isAvailable: true,
        priceStory: 120,
        pricePost: 450,
        priceVideo: 750,
        priceReel: 550
      }
    ];

    console.log('Creating influencer profiles...');
    for (const profile of influencerProfiles) {
      await pool.query(
        `INSERT INTO influencer_profiles (id, user_id, bio, location, rating, review_count, is_available, price_story, price_post, price_video, price_reel)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [profile.id, profile.userId, profile.bio, profile.location, profile.rating, profile.reviewCount, profile.isAvailable, profile.priceStory, profile.pricePost, profile.priceVideo, profile.priceReel]
      );
    }
    console.log(`✅ Created ${influencerProfiles.length} influencer profiles\n`);

    // Add social accounts for influencers
    const socialAccounts = [
      { influencerId: influencerProfiles[0].id, platform: 'instagram', username: '@emmalaurent', followers: 125000, url: 'https://instagram.com/emmalaurent', isVerified: true },
      { influencerId: influencerProfiles[0].id, platform: 'tiktok', username: '@emma_beauty', followers: 89000, url: 'https://tiktok.com/@emma_beauty', isVerified: true },
      { influencerId: influencerProfiles[1].id, platform: 'youtube', username: 'LucasTech', followers: 250000, url: 'https://youtube.com/@lucastech', isVerified: true },
      { influencerId: influencerProfiles[1].id, platform: 'instagram', username: '@lucasmartin', followers: 95000, url: 'https://instagram.com/lucasmartin', isVerified: false },
      { influencerId: influencerProfiles[2].id, platform: 'instagram', username: '@sophiefitness', followers: 180000, url: 'https://instagram.com/sophiefitness', isVerified: true },
      { influencerId: influencerProfiles[2].id, platform: 'youtube', username: 'SophieFit', followers: 150000, url: 'https://youtube.com/@sophiefit', isVerified: true }
    ];

    console.log('Adding social accounts...');
    for (const account of socialAccounts) {
      await pool.query(
        `INSERT INTO social_accounts (id, influencer_id, platform, username, followers, url, is_verified)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), account.influencerId, account.platform, account.username, account.followers, account.url, account.isVerified]
      );
    }
    console.log(`✅ Created ${socialAccounts.length} social accounts\n`);

    // Add niches for influencers
    const niches = [
      { influencerId: influencerProfiles[0].id, niche: 'Beauté' },
      { influencerId: influencerProfiles[0].id, niche: 'Lifestyle' },
      { influencerId: influencerProfiles[1].id, niche: 'Technologie' },
      { influencerId: influencerProfiles[1].id, niche: 'Gaming' },
      { influencerId: influencerProfiles[2].id, niche: 'Fitness' },
      { influencerId: influencerProfiles[2].id, niche: 'Nutrition' }
    ];

    console.log('Adding influencer niches...');
    for (const niche of niches) {
      await pool.query(
        `INSERT INTO influencer_niches (id, influencer_id, niche)
         VALUES (?, ?, ?)`,
        [uuidv4(), niche.influencerId, niche.niche]
      );
    }
    console.log(`✅ Created ${niches.length} niche associations\n`);

    // Create campaigns
    const campaigns = [
      {
        id: uuidv4(),
        clientId: users[0].id, // Marie
        title: 'Lancement Nouvelle Collection Été',
        description: 'Nous lançons notre nouvelle collection de cosmétiques pour l\'été. Recherchons des influenceurs beauté pour promouvoir nos produits.',
        budgetMin: 500,
        budgetMax: 2000,
        deadline: '2025-07-15',
        status: 'active'
      },
      {
        id: uuidv4(),
        clientId: users[3].id, // Sarah
        title: 'Campagne Automne-Hiver 2025',
        description: 'Promotion de notre nouvelle ligne de vêtements pour la saison automne-hiver.',
        budgetMin: 1000,
        budgetMax: 3000,
        deadline: '2025-09-30',
        status: 'active'
      },
      {
        id: uuidv4(),
        clientId: users[0].id, // Marie
        title: 'Challenge #GlowUp',
        description: 'Challenge beauté sur TikTok et Instagram pour promouvoir notre gamme de soins.',
        budgetMin: 800,
        budgetMax: 2500,
        deadline: '2025-08-20',
        status: 'active'
      }
    ];

    console.log('Creating campaigns...');
    for (const campaign of campaigns) {
      await pool.query(
        `INSERT INTO campaigns (id, client_id, title, description, budget_min, budget_max, deadline, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [campaign.id, campaign.clientId, campaign.title, campaign.description, campaign.budgetMin, campaign.budgetMax, campaign.deadline, campaign.status]
      );
    }
    console.log(`✅ Created ${campaigns.length} campaigns\n`);

    // Add platforms and niches to campaigns
    const campaignDetails = [
      { campaignId: campaigns[0].id, platforms: ['instagram', 'tiktok'], niches: ['Beauté', 'Lifestyle'], requirements: ['Taux d\'engagement > 3%', 'Audience France'], deliverables: ['2 posts Instagram', '3 stories'] },
      { campaignId: campaigns[1].id, platforms: ['instagram', 'youtube'], niches: ['Mode', 'Lifestyle'], requirements: ['Minimum 50k followers', 'Style élégant'], deliverables: ['1 vidéo YouTube', '2 posts Instagram'] },
      { campaignId: campaigns[2].id, platforms: ['tiktok', 'instagram'], niches: ['Beauté'], requirements: ['Présence TikTok active', 'Créativité'], deliverables: ['3 vidéos TikTok', '5 stories Instagram'] }
    ];

    console.log('Adding campaign details...');
    for (const detail of campaignDetails) {
      for (const platform of detail.platforms) {
        await pool.query(
          `INSERT INTO campaign_platforms (id, campaign_id, platform) VALUES (?, ?, ?)`,
          [uuidv4(), detail.campaignId, platform]
        );
      }
      for (const niche of detail.niches) {
        await pool.query(
          `INSERT INTO campaign_niches (id, campaign_id, niche) VALUES (?, ?, ?)`,
          [uuidv4(), detail.campaignId, niche]
        );
      }
      for (const req of detail.requirements) {
        await pool.query(
          `INSERT INTO campaign_requirements (id, campaign_id, requirement) VALUES (?, ?, ?)`,
          [uuidv4(), detail.campaignId, req]
        );
      }
      for (const del of detail.deliverables) {
        await pool.query(
          `INSERT INTO campaign_deliverables (id, campaign_id, deliverable) VALUES (?, ?, ?)`,
          [uuidv4(), detail.campaignId, del]
        );
      }
    }
    console.log('✅ Added campaign details\n');

    // Create collaborations
    const collaborations = [
      {
        id: uuidv4(),
        campaignId: campaigns[0].id,
        influencerId: users[1].id, // Emma
        status: 'pending',
        proposedPrice: 1500,
        message: 'Je serais ravie de collaborer sur ce projet ! Mon audience correspond parfaitement à votre cible.'
      },
      {
        id: uuidv4(),
        campaignId: campaigns[1].id,
        influencerId: users[4].id, // Sophie
        status: 'accepted',
        proposedPrice: 2000,
        message: 'Intéressée par cette collaboration. Je peux créer du contenu authentique pour votre marque.'
      }
    ];

    console.log('Creating collaborations...');
    for (const collab of collaborations) {
      await pool.query(
        `INSERT INTO collaborations (id, campaign_id, influencer_id, status, proposed_price, message, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [collab.id, collab.campaignId, collab.influencerId, collab.status, collab.proposedPrice, collab.message]
      );
    }
    console.log(`✅ Created ${collaborations.length} collaborations\n`);

    // Create reviews
    const reviews = [
      {
        reviewerId: users[0].id, // Marie
        reviewedId: users[1].id, // Emma
        campaignId: campaigns[0].id,
        rating: 5,
        comment: 'Excellente collaboration ! Emma a créé du contenu de qualité et respecté tous les délais.'
      },
      {
        reviewerId: users[3].id, // Sarah
        reviewedId: users[4].id, // Sophie
        campaignId: campaigns[1].id,
        rating: 5,
        comment: 'Très professionnelle et créative. Les résultats ont dépassé nos attentes !'
      }
    ];

    console.log('Creating reviews...');
    for (const review of reviews) {
      await pool.query(
        `INSERT INTO reviews (id, reviewer_id, reviewed_id, campaign_id, rating, comment, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [uuidv4(), review.reviewerId, review.reviewedId, review.campaignId, review.rating, review.comment]
      );
    }
    console.log(`✅ Created ${reviews.length} reviews\n`);

    console.log('🎉 Database seeding completed successfully!\n');
    console.log('Sample accounts:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Client:');
    console.log('  Email: marie@beautybrand.com');
    console.log('  Password: demo123');
    console.log('');
    console.log('Influencer:');
    console.log('  Email: emma@gmail.com');
    console.log('  Password: demo123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
