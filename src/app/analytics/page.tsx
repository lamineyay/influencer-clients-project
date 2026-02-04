'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown,
  Eye,
  Users,
  DollarSign,
  Target,
  BarChart3,
  PieChart
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { statsApi } from '@/lib/api';

export default function AnalyticsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push('/login');
      return;
    }
    
    loadAnalytics();
  }, [user, authLoading, router]);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      if (user?.role === 'client') {
        const response = await statsApi.getClientStats();
        if (response.success && response.data) {
          setAnalyticsData(response.data);
        }
      } else if (user?.role === 'influencer') {
        const response = await statsApi.getInfluencerStats();
        if (response.success && response.data) {
          setAnalyticsData(response.data);
        }
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoading || !user) {
    return (
      <DashboardLayout user={user}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytiques</h1>
          <p className="text-gray-600">Suivez les performances de vos {user.role === 'client' ? 'campagnes' : 'collaborations'}</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {user.role === 'client' ? (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Campagnes actives</CardTitle>
                  <Target className="h-4 w-4 text-white-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analyticsData?.activeCampaigns || 0}</div>
                  <p className="text-xs text-white-foreground">Campagnes en cours</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Budget total</CardTitle>
                  <DollarSign className="h-4 w-4 text-white-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{(analyticsData?.totalBudget || 0).toLocaleString()} DZD</div>
                  <p className="text-xs text-white-foreground">Sur toutes les campagnes</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Candidatures</CardTitle>
                  <Users className="h-4 w-4 text-white-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analyticsData?.totalApplications || 0}</div>
                  <p className="text-xs text-white-foreground">{analyticsData?.pendingApplications || 0} en attente</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Collaborations</CardTitle>
                  <Target className="h-4 w-4 text-white-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analyticsData?.completedCollaborations || 0}</div>
                  <p className="text-xs text-white-foreground">Terminées avec succès</p>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Collaborations actives</CardTitle>
                  <Target className="h-4 w-4 text-white-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analyticsData?.activeCollaborations || 0}</div>
                  <p className="text-xs text-white-foreground">En cours</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
                  <DollarSign className="h-4 w-4 text-white-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{(analyticsData?.totalEarnings || 0).toLocaleString()} DZD</div>
                  <p className="text-xs text-white-foreground">Tous les temps</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
                  <Target className="h-4 w-4 text-white-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analyticsData?.averageRating || '0.0'}</div>
                  <p className="text-xs text-white-foreground">Sur {analyticsData?.totalReviews || 0} avis</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Candidatures</CardTitle>
                  <Users className="h-4 w-4 text-white-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analyticsData?.pendingCollaborations || 0}</div>
                  <p className="text-xs text-white-foreground">En attente de réponse</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Campaign Performance or Recent Collaborations */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                {user.role === 'client' ? 'Campagnes récentes' : 'Collaborations récentes'}
              </CardTitle>
              <CardDescription>
                {user.role === 'client' ? 'Vos dernières campagnes publiées' : 'Vos dernières collaborations'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData?.recentCampaigns && analyticsData.recentCampaigns.length > 0 ? (
                  analyticsData.recentCampaigns.slice(0, 5).map((campaign: any, index: number) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{campaign.title}</span>
                        <Badge variant="outline" className='text-gray-700'>{campaign.status}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-700">Budget:</span>
                          <span className="ml-2 font-medium">
                            {parseFloat(campaign.budget_min || campaign.budgetMin || 0).toLocaleString()} DZD - {parseFloat(campaign.budget_max || campaign.budgetMax || 0).toLocaleString()} DZD
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-700">Candidatures:</span>
                          <span className="ml-2 font-medium">{campaign.applications_count || campaign.applicationsCount || 0}</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-900 py-4">Aucune donnée disponible</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Summary Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Résumé
              </CardTitle>
              <CardDescription>
                Vue d&apos;ensemble de votre activité
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {user.role === 'client' ? (
                  <>
                    <div className="flex items-center justify-between py-2 border-b">
                      <span className="text-gray-600">Total campagnes</span>
                      <span className="font-semibold">{analyticsData?.activeCampaigns || 0}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b">
                      <span className="text-gray-600">Budget investi</span>
                      <span className="font-semibold">{(analyticsData?.totalBudget || 0).toLocaleString()} DZD</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b">
                      <span className="text-gray-600">Candidatures reçues</span>
                      <span className="font-semibold">{analyticsData?.totalApplications || 0}</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-gray-600">Taux d&apos;acceptation</span>
                      <span className="font-semibold">
                        {analyticsData?.totalApplications > 0 
                          ? Math.round((analyticsData?.completedCollaborations / analyticsData?.totalApplications) * 100) 
                          : 0}%
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between py-2 border-b">
                      <span className="text-gray-600">Collaborations actives</span>
                      <span className="font-semibold">{analyticsData?.activeCollaborations || 0}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b">
                      <span className="text-gray-600">Revenus totaux</span>
                      <span className="font-semibold">{(analyticsData?.totalEarnings || 0).toLocaleString()} DZD</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b">
                      <span className="text-gray-600">Note moyenne</span>
                      <span className="font-semibold">{analyticsData?.averageRating || '0.0'} / 5</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-gray-600">Taux de succès</span>
                      <span className="font-semibold">
                        {analyticsData?.completedCollaborations > 0 
                          ? Math.round((analyticsData?.completedCollaborations / (analyticsData?.activeCollaborations + analyticsData?.completedCollaborations)) * 100) 
                          : 0}%
                      </span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
