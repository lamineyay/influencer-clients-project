'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/ui/status-badge';
import { 
  Check, 
  X, 
  Clock,
  DollarSign,
  Calendar,
  Eye,
  Building2
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { collaborationsApi } from '@/lib/api';

export default function CollaborationsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all'); // 'all', 'sent', 'received'
  const [collaborations, setCollaborations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return; // Wait for auth to load
    
    if (!user) {
      router.push('/login');
      return;
    }
    loadCollaborations();
  }, [user, authLoading, statusFilter, typeFilter]);

  const loadCollaborations = async () => {
    try {
      setIsLoading(true);
      const params: any = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const response = await collaborationsApi.getMyCollaborations(params);
      console.log('Collaborations response:', response);
      if (response.success) {
        let collabList = (response.data as any)?.collaborations || response.data || [];
        console.log('Collab list before filter:', collabList);
        
        // Filter by initiator type
        if (typeFilter !== 'all') {
          collabList = collabList.filter((c: any) => {
            console.log('Filtering:', c.id, 'initiatorType:', c.initiatorType, 'userRole:', user?.role, 'typeFilter:', typeFilter);
            if (user?.role === 'influencer') {
              // For influencers: 'received' = from clients, 'sent' = from me
              if (typeFilter === 'received') {
                return c.initiatorType === 'client';
              } else if (typeFilter === 'sent') {
                return c.initiatorType === 'influencer';
              }
            } else if (user?.role === 'client') {
              // For clients: 'received' = from influencers, 'sent' = from me
              if (typeFilter === 'received') {
                return c.initiatorType === 'influencer';
              } else if (typeFilter === 'sent') {
                return c.initiatorType === 'client';
              }
            }
            return true;
          });
        }
        
        console.log('Collab list after filter:', collabList);
        setCollaborations(collabList);
      }
    } catch (error) {
      console.error('Error loading collaborations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async (collaborationId: string) => {
    try {
      const response = await collaborationsApi.updateStatus(collaborationId, 'accepted');
      if (response.success) {
        // Reload collaborations to show updated status
        await loadCollaborations();
      }
    } catch (error) {
      console.error('Error accepting collaboration:', error);
      alert('Erreur lors de l\'acceptation de la candidature');
    }
  };

  const handleReject = async (collaborationId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir refuser cette candidature ?')) {
      return;
    }
    
    try {
      const response = await collaborationsApi.updateStatus(collaborationId, 'rejected');
      if (response.success) {
        // Reload collaborations to show updated status
        await loadCollaborations();
      }
    } catch (error) {
      console.error('Error rejecting collaboration:', error);
      alert('Erreur lors du refus de la candidature');
    }
  };

  const handleComplete = async (collaborationId: string) => {
    if (!confirm('Êtes-vous sûr d\'avoir terminé cette collaboration ?')) {
      return;
    }
    
    try {
      const response = await collaborationsApi.completeCollaboration(collaborationId);
      if (response.success) {
        alert('Collaboration terminée ! Vous pouvez maintenant évaluer votre partenaire dans la section Avis.');
        await loadCollaborations();
      }
    } catch (error) {
      console.error('Error completing collaboration:', error);
      alert('Erreur lors de la finalisation de la collaboration');
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'accepted': return 'Acceptée';
      case 'rejected': return 'Refusée';
      case 'completed': return 'Terminée';
      default: return status;
    }
  };

  // Stats
  const stats = {
    total: collaborations.length,
    pending: collaborations.filter(c => c.status === 'pending').length,
    active: collaborations.filter(c => c.status === 'accepted' || c.status === 'active').length,
    completed: collaborations.filter(c => c.status === 'completed').length
  };

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mes Collaborations</h1>
          <p className="text-gray-600">
            {user?.role === 'client' 
              ? 'Gérez les candidatures des influenceurs à vos campagnes' 
              : 'Suivez vos candidatures aux campagnes'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-sm text-gray-600">Total</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <p className="text-sm text-gray-600">En attente</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">{stats.active}</div>
              <p className="text-sm text-gray-600">En cours</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">{stats.completed}</div>
              <p className="text-sm text-gray-600">Terminées</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {/* Type Filter */}
              <div>
                <p className="text-sm text-gray-400 mb-2">Initiateur</p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={typeFilter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTypeFilter('all')}
                  >
                    Toutes
                  </Button>
                  <Button
                    variant={typeFilter === 'received' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTypeFilter('received')}
                  >
                    {user?.role === 'influencer' ? 'Invitations reçues' : 'Candidatures reçues'}
                  </Button>
                  <Button
                    variant={typeFilter === 'sent' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTypeFilter('sent')}
                  >
                    Initié par moi
                  </Button>
                </div>
              </div>
              
              {/* Status Filter */}
              <div>
                <p className="text-sm text-gray-400 mb-2">Statut</p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={statusFilter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('all')}
                  >
                    Toutes
                  </Button>
                  <Button
                    variant={statusFilter === 'pending' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('pending')}
                  >
                    <Clock className="h-4 w-4 mr-1" />
                    En attente
                  </Button>
                  <Button
                    variant={statusFilter === 'accepted' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('accepted')}
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Acceptées
                  </Button>
                  <Button
                    variant={statusFilter === 'completed' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('completed')}
                  >
                    Terminées
                  </Button>
                  <Button
                    variant={statusFilter === 'rejected' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('rejected')}
                  >
                    <X className="h-4 w-4 mr-1" />
                    Refusées
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Collaborations List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
          </div>
        ) : (
        <div className="space-y-4">
          {collaborations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-600">Aucune collaboration trouvée</p>
              </CardContent>
            </Card>
          ) : (
            collaborations.map((collaboration) => {
              // For clients, show influencer info; for influencers, show client info
              const isClient = user?.role === 'client';
              const otherParty = isClient ? collaboration.influencer : collaboration.client;
              
              return (
              <Card key={collaboration.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Other Party Info */}
                    <div className="flex items-start gap-4 flex-1">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={otherParty?.avatar || '/avatars/default.jpg'} />
                        <AvatarFallback>
                          {otherParty?.name?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-lg">{collaboration.campaign?.title || 'Collaboration'}</h3>
                          <StatusBadge status={collaboration.status} />
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Building2 className="h-4 w-4" />
                          {isClient ? (
                            // Client sees clickable influencer name
                            <Link 
                              href={`/influencers/${otherParty?.id || collaboration.influencerId}`}
                              className="text-blue-600 hover:text-blue-700 hover:underline font-medium"
                            >
                              {otherParty?.name || 'Influenceur'}
                            </Link>
                          ) : (
                            // Influencer sees clickable client name
                            <Link 
                              href={`/clients/${otherParty?.id || collaboration.campaign?.clientId}`}
                              className="text-blue-600 hover:text-blue-700 hover:underline font-medium"
                            >
                              {otherParty?.name || 'Client'}
                            </Link>
                          )}
                          {isClient ? (
                            // Show influencer rating
                            otherParty?.rating && typeof otherParty.rating === 'number' && (
                              <>
                                <span>•</span>
                                <span className="text-yellow-600">★ {otherParty.rating.toFixed(1)}</span>
                              </>
                            )
                          ) : (
                            // Show client company
                            otherParty?.company && (
                              <>
                                <span>•</span>
                                <span>{otherParty.company}</span>
                              </>
                            )
                          )}
                        </div>
                        <p className="text-gray-900 line-clamp-2">
                          {collaboration.message || collaboration.campaign?.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            <span className="font-medium text-gray-600">
                              {collaboration.proposedPrice || 0} DZD
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {new Date(collaboration.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 lg:items-end">
                      {/* Debug log */}
                      {console.log('Collaboration:', collaboration.id, 'isClient:', isClient, 'status:', collaboration.status, 'initiatorType:', collaboration.initiatorType)}
                      
                      {/* Client actions: accept/reject ONLY influencer applications (not their own invitations) */}
                      {isClient && collaboration.status === 'pending' && collaboration.initiatorType === 'influencer' && (
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleAccept(collaboration.id)}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Accepter
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleReject(collaboration.id)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Refuser
                          </Button>
                        </div>
                      )}
                      
                      {/* Influencer actions: accept/reject client invitations */}
                      {!isClient && collaboration.status === 'pending' && collaboration.initiatorType === 'client' && (
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleAccept(collaboration.id)}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Accepter
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleReject(collaboration.id)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Refuser
                          </Button>
                        </div>
                      )}
                      
                      {/* Complete collaboration (for influencers on accepted collaborations) */}
                      {!isClient && collaboration.status === 'accepted' && (
                        <Button 
                          size="sm" 
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => handleComplete(collaboration.id)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Terminer la collaboration
                        </Button>
                      )}
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/campaigns/${collaboration.campaign?.id || collaboration.campaignId}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            Voir campagne
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
            })
          )}
        </div>
        )}
      </div>
    </DashboardLayout>
  );
}
