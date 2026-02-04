// Types pour l'application marketplace influenceurs

export type UserRole = 'client' | 'influencer' | 'admin';

export type SocialPlatform = 'instagram' | 'tiktok' | 'youtube' | 'twitter' | 'linkedin';

export type CampaignStatus = 'draft' | 'active' | 'completed' | 'cancelled';

export type CollaborationStatus = 'pending' | 'accepted' | 'rejected' | 'completed';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  isActive: boolean;
}

export interface Client extends User {
  role: 'client';
  company?: string;
  industry?: string;
  website?: string;
  description?: string;
  location?: string;
}

export interface SocialAccount {
  platform: SocialPlatform;
  username: string;
  followers: number;
  url: string;
  verified: boolean;
}

export interface Influencer extends User {
  role: 'influencer';
  bio?: string;
  niches: string[];
  languages: string[];
  location?: string;
  socialAccounts: SocialAccount[];
  rating: number;
  reviewCount: number;
  isAvailable: boolean;
  pricing: {
    story: number;
    post: number;
    video: number;
    reel: number;
  };
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  clientId: string;
  client: Client;
  budget: {
    min: number;
    max: number;
  };
  platforms: SocialPlatform[];
  niches: string[];
  requirements: string[];
  deliverables: string[];
  deadline: string;
  status: CampaignStatus;
  createdAt: string;
  applicationsCount: number;
}

export interface Collaboration {
  id: string;
  campaignId: string;
  campaign: Campaign;
  influencerId: string;
  influencer: Influencer;
  client?: Client;
  status: CollaborationStatus;
  proposedPrice: number;
  message: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  participants: User[];
  lastMessage: Message;
  unreadCount: number;
}

export interface Review {
  id: string;
  reviewerId: string;
  reviewer: User & { company?: string };
  reviewedId: string;
  rating: number;
  comment: string;
  campaignId?: string;
  campaign?: { title: string };
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reporter: User;
  reportedId: string;
  reported: User;
  type: 'profile' | 'campaign' | 'message';
  reason: string;
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  createdAt: string;
}
