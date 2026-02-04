'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/auth-context';
import { campaignsApi, collaborationsApi } from '@/lib/api';
import { Briefcase, Calendar, DollarSign, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface InviteCollaborationModalProps {
  influencerId: string;
  influencerName: string;
  children: React.ReactNode;
}

export function InviteCollaborationModal({ influencerId, influencerName, children }: InviteCollaborationModalProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');

  useEffect(() => {
    if (open) {
      loadCampaigns();
      setSelectedCampaign(null);
      setMessage('');
      setProposedPrice('');
    }
  }, [open]);

  const loadCampaigns = async () => {
    try {
      setIsLoading(true);
      const response = await campaignsApi.getCampaigns({ page: 1, limit: 100 });
      if (response.success && response.data) {
        // Filter only active campaigns owned by the current user
        const activeCampaigns = ((response.data as any).campaigns || []).filter(
          (c: any) => c.status === 'active' && c.client_id === user?.id
        );
        setCampaigns(activeCampaigns);
      }
    } catch (error) {
      console.error('Error loading campaigns:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvite = async () => {
    if (!selectedCampaign) {
      alert('Veuillez sélectionner une campagne');
      return;
    }
    if (!message.trim()) {
      alert('Veuillez écrire un message');
      return;
    }
    if (!proposedPrice || parseFloat(proposedPrice) <= 0) {
      alert('Veuillez proposer un prix valide');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Send an offer to the influencer for this campaign
      const response = await collaborationsApi.sendOffer({
        campaignId: selectedCampaign,
        influencerId: influencerId,
        message: message,
        proposedPrice: parseFloat(proposedPrice)
      });

      if (response.success) {
        setOpen(false);
        alert('Invitation envoyée avec succès!');
        router.push(`/campaigns/${selectedCampaign}`);
      } else {
        // Display error message from backend
        alert(response.message || 'Erreur lors de l\'invitation');
      }
    } catch (error: any) {
      console.error('Error inviting influencer:', error);
      // Display error message from API response
      const errorMessage = error?.response?.data?.message || error?.message || 'Erreur lors de l\'invitation';
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Inviter {influencerName} à une collaboration</DialogTitle>
          <DialogDescription>
            Choisissez une campagne active pour inviter cet influenceur
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Aucune campagne active
            </h3>
            <p className="text-gray-600 mb-4">
              Vous n'avez aucune campagne active pour le moment.
            </p>
            <Button onClick={() => {
              setOpen(false);
              router.push('/campaigns/create');
            }}>
              Créer une campagne
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-3">
              <Label>Sélectionnez une campagne</Label>
              {campaigns.map((campaign) => (
                <Card
                  key={campaign.id}
                  className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                    selectedCampaign === campaign.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setSelectedCampaign(campaign.id)}
                >
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{campaign.title}</h4>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {campaign.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mt-3">
                      {campaign.platforms?.map((platform: string) => (
                        <Badge key={platform} variant="secondary" className="text-xs">
                          {platform}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                      {campaign.deadline && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(campaign.deadline).toLocaleDateString('fr-FR')}</span>
                        </div>
                      )}
                      {campaign.budget && (
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          <span>
                            {typeof campaign.budget === 'object' 
                              ? `${campaign.budget.min || 0} - ${campaign.budget.max || 0} DZD`
                              : `${campaign.budget} DZD`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {selectedCampaign && (
              <div className="space-y-4 border-t pt-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Prix proposé (DZD) *</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="Ex: 5000"
                    value={proposedPrice}
                    onChange={(e) => setProposedPrice(e.target.value)}
                    min="0"
                    step="100"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message pour {influencerName} *</Label>
                  <Textarea
                    id="message"
                    placeholder="Décrivez votre proposition et ce que vous attendez de cette collaboration..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                  />
                </div>

                <Button
                  className="w-full"
                  disabled={isSubmitting || !message.trim() || !proposedPrice}
                  onClick={handleInvite}
                >
                  {isSubmitting ? 'Envoi en cours...' : 'Envoyer l\'invitation'}
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
