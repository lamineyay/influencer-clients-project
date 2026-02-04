'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RatingStars } from '@/components/ui/rating-stars';
import { 
  Users, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Target,
  BarChart3,
  PieChart,
  Activity,
  UserPlus,
  Briefcase,
  Star
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { adminApi } from '@/lib/api';

export default function AdminAnalyticsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      loadAnalytics();
    }
  }, [authLoading]);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      const response = await adminApi.getAnalytics();
      if (response.success && response.data) {
        setAnalytics(response.data);
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const currentUser = user || {
    name: 'Admin',
    role: 'admin' as const,
    avatar: '/avatars/admin.jpg'
  };

  if (isLoading) {
    return (
      <DashboardLayout user={currentUser}>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">Chargement des analytics...</div>
        </div>
      </DashboardLayout>
    );
  }

  const analyticsData = analytics || {
    totalUsers: 0,
    usersChange: 0,
    totalInfluencers: 0,
    totalClients: 0,
    activeCampaigns: 0,
    campaignsChange: 0,
    totalVolume: 0,
    volumeChange: 0,
    averageEngagement: 0,
    engagementChange: 0,
    totalRevenue: 0,
    revenueChange: 0,
    completedCollaborations: 0,
    collaborationsChange: 0,
    monthlyUsers: [],
    topInfluencers: [],
    topClients: [],
    nicheDistribution: [],
    platformDistribution: []
  };

  return (
    <DashboardLayout user={currentUser}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Plateforme</h1>
          <p className="text-gray-600">Vue d&apos;ensemble des performances de la plateforme</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Utilisateurs totaux</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(analyticsData?.totalUsers || 0).toLocaleString()}</div>
              <div className="flex items-center text-xs text-green-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{analyticsData?.usersChange || 0}% ce mois
              </div>
              <div className="mt-2 text-xs text-gray-700">
                {analyticsData?.totalInfluencers || 0} influenceurs • {analyticsData?.totalClients || 0} clients
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Campagnes actives</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData?.activeCampaigns || 0}</div>
              <div className="flex items-center text-xs text-green-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{analyticsData?.campaignsChange || 0}% vs mois dernier
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Volume total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(parseFloat(analyticsData?.totalVolume) || 0).toLocaleString()} DZD</div>
              <div className="flex items-center text-xs text-green-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{analyticsData?.volumeChange || 0}% vs mois dernier
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Collaborations</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData?.completedCollaborations || 0}</div>
              <div className="flex items-center text-xs text-green-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{analyticsData?.collaborationsChange || 0}% vs mois dernier
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* User Growth Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Croissance des utilisateurs
              </CardTitle>
              <CardDescription>Nouveaux inscrits par mois</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between h-48 gap-4">
                {(analyticsData?.monthlyUsers || []).map((data, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full flex flex-col gap-1">
                      <div 
                        className="w-full bg-purple-500 rounded-t"
                        style={{ height: `${data.influencers}px` }}
                      />
                      <div 
                        className="w-full bg-blue-500 rounded-t"
                        style={{ height: `${data.clients * 2}px` }}
                      />
                    </div>
                    <span className="text-sm text-gray-700">{data.month}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded" />
                  <span className="text-sm text-gray-700">Influenceurs</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded" />
                  <span className="text-sm text-gray-700">Clients</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Influencers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Top Influenceurs
              </CardTitle>
              <CardDescription>Les mieux notés de la plateforme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(analyticsData?.topInfluencers || []).map((influencer, index) => (
                  <div key={influencer.id} className="flex items-center gap-4 p-3 bg-gray-900 rounded-lg">
                    <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={influencer.avatar} />
                      <AvatarFallback>
                        {influencer.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium text-white">{influencer.name}</p>
                      <div className="flex items-center gap-2">
                        <RatingStars rating={influencer.rating} size="xs" />
                        <span className="text-xs text-gray-300">({influencer.reviewCount} avis)</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex gap-1">
                        {(influencer?.niches || []).slice(0, 2).map(niche => (
                          <Badge key={niche} variant="outline" className="text-xs">
                            {niche}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
