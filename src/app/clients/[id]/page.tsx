'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Mail,
  Building2,
  Globe,
  ArrowLeft,
  Briefcase,
  Calendar,
  Target,
  Lock
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { campaignsApi } from '@/lib/api';

export default function ClientDetailPage() {
  const { user, isLoading: authLoading } = useAuth();
  const params = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push('/login');
      return;
    }

    loadProfile();
  }, [user, authLoading, params.id]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      // Get client info through their campaigns
      const campaignsResponse = await campaignsApi.getCampaigns({ page: 1, limit: 100 });
      
      if (campaignsResponse.success && campaignsResponse.data) {
        const allCampaigns = campaignsResponse.data.campaigns || [];
        // Filter campaigns by this client
        const clientCampaigns = allCampaigns.filter((c: any) => 
          c.clientId === params.id || c.client?.id === params.id
        );
        
        setCampaigns(clientCampaigns);
        
        // Extract client info from first campaign
        if (clientCampaigns.length > 0 && clientCampaigns[0].client) {
          const client = clientCampaigns[0].client;
          setProfile({
            id: client.id,
            name: client.name || 'Client',
            email: client.email || '',
            avatar: client.avatar || '',
            company: client.companyName || client.company || '',
            description: client.companyDescription || client.description || '',
            industry: client.industry || '',
            website: client.website || '',
            createdAt: client.createdAt || client.created_at || ''
          });
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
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

  if (!profile) {
    return (
      <DashboardLayout user={user}>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Profil non trouvé</h2>
          <Button onClick={() => router.back()} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Button>
          
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile.avatar} />
              <AvatarFallback className="text-2xl">
                {profile.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'C'}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{profile.name}</h1>
              {profile.company && (
                <p className="text-xl text-gray-600 mt-1">{profile.company}</p>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge variant="secondary">Client</Badge>
                {profile.industry && <Badge variant="outline">{profile.industry}</Badge>}
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            {profile.description && (
              <Card>
                <CardHeader>
                  <CardTitle>À propos</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap">{profile.description}</p>
                </CardContent>
              </Card>
            )}

            {/* Active Campaigns */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Campagnes actives
                </CardTitle>
                <CardDescription>
                  Les campagnes actuellement publiées par ce client
                </CardDescription>
              </CardHeader>
              <CardContent>
                {campaigns.filter(c => c.status === 'active').length > 0 ? (
                  <div className="space-y-4">
                    {campaigns
                      .filter(c => c.status === 'active')
                      .slice(0, 5)
                      .map((campaign) => (
                        <div
                          key={campaign.id}
                          className="p-4 border rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
                          onClick={() => router.push(`/campaigns/${campaign.id}`)}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900">{campaign.title}</h3>
                              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                {campaign.description}
                              </p>
                              <div className="flex flex-wrap gap-2 mt-2">
                                {campaign.platforms?.map((platform: string) => (
                                  <Badge key={platform} variant="secondary" className="text-xs">
                                    {platform}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div className="text-right ml-4">
                              <p className="text-lg font-bold text-blue-600">
                                {typeof campaign.budget === 'object' 
                                  ? (campaign.budget?.min || campaign.budget?.max || 0) 
                                  : (campaign.budget || 0).toLocaleString()} DZD
                              </p>
                              <Badge variant="outline" className="mt-1">
                                {campaign.status}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    {campaigns.filter(c => c.status === 'active').length > 5 && (
                      <Button variant="outline" className="w-full">
                        Voir toutes les campagnes ({campaigns.filter(c => c.status === 'active').length})
                      </Button>
                    )}
                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-8">
                    Aucune campagne active pour le moment
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle>Informations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile.email ? (
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-sm font-medium">{profile.email}</p>
                    </div>
                  </div>
                ) : profile.contactInfoHidden ? (
                  <div className="flex items-center gap-3 text-gray-500">
                    <Lock className="h-5 w-5" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-sm font-medium">Caché sans collaboration</p>
                    </div>
                  </div>
                ) : null}

                {profile.company && (
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Entreprise</p>
                      <p className="text-sm font-medium">{profile.company}</p>
                    </div>
                  </div>
                )}

                {profile.website && (
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Site web</p>
                      <a 
                        href={profile.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-blue-600 hover:underline"
                      >
                        {profile.website}
                      </a>
                    </div>
                  </div>
                )}

                {profile.createdAt && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Membre depuis</p>
                      <p className="text-sm font-medium">
                        {new Date(profile.createdAt).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long'
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-600">Campagnes totales</span>
                  </div>
                  <span className="font-semibold">{campaigns.length}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-600">Campagnes actives</span>
                  </div>
                  <span className="font-semibold text-green-600">
                    {campaigns.filter(c => c.status === 'active').length}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-gray-600" />
                    <span className="text-sm text-gray-600">Campagnes terminées</span>
                  </div>
                  <span className="font-semibold text-gray-600">
                    {campaigns.filter(c => c.status === 'completed').length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
