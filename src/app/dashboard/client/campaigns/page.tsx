'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { 
  Plus, 
  Search, 
  Calendar,
  DollarSign,
  Users,
  Eye,
  Edit,
  Trash2,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { campaignsApi } from '@/lib/api';

export default function ClientCampaignsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    loadCampaigns();
  }, [user, statusFilter, searchTerm]);

  const loadCampaigns = async () => {
    try {
      setIsLoading(true);
      const params: any = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;

      const response = await campaignsApi.getMyCampaigns(params);
      if (response.success && response.data) {
        setCampaigns((response.data as any)?.campaigns || response.data || []);
      }
    } catch (error) {
      console.error('Error loading campaigns:', error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleActivate = async (campaignId: string) => {
    if (!confirm('Voulez-vous activer cette campagne ?')) {
      return;
    }

    try {
      const response = await campaignsApi.activateCampaign(campaignId);
      if (response.success) {
        alert('Campagne activée avec succès');
        loadCampaigns();
      } else {
        alert(response.message || 'Erreur lors de l\'activation');
      }
    } catch (error) {
      console.error('Error activating campaign:', error);
      alert('Erreur lors de l\'activation de la campagne');
    }
  };

  const handleReactivate = async (campaignId: string) => {
    if (!confirm('Voulez-vous réactiver cette campagne ?')) {
      return;
    }

    try {
      const response = await campaignsApi.reactivateCampaign(campaignId);
      if (response.success) {
        alert('Campagne réactivée avec succès');
        loadCampaigns();
      } else {
        alert(response.message || 'Erreur lors de la réactivation');
      }
    } catch (error) {
      console.error('Error reactivating campaign:', error);
      alert('Erreur lors de la réactivation de la campagne');
    }
  };

  const handleDelete = async (campaignId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette campagne ?')) {
      return;
    }

    try {
      const response = await campaignsApi.deleteCampaign(campaignId);
      if (response.success) {
        alert('Campagne supprimée avec succès');
        loadCampaigns();
      } else {
        alert(response.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Error deleting campaign:', error);
      alert('Erreur lors de la suppression de la campagne');
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/client">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Retour au dashboard
            </Link>
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Toutes mes campagnes</h1>
            <p className="text-gray-300">Gérez et suivez toutes vos campagnes marketing</p>
          </div>
          <Button asChild>
            <Link href="/campaigns/create">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle campagne
            </Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{campaigns.length}</div>
              <p className="text-sm text-gray-300">Total</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">
                {campaigns.filter(c => c.status === 'active').length}
              </div>
              <p className="text-sm text-gray-300">Actives</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">
                {campaigns.reduce((sum, c) => sum + parseInt(c.applicationsCount || c.applications_count || 0), 0)}
              </div>
              <p className="text-sm text-gray-300">Candidatures</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-purple-600">
                {campaigns.reduce((sum, c) => sum + parseFloat(c.budgetMax || c.budget_max || 0), 0).toLocaleString()} DZD
              </div>
              <p className="text-sm text-gray-300">Budget total</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-900" />
                  <Input
                    placeholder="Rechercher une campagne..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white text-gray-900"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={statusFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('all')}
                  className={statusFilter !== 'all' ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-50' : ''}
                >
                  Toutes
                </Button>
                <Button
                  variant={statusFilter === 'active' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('active')}
                  className={statusFilter !== 'active' ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-50' : ''}
                >
                  Actives
                </Button>
                <Button
                  variant={statusFilter === 'draft' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('draft')}
                  className={statusFilter !== 'draft' ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-50' : ''}
                >
                  Brouillons
                </Button>
                <Button
                  variant={statusFilter === 'completed' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('completed')}
                  className={statusFilter !== 'completed' ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-50' : ''}
                >
                  Terminées
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Campaigns List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
          </div>
        ) : campaigns.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-400">Aucune campagne trouvée</p>
              <Button className="mt-4" asChild>
                <Link href="/campaigns/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Créer votre première campagne
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {campaigns.map((campaign) => (
              <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold">{campaign.title}</h3>
                        <StatusBadge status={campaign.status} />
                      </div>
                      <p className="text-gray-300 line-clamp-2">{campaign.description}</p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          <span>{campaign.budgetMin || campaign.budget_min || 0} DZD - {campaign.budgetMax || campaign.budget_max || 0} DZD</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>{parseInt(campaign.applicationsCount || campaign.applications_count || 0)} candidatures</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>Deadline: {new Date(campaign.deadline).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(campaign.platforms || []).map((platform: string) => (
                          <Badge key={platform} variant="secondary">
                            {platform}
                          </Badge>
                        ))}
                        {(campaign.niches || []).map((niche: string) => (
                          <Badge key={niche} variant="outline">
                            {niche}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/campaigns/${campaign.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          Voir
                        </Link>
                      </Button>
                      {campaign.status === 'draft' ? (
                        <>
                          <Button 
                            variant="default" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleActivate(campaign.id);
                            }}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Activer
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/campaigns/${campaign.id}/edit`);
                            }}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Modifier
                          </Button>
                        </>
                      ) : campaign.status === 'completed' ? (
                        <Button 
                          variant="default" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReactivate(campaign.id);
                          }}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          Réactiver
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/campaigns/${campaign.id}/edit`);
                          }}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Modifier
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-red-600 hover:text-red-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(campaign.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
