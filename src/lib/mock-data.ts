// Données fictives pour l'application marketplace

import { Client, Influencer, Campaign, Message, Conversation, Review, Report, Collaboration } from './types';

// Clients fictifs
export const mockClients: Client[] = [
  {
    id: 'client-1',
    email: 'marie@beautybrand.com',
    name: 'Marie Dubois',
    role: 'client',
    avatar: '/avatars/client-1.jpg',
    createdAt: '2024-01-15',
    isActive: true,
    company: 'Beauty Brand Co',
    industry: 'Cosmétiques',
    website: 'https://beautybrand.com',
    description: 'Marque de cosmétiques naturels et éthiques',
    location: 'Paris, France'
  },
  {
    id: 'client-2',
    email: 'thomas@techstartup.io',
    name: 'Thomas Martin',
    role: 'client',
    avatar: '/avatars/client-2.jpg',
    createdAt: '2024-02-20',
    isActive: true,
    company: 'TechStartup',
    industry: 'Technologie',
    website: 'https://techstartup.io',
    description: 'Startup spécialisée dans les applications mobiles',
    location: 'Lyon, France'
  },
  {
    id: 'client-3',
    email: 'sarah@fashionhouse.fr',
    name: 'Sarah Johnson',
    role: 'client',
    avatar: '/avatars/client-3.jpg',
    createdAt: '2024-03-10',
    isActive: true,
    company: 'Fashion House',
    industry: 'Mode',
    website: 'https://fashionhouse.fr',
    description: 'Marque de prêt-à-porter haut de gamme',
    location: 'Marseille, France'
  }
];

// Influenceurs fictifs
export const mockInfluencers: Influencer[] = [
  {
    id: 'influencer-1',
    email: 'emma@gmail.com',
    name: 'Emma Laurent',
    role: 'influencer',
    avatar: '/avatars/influencer-1.jpg',
    createdAt: '2024-01-10',
    isActive: true,
    bio: 'Passionnée de beauté et lifestyle. Je partage mes découvertes et conseils avec ma communauté.',
    niches: ['Beauté', 'Lifestyle', 'Mode'],
    languages: ['Français', 'Anglais'],
    location: 'Paris, France',
    socialAccounts: [
      {
        platform: 'instagram',
        username: '@emma_beauty',
        followers: 125000,
        url: 'https://instagram.com/emma_beauty',
        verified: true
      },
      {
        platform: 'tiktok',
        username: '@emmalaurent',
        followers: 89000,
        url: 'https://tiktok.com/@emmalaurent',
        verified: false
      }
    ],
    rating: 4.8,
    reviewCount: 24,
    isAvailable: true,
    pricing: {
      story: 150,
      post: 300,
      video: 500,
      reel: 400
    }
  },
  {
    id: 'influencer-2',
    email: 'alex@gmail.com',
    name: 'Alex Moreau',
    role: 'influencer',
    avatar: '/avatars/influencer-2.jpg',
    createdAt: '2024-02-05',
    isActive: true,
    bio: 'Créateur de contenu tech et gaming. Reviews, tests et actualités du monde numérique.',
    niches: ['Technologie', 'Gaming', 'Reviews'],
    languages: ['Français', 'Anglais'],
    location: 'Toulouse, France',
    socialAccounts: [
      {
        platform: 'youtube',
        username: 'AlexTechReview',
        followers: 245000,
        url: 'https://youtube.com/AlexTechReview',
        verified: true
      },
      {
        platform: 'instagram',
        username: '@alexmoreau_tech',
        followers: 67000,
        url: 'https://instagram.com/alexmoreau_tech',
        verified: false
      }
    ],
    rating: 4.9,
    reviewCount: 31,
    isAvailable: true,
    pricing: {
      story: 100,
      post: 200,
      video: 800,
      reel: 300
    }
  },
  {
    id: 'influencer-3',
    email: 'julie@gmail.com',
    name: 'Julie Petit',
    role: 'influencer',
    avatar: '/avatars/influencer-3.jpg',
    createdAt: '2024-01-25',
    isActive: true,
    bio: 'Fitness coach et nutritionniste. Je vous aide à adopter un mode de vie sain et équilibré.',
    niches: ['Fitness', 'Nutrition', 'Bien-être'],
    languages: ['Français'],
    location: 'Nice, France',
    socialAccounts: [
      {
        platform: 'instagram',
        username: '@julie_fitness',
        followers: 198000,
        url: 'https://instagram.com/julie_fitness',
        verified: true
      },
      {
        platform: 'tiktok',
        username: '@juliepetit_fit',
        followers: 156000,
        url: 'https://tiktok.com/@juliepetit_fit',
        verified: true
      }
    ],
    rating: 4.7,
    reviewCount: 18,
    isAvailable: false,
    pricing: {
      story: 120,
      post: 250,
      video: 450,
      reel: 350
    }
  }
];

// Campagnes fictives
export const mockCampaigns: Campaign[] = [
  {
    id: 'campaign-1',
    title: 'Lancement nouvelle gamme rouge à lèvres',
    description: 'Nous lançons une nouvelle collection de rouges à lèvres longue tenue. Recherchons des influenceuses beauté pour présenter les produits à leur communauté.',
    clientId: 'client-1',
    client: mockClients[0],
    budget: { min: 500, max: 1500 },
    platforms: ['instagram', 'tiktok'],
    niches: ['Beauté', 'Mode'],
    requirements: [
      'Minimum 50k followers sur Instagram',
      'Engagement rate > 3%',
      'Audience majoritairement féminine'
    ],
    deliverables: [
      '1 post Instagram avec photos',
      '2 stories Instagram',
      '1 vidéo TikTok'
    ],
    deadline: '2024-04-15',
    status: 'active',
    createdAt: '2024-03-01',
    applicationsCount: 12
  },
  {
    id: 'campaign-2',
    title: 'Test nouvelle application mobile',
    description: 'Lancement d\'une app de productivité. Recherchons des créateurs tech pour des reviews authentiques.',
    clientId: 'client-2',
    client: mockClients[1],
    budget: { min: 800, max: 2000 },
    platforms: ['youtube', 'instagram'],
    niches: ['Technologie', 'Productivité'],
    requirements: [
      'Chaîne YouTube tech active',
      'Minimum 100k abonnés',
      'Contenu en français'
    ],
    deliverables: [
      '1 vidéo YouTube review (10-15min)',
      '3 stories Instagram',
      '1 post Instagram'
    ],
    deadline: '2024-04-30',
    status: 'active',
    createdAt: '2024-03-10',
    applicationsCount: 8
  },
  {
    id: 'campaign-3',
    title: 'Collection Printemps-Été 2024',
    description: 'Présentation de notre nouvelle collection de vêtements pour la saison printemps-été.',
    clientId: 'client-3',
    client: mockClients[2],
    budget: { min: 1000, max: 3000 },
    platforms: ['instagram'],
    niches: ['Mode', 'Lifestyle'],
    requirements: [
      'Style vestimentaire aligné avec la marque',
      'Minimum 80k followers Instagram',
      'Localisation France'
    ],
    deliverables: [
      '3 posts Instagram avec looks',
      '5 stories Instagram',
      '1 reel Instagram'
    ],
    deadline: '2024-04-20',
    status: 'active',
    createdAt: '2024-03-05',
    applicationsCount: 15
  }
];

// Messages fictifs
export const mockMessages: Message[] = [
  {
    id: 'msg-1',
    senderId: 'client-1',
    receiverId: 'influencer-1',
    content: 'Bonjour Emma, j\'ai vu votre profil et je pense que vous seriez parfaite pour notre campagne rouge à lèvres. Êtes-vous intéressée ?',
    timestamp: '2024-03-15T10:30:00Z',
    isRead: true
  },
  {
    id: 'msg-2',
    senderId: 'influencer-1',
    receiverId: 'client-1',
    content: 'Bonjour Marie ! Merci pour votre message. Je suis très intéressée par votre campagne. Pouvez-vous me donner plus de détails sur les produits ?',
    timestamp: '2024-03-15T14:20:00Z',
    isRead: true
  },
  {
    id: 'msg-3',
    senderId: 'client-1',
    receiverId: 'influencer-1',
    content: 'Bien sûr ! Il s\'agit de notre nouvelle gamme de 8 teintes de rouge à lèvres longue tenue. Je vous envoie le brief complet par email.',
    timestamp: '2024-03-15T16:45:00Z',
    isRead: false
  }
];

// Conversations fictives
export const mockConversations: Conversation[] = [
  {
    id: 'conv-1',
    participants: [mockClients[0], mockInfluencers[0]],
    lastMessage: mockMessages[2],
    unreadCount: 1
  },
  {
    id: 'conv-2',
    participants: [mockClients[1], mockInfluencers[1]],
    lastMessage: {
      id: 'msg-4',
      senderId: 'influencer-2',
      receiverId: 'client-2',
      content: 'Parfait, je vais tester l\'app cette semaine et préparer la vidéo.',
      timestamp: '2024-03-14T09:15:00Z',
      isRead: true
    },
    unreadCount: 0
  }
];

// Avis fictifs
export const mockReviews: Review[] = [
  {
    id: 'review-1',
    reviewerId: 'client-1',
    reviewer: { ...mockClients[0], company: mockClients[0].company },
    reviewedId: 'influencer-1',
    rating: 5,
    comment: 'Collaboration parfaite ! Emma a créé un contenu de qualité et respecté tous les délais.',
    campaignId: 'campaign-1',
    campaign: { title: 'Lancement nouvelle gamme rouge à lèvres' },
    createdAt: '2024-02-20'
  },
  {
    id: 'review-2',
    reviewerId: 'client-2',
    reviewer: { ...mockClients[1], company: mockClients[1].company },
    reviewedId: 'influencer-2',
    rating: 5,
    comment: 'Alex a fait une review très professionnelle de notre app. Excellent travail !',
    campaignId: 'campaign-2',
    campaign: { title: 'Test nouvelle application mobile' },
    createdAt: '2024-02-25'
  },
  {
    id: 'review-3',
    reviewerId: 'client-3',
    reviewer: { ...mockClients[2], company: mockClients[2].company },
    reviewedId: 'influencer-1',
    rating: 4,
    comment: 'Très bonne collaboration. Le contenu était de qualité, quelques ajustements mineurs demandés.',
    campaignId: 'campaign-3',
    campaign: { title: 'Collection Printemps-Été 2024' },
    createdAt: '2024-03-05'
  }
];

// Signalements fictifs
export const mockReports: Report[] = [
  {
    id: 'report-1',
    reporterId: 'influencer-1',
    reporter: mockInfluencers[0],
    reportedId: 'client-fake',
    reported: {
      id: 'client-fake',
      email: 'fake@spam.com',
      name: 'Fake Client',
      role: 'client',
      createdAt: '2024-03-01',
      isActive: false
    },
    type: 'profile',
    reason: 'Profil suspect',
    description: 'Ce client propose des collaborations non rémunérées et semble être un faux profil.',
    status: 'pending',
    createdAt: '2024-03-12'
  }
];

// Collaborations fictives
export const mockCollaborations: Collaboration[] = [
  {
    id: 'collab-1',
    campaignId: 'campaign-1',
    campaign: mockCampaigns[0],
    influencerId: 'influencer-1',
    influencer: mockInfluencers[0],
    client: mockClients[0],
    status: 'accepted',
    proposedPrice: 1200,
    message: 'Je suis très intéressée par cette collaboration. Voici ma proposition de prix pour les livrables demandés.',
    createdAt: '2024-03-02',
    updatedAt: '2024-03-05'
  },
  {
    id: 'collab-2',
    campaignId: 'campaign-2',
    campaign: mockCampaigns[1],
    influencerId: 'influencer-2',
    influencer: mockInfluencers[1],
    client: mockClients[1],
    status: 'pending',
    proposedPrice: 1500,
    message: 'Bonjour, votre app m\'intéresse beaucoup. Je peux faire une review détaillée sur ma chaîne.',
    createdAt: '2024-03-12',
    updatedAt: '2024-03-12'
  },
  {
    id: 'collab-3',
    campaignId: 'campaign-3',
    campaign: mockCampaigns[2],
    influencerId: 'influencer-1',
    influencer: mockInfluencers[0],
    client: mockClients[2],
    status: 'completed',
    proposedPrice: 2000,
    message: 'Collaboration terminée avec succès pour la collection printemps-été.',
    createdAt: '2024-02-15',
    updatedAt: '2024-03-01'
  }
];

// Niches disponibles
export const availableNiches = [
  'Beauté',
  'Mode',
  'Lifestyle',
  'Technologie',
  'Gaming',
  'Fitness',
  'Nutrition',
  'Voyage',
  'Cuisine',
  'DIY',
  'Parentalité',
  'Business',
  'Éducation',
  'Art',
  'Musique',
  'Sport',
  'Automobile',
  'Immobilier',
  'Finance'
];

// Industries disponibles
export const availableIndustries = [
  'Cosmétiques',
  'Mode',
  'Technologie',
  'Alimentation',
  'Santé',
  'Voyage',
  'Automobile',
  'Immobilier',
  'Finance',
  'Éducation',
  'Sport',
  'Divertissement',
  'E-commerce',
  'Services'
];
