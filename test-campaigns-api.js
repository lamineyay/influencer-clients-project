const mysql = require('mysql2/promise');

async function testAPI() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3308,
    user: 'root',
    password: '',
    database: 'influencer_platform'
  });

  console.log('Test du comptage via requête API...\n');

  // Simuler la requête de l'API
  const [campaigns] = await connection.execute(`
    SELECT c.*, u.name as client_name, u.email as client_email, u.avatar as client_avatar,
           u.created_at as client_created_at,
           cp.company as client_company, cp.industry as client_industry,
           cp.website as client_website, cp.description as client_description,
           COUNT(DISTINCT col.id) as applications_count
    FROM campaigns c
    JOIN users u ON c.client_id = u.id
    LEFT JOIN client_profiles cp ON u.id = cp.user_id
    LEFT JOIN collaborations col ON c.id = col.campaign_id
    WHERE c.status = 'active'
    GROUP BY c.id, u.id, cp.user_id
  `);

  console.log('Résultats:');
  campaigns.forEach(camp => {
    console.log(`  ${camp.title}: applications_count = ${camp.applications_count}`);
  });

  await connection.end();
}

testAPI().catch(console.error);
