'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/ui/status-badge';
import { SocialPlatformIcon } from '@/components/ui/social-platform-icon';
import { 
  TrendingUp, 
  Users, 
  Eye, 
  Plus,
  ArrowRight,
  Calendar,
  DollarSign
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { statsApi, campaignsApi, usersApi } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function ClientDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [myCampaigns, setMyCampaigns] = useState<any[]>([]);
  const [suggestedInfluencers, setSuggestedInfluencers] = useState<any[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && user.role !== 'client') {
      router.push('/dashboard/influencer');
      return;
    }

    if (user) {
      loadDashboardData();
    }
  }, [user, authLoading, router]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Load client stats
      const statsResponse = await statsApi.getClientStats();
      console.log('Stats response:', statsResponse);
      if (statsResponse.success) {
        console.log('Total budget:', statsResponse.data.totalBudget, 'Type:', typeof statsResponse.data.totalBudget);
        setDashboardStats(statsResponse.data);
      }

      // Load my campaigns
      const campaignsResponse = await campaignsApi.getMyCampaigns({ limit: 3 });
      if (campaignsResponse.success) {
        setMyCampaigns(campaignsResponse.data?.campaigns || campaignsResponse.data || []);
      }

      // Load suggested influencers
      const influencersResponse = await usersApi.getInfluencers({ limit: 4 });
      if (influencersResponse.success) {
        setSuggestedInfluencers(influencersResponse.data?.influencers || influencersResponse.data || []);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <DashboardLayout user={user}>
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      ) : (
        <div className="space-y-8">
        {/* En-tête du dashboard */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Tableau de bord
            </h1>
            <p className="text-gray-600">
              Gérez vos campagnes et trouvez les meilleurs influenceurs
            </p>
          </div>
          <Button asChild>
            <Link href="/campaigns/create">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle campagne
            </Link>
          </Button>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Campagnes actives
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardStats?.activeCampaigns || 0}</div>
              <p className="text-xs text-gray-600">
                {dashboardStats?.change || '+0 ce mois-ci'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Budget total
              </CardTitle>
              <DollarSign className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(parseFloat(dashboardStats?.totalBudget) || 0).toLocaleString()} DZD</div>
              <p className="text-xs text-gray-600">
                +15% vs mois dernier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Vues totales
              </CardTitle>
              <Eye className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(dashboardStats?.totalViews || 0).toLocaleString()}</div>
              <p className="text-xs text-gray-600">
                +8% cette semaine
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Taux d&apos;engagement
              </CardTitle>
              <Users className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardStats?.engagementRate || 0}%</div>
              <p className="text-xs text-gray-600">
                +0.3% vs moyenne
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Mes dernières campagnes */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Mes dernières campagnes</CardTitle>
                  <CardDescription>
                    Suivez l&apos;état de vos campagnes en cours
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard/client/campaigns">
                    Voir tout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myCampaigns.map((campaign) => (
                  <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{campaign.title}</h4>
                        <StatusBadge status={campaign.status} />
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          <span>{campaign.budgetMin || campaign.budget_min || 0} DZD - {campaign.budgetMax || campaign.budget_max || 0} DZD</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          <span>{parseInt(campaign.applicationsCount || campaign.applications_count || 0)} candidatures</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(campaign.deadline).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {(campaign.platforms || []).map((platform: string) => (
                          <Badge key={platform} variant="secondary" className="text-xs">
                            {platform}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/campaigns/${campaign.id}`}>
                        Voir
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Suggestions d'influenceurs */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Influenceurs suggérés</CardTitle>
                  <CardDescription>
                    Découvrez des créateurs qui pourraient vous intéresser
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/influencers">
                    Explorer
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {suggestedInfluencers.map((influencer) => (
                  <div key={influencer.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={influencer.avatar || '/avatars/default.jpg'} />
                        <AvatarFallback>
                          {influencer.name?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{influencer.name}</h4>
                          {influencer.isAvailable && (
                            <Badge variant="default" className="text-xs">
                              Disponible
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span>{(influencer.niches || []).join(', ')}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          {(influencer.socialAccounts || []).slice(0, 2).map((account: any) => (
                            <div key={account.platform} className="flex items-center gap-1 text-xs text-gray-600">
                              <SocialPlatformIcon platform={account.platform} size="sm" />
                              <span>{account.followers.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/influencers/${influencer.id}`}>
                          Voir profil
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions rapides */}
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
            <CardDescription>
              Accédez rapidement aux fonctionnalités principales
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button variant="outline" className="h-20 flex-col bg-white hover:bg-gray-50 border-gray-200 text-gray-700 hover:text-gray-900" asChild>
                <Link href="/campaigns/create">
                  <Plus className="h-6 w-6 mb-2 text-blue-600" />
                  Créer une campagne
                </Link>
              </Button>
              <Button variant="outline" className="h-20 flex-col bg-white hover:bg-gray-50 border-gray-200 text-gray-700 hover:text-gray-900" asChild>
                <Link href="/feed">
                  <Users className="h-6 w-6 mb-2 text-green-600" />
                  Trouver des influenceurs
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      )}
    </DashboardLayout>
  );
}
