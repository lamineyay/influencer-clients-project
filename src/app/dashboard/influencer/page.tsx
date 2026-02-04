'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/ui/status-badge';
import { RatingStars } from '@/components/ui/rating-stars';
import { 
  Heart, 
  DollarSign, 
  Calendar,
  ArrowRight,
  Eye,
  Users,
  CheckCircle,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { statsApi, collaborationsApi, campaignsApi } from '@/lib/api';

export default function InfluencerDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [collaborations, setCollaborations] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return; // Wait for auth to load
    
    if (!user) {
      router.push('/login');
      return;
    }
    
    // Redirect if not influencer
    if (user.role !== 'influencer') {
      router.push('/dashboard/client');
      return;
    }
    
    loadData();
  }, [user, authLoading]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [statsRes, collabsRes, campaignsRes] = await Promise.all([
        statsApi.getInfluencerStats(),
        collaborationsApi.getMyCollaborations(),
        campaignsApi.getCampaigns({ limit: 10 })
      ]);
      
      if (statsRes.success) setStats(statsRes.data);
      
      const myCollabs = (collabsRes.data as any)?.collaborations || collabsRes.data || [];
      if (collabsRes.success) setCollaborations(myCollabs);
      
      // Filter out campaigns where user already has a collaboration
      if (campaignsRes.success) {
        const allCampaigns = (campaignsRes.data as any)?.campaigns || campaignsRes.data || [];
        const filteredCampaigns = allCampaigns.filter((campaign: any) => 
          !myCollabs.some((collab: any) => collab.campaignId === campaign.id)
        ).slice(0, 3);
        setCampaigns(filteredCampaigns);
      }
      
      // Log errors if any
      if (!statsRes.success) console.error('Stats error:', statsRes.message);
      if (!collabsRes.success) console.error('Collaborations error:', collabsRes.message);
      if (!campaignsRes.success) console.error('Campaigns error:', campaignsRes.message);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <DashboardLayout user={user}>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-8">
        {/* En-tête du dashboard */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Tableau de bord
            </h1>
            <p className="text-gray-600">
              Gérez vos collaborations et découvrez de nouvelles opportunités
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/profile/influencer">
                Modifier mon profil
              </Link>
            </Button>
            <Button asChild>
              <Link href="/feed">
                Voir les opportunités
              </Link>
            </Button>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Demandes en attente
              </CardTitle>
              <Heart className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.pendingOffers || 0}</div>
              <p className="text-xs text-gray-600">
                Nouvelles offres
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Collaborations actives
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.activeCollaborations || 0}</div>
              <p className="text-xs text-gray-600">
                En cours de réalisation
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Revenus ce mois
              </CardTitle>
              <DollarSign className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats?.monthlyEarnings || 0).toLocaleString()} DZD</div>
              <p className="text-xs text-gray-600">
                Total des gains mensuels
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Followers totaux
              </CardTitle>
              <Users className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats?.totalFollowers || 0).toLocaleString()}</div>
              <p className="text-xs text-gray-600">
                Sur toutes les plateformes
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Profil et évaluation */}
        <Card>
          <CardHeader>
            <CardTitle>Mon profil</CardTitle>
            <CardDescription>
              Votre visibilité et réputation sur la plateforme
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={user?.avatar || '/avatars/default.jpg'} />
                  <AvatarFallback>
                    {user?.name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg text-gray-900">{user?.name || 'Utilisateur'}</h3>
                  <p className="text-gray-600">Influenceur</p>
                  <Badge variant="default" className="mt-1">
                    Profil vérifié
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">Note moyenne</p>
                  <RatingStars rating={stats?.rating || 0} size="sm" />
                  <p className="text-xs text-gray-600">Basé sur {stats?.reviewCount || 0} avis</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Revenus totaux</p>
                  <p className="text-lg font-semibold text-green-600">{(stats?.totalEarnings || 0).toLocaleString()} DZD</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">Collaborations terminées</p>
                  <p className="text-lg font-semibold text-gray-900">{stats?.completedCollaborations || 0}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Collaborations actives</p>
                  <p className="text-lg font-semibold text-blue-600">{stats?.activeCollaborations || 0}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Mes Candidatures récentes */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Mes Candidatures</CardTitle>
                  <CardDescription>
                    Vos candidatures aux campagnes
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/collaborations">
                    Voir tout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {collaborations.slice(0, 3).length === 0 ? (
                  <p className="text-gray-600 text-center py-4">Aucune candidature récente</p>
                ) : (
                  collaborations.slice(0, 3).map((collaboration) => (
                  <div key={collaboration.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={collaboration.client?.avatar || '/avatars/default.jpg'} />
                          <AvatarFallback>
                            {collaboration.client?.name?.charAt(0) || 'C'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium">{collaboration.campaign?.title || 'Campagne'}</h4>
                          <p className="text-sm text-gray-600">{collaboration.client?.name || 'Client'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          <span>{collaboration.proposedPrice || 0} DZD</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(collaboration.createdAt).toLocaleDateString()}</span>
                        </div>
                        <StatusBadge status={collaboration.status} />
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/campaigns/${collaboration.campaign?.id || collaboration.campaignId}`}>
                        <Eye className="h-4 w-4 mr-1" />
                        Voir
                      </Link>
                    </Button>
                  </div>
                ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Opportunités suggérées */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Opportunités pour vous</CardTitle>
                  <CardDescription>
                    Campagnes qui correspondent à votre profil
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/feed">
                    Explorer
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {campaigns.length === 0 ? (
                  <p className="text-gray-600 text-center py-4">Aucune opportunité disponible</p>
                ) : (
                  campaigns.map((campaign) => (
                  <div key={campaign.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{campaign.title}</h4>
                          <StatusBadge status={campaign.status} />
                        </div>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={campaign.client?.avatar || '/avatars/default.jpg'} />
                            <AvatarFallback>
                              {campaign.client?.name?.charAt(0) || 'C'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-gray-600">{campaign.client?.name || 'Client'}</span>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        Nouveau
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {campaign.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          <span>{parseFloat(campaign.budgetMin || campaign.budget_min || 0).toLocaleString()} DZD - {parseFloat(campaign.budgetMax || campaign.budget_max || 0).toLocaleString()} DZD</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(campaign.deadline).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Button size="sm" asChild>
                        <Link href={`/campaigns/${campaign.id}`}>
                          Postuler
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))
                )}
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Button variant="outline" className="h-20 flex-col" asChild>
                <Link href="/dashboard/influencer/requests">
                  <Heart className="h-6 w-6 mb-2" />
                  Mes demandes
                </Link>
              </Button>
              <Button variant="outline" className="h-20 flex-col" asChild>
                <Link href="/feed">
                  <Eye className="h-6 w-6 mb-2" />
                  Voir les opportunités
                </Link>
              </Button>
              <Button variant="outline" className="h-20 flex-col" asChild>
                <Link href="/profile/influencer">
                  <Users className="h-6 w-6 mb-2" />
                  Mon profil
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
