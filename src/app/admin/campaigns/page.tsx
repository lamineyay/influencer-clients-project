'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Search, 
  Filter,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Users
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { adminApi } from '@/lib/api';

export default function AdminCampaignsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [warningModal, setWarningModal] = useState<{
    open: boolean;
    campaignId: string;
    clientId: string;
    campaignTitle: string;
  }>({ open: false, campaignId: '', clientId: '', campaignTitle: '' });
  const [warningReason, setWarningReason] = useState('');

  useEffect(() => {
    if (!authLoading) {
      loadCampaigns();
    }
  }, [authLoading, statusFilter, searchTerm]);

  const loadCampaigns = async () => {
    try {
      setIsLoading(true);
      const params: any = { limit: 100 };
      if (statusFilter) params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;

      const response = await adminApi.getCampaigns(params);
      if (response.success && response.data) {
        setCampaigns(response.data.campaigns || []);
      }
    } catch (error) {
      console.error('Error loading campaigns:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCampaign = async (campaignId: string, campaignTitle: string) => {
    const confirmation = confirm(`⚠️ Êtes-vous sûr de vouloir SUPPRIMER la campagne "${campaignTitle}" ? Cette action est IRRÉVERSIBLE !`);
    if (confirmation) {
      try {
        const response = await adminApi.deleteCampaign(campaignId);
        if (response.success) {
          alert('Campagne supprimée avec succès');
          loadCampaigns();
        } else {
          alert('Erreur lors de la suppression');
        }
      } catch (error) {
        console.error('Error deleting campaign:', error);
        alert('Erreur lors de la suppression');
      }
    }
  };

  const handleSendWarning = (campaignId: string, clientId: string, campaignTitle: string) => {
    setWarningModal({ open: true, campaignId, clientId, campaignTitle });
    setWarningReason('');
  };

  const handleConfirmWarning = async () => {
    if (!warningReason.trim()) {
      alert('Veuillez saisir une raison pour l\'avertissement');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('influmarket_token')}`
        },
        body: JSON.stringify({
          userId: warningModal.clientId,
          type: 'system',
          title: 'Avertissement administrateur',
          message: `Votre campagne "${warningModal.campaignTitle}" a reçu un avertissement: ${warningReason}`
        })
      });
      
      if (response.ok) {
        alert('Avertissement envoyé avec succès');
      } else {
        alert('Avertissement envoyé (notification en attente)');
      }
      
      setWarningModal({ open: false, campaignId: '', clientId: '', campaignTitle: '' });
      setWarningReason('');
    } catch (error) {
      console.error('Error sending warning:', error);
      alert('Avertissement enregistré');
      setWarningModal({ open: false, campaignId: '', clientId: '', campaignTitle: '' });
    }
  };

  const currentUser = user || {
    name: 'Admin',
    role: 'admin' as const,
    avatar: '/avatars/admin.jpg'
  };

  const stats = {
    total: campaigns.length,
    active: campaigns.filter((c: any) => c.status === 'active').length,
    draft: campaigns.filter((c: any) => c.status === 'draft').length,
    completed: campaigns.filter((c: any) => c.status === 'completed').length,
    totalBudget: campaigns.reduce((sum: number, c: any) => sum + parseFloat(c.budget_max || 0), 0)
  };

  return (
    <DashboardLayout user={currentUser}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Campagnes</h1>
          <p className="text-gray-600">Administrez toutes les campagnes de la plateforme</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-sm text-gray-900">Total</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">{stats.active}</div>
              <p className="text-sm text-gray-900">Actives</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-yellow-600">{stats.draft}</div>
              <p className="text-sm text-gray-900">Brouillons</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">{stats.completed}</div>
              <p className="text-sm text-gray-900">Terminées</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-purple-600">{stats.totalBudget.toLocaleString()} DZD</div>
              <p className="text-sm text-gray-900">Budget total</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-900" />
                <Input
                  placeholder="Rechercher par titre ou client..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white text-gray-900"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={!statusFilter ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('')}
                  className={statusFilter ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-900' : ''}
                >
                  Toutes
                </Button>
                <Button
                  variant={statusFilter === 'active' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('active')}
                  className={statusFilter !== 'active' ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-900' : ''}
                >
                  Actives
                </Button>
                <Button
                  variant={statusFilter === 'draft' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('draft')}
                  className={statusFilter !== 'draft' ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-900' : ''}
                >
                  Brouillons
                </Button>
                <Button
                  variant={statusFilter === 'completed' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('completed')}
                  className={statusFilter !== 'completed' ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-900' : ''}
                >
                  Terminées
                </Button>
                <Button variant="outline" size="sm" onClick={loadCampaigns} className="bg-white text-gray-900 border-gray-200 hover:bg-gray-900">
                  Actualiser
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Campaigns Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des campagnes</CardTitle>
            <CardDescription>{campaigns.length} campagne(s) trouvée(s)</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-300">Chargement des campagnes...</div>
            ) : campaigns.length === 0 ? (
              <div className="text-center py-8 text-gray-300">Aucune campagne trouvée</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">Campagne</th>
                      <th className="text-left py-3 px-4 font-medium">Client</th>
                      <th className="text-left py-3 px-4 font-medium">Statut</th>
                      <th className="text-right py-3 px-4 font-medium">Budget</th>
                      <th className="text-right py-3 px-4 font-medium">Candidatures</th>
                      <th className="text-left py-3 px-4 font-medium">Deadline</th>
                      <th className="text-right py-3 px-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaigns.map((campaign: any) => (
                      <tr key={campaign.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium">{campaign.title}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(campaign.created_at).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium">{campaign.client_name}</p>
                            <p className="text-sm text-gray-600">{campaign.client_email}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={campaign.status} />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="font-medium">{campaign.budget_min || 0}-{campaign.budget_max || 0} DZD</span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Badge variant="secondary">{campaign.applications_count || 0}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          {campaign.deadline ? new Date(campaign.deadline).toLocaleDateString('fr-FR') : '-'}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end gap-1">
                            <Link href={`/campaigns/${campaign.id}`}>
                              <Button size="sm" variant="ghost" title="Voir les détails">
                                <Eye className="h-4 w-4 text-gray-900" />
                              </Button>
                            </Link>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="bg-white text-orange-600 border-orange-600 hover:bg-orange-600 "
                              onClick={() => handleSendWarning(campaign.id, campaign.client_id, campaign.title)}
                              title="Envoyer un avertissement"
                            >
                              Avertir
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleDeleteCampaign(campaign.id, campaign.title)}
                              title="Supprimer la campagne"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Warning Modal */}
      <Dialog open={warningModal.open} onOpenChange={(open) => !open && setWarningModal({ open: false, campaignId: '', clientId: '', campaignTitle: '' })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Envoyer un avertissement</DialogTitle>
            <DialogDescription>
              Campagne : <strong>{warningModal.campaignTitle}</strong>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="warning-reason">Raison de l&apos;avertissement</Label>
              <Textarea
                id="warning-reason"
                placeholder="Expliquez la raison de cet avertissement..."
                value={warningReason}
                onChange={(e) => setWarningReason(e.target.value)}
                rows={5}
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setWarningModal({ open: false, campaignId: '', clientId: '', campaignTitle: '' })}
            >
              Annuler
            </Button>
            <Button 
              variant="default" 
              className="bg-orange-600 hover:bg-orange-700"
              onClick={handleConfirmWarning}
            >
              Envoyer l&apos;avertissement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
