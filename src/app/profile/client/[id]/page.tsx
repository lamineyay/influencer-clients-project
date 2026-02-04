'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/auth-context';
import { 
  Building2, 
  Mail, 
  Globe, 
  MapPin,
  Calendar,
  Target,
  ArrowLeft,
  Flag
} from 'lucide-react';
import { campaignsApi } from '@/lib/api';
import { ReportModal } from '@/components/ui/report-modal';

export default function ClientProfileViewPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;
  
  const [clientData, setClientData] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchClientData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch campaigns which include client info
        const campaignsResponse = await campaignsApi.getCampaigns({ page: 1, limit: 100 });
        if (campaignsResponse.success && campaignsResponse.data) {
          const allCampaigns = campaignsResponse.data.campaigns || [];
          // Filter campaigns by this client
          const clientCampaigns = allCampaigns.filter((c: any) => c.clientId === clientId || c.client?.id === clientId);
          setCampaigns(clientCampaigns);
          
          // Extract client info from first campaign
          if (clientCampaigns.length > 0 && clientCampaigns[0].client) {
            const client = clientCampaigns[0].client;
            // Ensure we have all client fields
            setClientData({
              id: client.id,
              name: client.name || 'Client',
              email: client.email || '',
              avatar: client.avatar || '',
              companyName: client.companyName || client.company || '',
              companyDescription: client.companyDescription || client.description || '',
              website: client.website || '',
              industry: client.industry || '',
              createdAt: client.createdAt || client.created_at || ''
            });
          } else if (clientCampaigns.length > 0) {
            // Fallback if no client object in campaign
            setClientData({
              id: clientId,
              name: 'Client',
              email: '',
              avatar: '',
              companyName: '',
              companyDescription: '',
              website: '',
              industry: '',
              createdAt: ''
            });
          }
        }
      } catch (error) {
        console.error('Error fetching client data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (clientId) {
      fetchClientData();
    }
  }, [clientId]);

  if (isLoading) {
    return (
      <DashboardLayout user={user}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  if (!clientData) {
    return (
      <DashboardLayout user={user}>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Client non trouvé</h2>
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
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
            {user && user.role === 'influencer' && (
              <ReportModal 
                targetId={clientData.id} 
                targetType="profile" 
                targetName={clientData.name}
              >
                <Button variant="outline" size="sm">
                  <Flag className="mr-2 h-4 w-4" />
                  Signaler
                </Button>
              </ReportModal>
            )}
          </div>
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={clientData.avatar} />
              <AvatarFallback>
                {clientData.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'C'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{clientData.name}</h1>
              {clientData.companyName && (
                <p className="text-xl text-gray-600 mt-1">{clientData.companyName}</p>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge variant="secondary">Client</Badge>
                {clientData.industry && <Badge variant="outline">{clientData.industry}</Badge>}
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            {clientData.companyDescription && (
              <Card>
                <CardHeader>
                  <CardTitle>À propos</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap">{clientData.companyDescription}</p>
                </CardContent>
              </Card>
            )}

            {/* Active Campaigns */}
            {campaigns.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Campagnes actives</CardTitle>
                  <CardDescription>Campagnes publiées par ce client</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {campaigns.slice(0, 5).map((campaign) => (
                    <div
                      key={campaign.id}
                      className="p-4 border rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
                      onClick={() => router.push(`/campaigns/${campaign.id}`)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{campaign.title}</h3>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{campaign.description}</p>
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
                            {typeof campaign.budget === 'object' ? (campaign.budget?.min || campaign.budget?.max || 0) : (campaign.budget || 0).toLocaleString()} DZD
                          </p>
                          <Badge variant="outline" className="mt-1">
                            {campaign.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                  {campaigns.length > 5 && (
                    <Button variant="outline" className="w-full">
                      Voir toutes les campagnes ({campaigns.length})
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Informations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {clientData.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-sm font-medium">{clientData.email}</p>
                    </div>
                  </div>
                )}
                
                {clientData.website && (
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Site web</p>
                      <a 
                        href={clientData.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-blue-600 hover:underline"
                      >
                        {clientData.website}
                      </a>
                    </div>
                  </div>
                )}

                {clientData.industry && (
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Secteur</p>
                      <p className="text-sm font-medium">{clientData.industry}</p>
                    </div>
                  </div>
                )}

                {clientData.createdAt && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Membre depuis</p>
                      <p className="text-sm font-medium">
                        {new Date(clientData.createdAt).toLocaleDateString('fr-FR', { 
                          year: 'numeric', 
                          month: 'long' 
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-600">Campagnes actives</span>
                  </div>
                  <span className="font-semibold">{campaigns.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
