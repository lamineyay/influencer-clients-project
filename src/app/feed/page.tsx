'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import { SocialPlatformIcon } from '@/components/ui/social-platform-icon';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  Users,
  Eye,
  Heart
} from 'lucide-react';
import Link from 'next/link';
import { campaignsApi, collaborationsApi, statsApi } from '@/lib/api';
import { SocialPlatform, Campaign } from '@/lib/types';

const socialPlatforms: SocialPlatform[] = ['instagram', 'tiktok', 'youtube', 'twitter', 'linkedin'];

export default function FeedPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [selectedNiche, setSelectedNiche] = useState<string>('all');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [availableNiches, setAvailableNiches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [myCollaborations, setMyCollaborations] = useState<any[]>([]);
  
  // Application modal state
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<any>(null);
  const [applicationMessage, setApplicationMessage] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');

  useEffect(() => {
    loadCampaigns();
    loadNiches();
    loadMyCollaborations();
  }, []);

  const loadMyCollaborations = async () => {
    try {
      const response = await collaborationsApi.getMyCollaborations();
      if (response.success && response.data) {
        setMyCollaborations((response.data as any[]) || []);
      }
      // Silently fail for auth errors - user may not be logged in
    } catch (error) {
      // Only log unexpected errors
      console.warn('Could not load collaborations:', error);
    }
  };

  const loadCampaigns = async () => {
    try {
      setIsLoading(true);
      const response = await campaignsApi.getCampaigns({ status: 'active', limit: 100 });
      if (response.success && response.data) {
        setCampaigns((response.data as any)?.campaigns || response.data || []);
      }
    } catch (error) {
      console.error('Error loading campaigns:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadNiches = async () => {
    try {
      const response = await statsApi.getNiches();
      if (response.success && response.data) {
        setAvailableNiches((response.data as string[]) || []);
      }
    } catch (error) {
      console.error('Error loading niches:', error);
    }
  };

  // Redirect if not logged in
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  // Filtrer les campagnes selon les critères
  const filteredCampaigns = campaigns.filter(campaign => {
    // Only show active campaigns
    if (campaign.status !== 'active') return false;
    
    // Exclude campaigns where user already has an accepted collaboration
    const hasAcceptedCollaboration = myCollaborations.some(collab => 
      collab.campaignId === campaign.id && 
      collab.status === 'accepted'
    );
    if (hasAcceptedCollaboration) return false;
    
    const matchesSearch = campaign.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         campaign.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPlatform = selectedPlatform === 'all' || 
                           campaign.platforms.includes(selectedPlatform as SocialPlatform);
    
    const matchesNiche = selectedNiche === 'all' || 
                        campaign.niches.includes(selectedNiche);
    
    const matchesBudget = (!budgetMin || campaign.budget.min >= parseInt(budgetMin)) &&
                         (!budgetMax || campaign.budget.max <= parseInt(budgetMax));

    return matchesSearch && matchesPlatform && matchesNiche && matchesBudget;
  });

  const handleApplyToCampaign = async (campaignId: string) => {
    // Find the campaign
    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign) {
      alert('Campagne introuvable');
      return;
    }
    
    // Open modal instead of direct apply
    openApplicationModal(campaign);
  };

  // Open application modal
  const openApplicationModal = (campaign: any) => {
    setSelectedCampaign(campaign);
    setApplicationMessage('');
    setProposedPrice('');
    setShowApplicationModal(true);
  };

  // Submit application
  const handleSubmitApplication = async () => {
    if (!selectedCampaign) return;
    
    // Validation
    if (!applicationMessage.trim()) {
      alert('Veuillez écrire un message de candidature');
      return;
    }
    
    const price = parseFloat(proposedPrice);
    if (isNaN(price) || price <= 0) {
      alert('Veuillez entrer un montant valide');
      return;
    }
    
    // Check if price is within budget range
    if (selectedCampaign.budget?.min && price < selectedCampaign.budget.min) {
      const confirm = window.confirm(`Votre montant (${price} DZD) est inférieur au budget minimum (${selectedCampaign.budget.min} DZD). Continuer quand même?`);
      if (!confirm) return;
    }
    
    if (selectedCampaign.budget?.max && price > selectedCampaign.budget.max) {
      const confirm = window.confirm(`Votre montant (${price} DZD) est supérieur au budget maximum (${selectedCampaign.budget.max} DZD). Continuer quand même?`);
      if (!confirm) return;
    }

    try {
      setIsApplying(true);
      const response = await collaborationsApi.apply({
        campaignId: selectedCampaign.id,
        message: applicationMessage.trim(),
        proposedPrice: price
      });
      
      if (response.success) {
        alert('Votre candidature a été envoyée avec succès!');
        setShowApplicationModal(false);
        setSelectedCampaign(null);
        setApplicationMessage('');
        setProposedPrice('');
        
        // Reload campaigns to update UI
        await loadCampaigns();
      } else {
        alert('Erreur: ' + (response.message || response.error || 'Une erreur est survenue'));
      }
    } catch (error: any) {
      console.error('Error applying to campaign:', error);
      alert('Erreur lors de l\'envoi de la candidature');
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <DashboardLayout user={user}>
      <div className="space-y-8">
          {/* En-tête */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Découvrez les opportunités
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Trouvez les campagnes qui correspondent à votre profil et développez vos collaborations
            </p>
          </div>

          {/* Barre de recherche et filtres */}
          <Card>
            <CardHeader>
              <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                <div className="flex-1 w-full lg:max-w-md">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-900 h-4 w-4" />
                    <Input
                      placeholder="Rechercher des campagnes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white text-gray-900"
                    />
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="w-full lg:w-auto bg-white text-gray-900 border-gray-200 hover:bg-gray-900"
                >
                  <Filter className="mr-2 h-4 w-4" />
                  Filtres
                </Button>
              </div>
            </CardHeader>
            
            {showFilters && (
              <CardContent className="border-t">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-900">Plateforme</Label>
                    <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                      <SelectTrigger className="bg-white text-gray-900 hover:bg-gray-900 hover:text-white">
                        <SelectValue placeholder="Toutes les plateformes" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Toutes les plateformes</SelectItem>
                        {socialPlatforms.map((platform) => (
                          <SelectItem key={platform} value={platform}>
                            <div className="flex items-center gap-2">
                              <SocialPlatformIcon platform={platform} size="sm" />
                              <span className="capitalize">{platform}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-900">Niche</Label>
                    <Select value={selectedNiche} onValueChange={setSelectedNiche}>
                      <SelectTrigger className="bg-white text-gray-900 hover:bg-gray-900 hover:text-white">
                        <SelectValue placeholder="Toutes les niches" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Toutes les niches</SelectItem>
                        {availableNiches.map((niche) => (
                          <SelectItem key={niche} value={niche}>
                            {niche}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-900">Budget minimum</Label>
                    <Input
                      type="number"
                      placeholder="0 DZD"
                      className="bg-white text-gray-900"
                      value={budgetMin}
                      onChange={(e) => setBudgetMin(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-900">Budget maximum</Label>
                    <Input
                      type="number"
                      placeholder="10000 DZD"
                      className="bg-white text-gray-900"
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Résultats */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                {filteredCampaigns.length} campagne{filteredCampaigns.length > 1 ? 's' : ''} trouvée{filteredCampaigns.length > 1 ? 's' : ''}
              </h2>
              <div className="text-sm text-gray-600">
                Triées par pertinence
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
              </div>
            ) : (
            <div className="grid gap-6">
              {filteredCampaigns.map((campaign) => (
                <Card key={campaign.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* En-tête de la campagne */}
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <h3 className="text-xl font-semibold text-gray-900">
                              {campaign.title}
                            </h3>
                            <StatusBadge status={campaign.status} />
                          </div>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={campaign.client.avatar} />
                              <AvatarFallback>
                                {campaign.client.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-gray-900">{campaign.client.name}</p>
                              <p className="text-sm text-gray-600">{campaign.client.company}</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-green-600">
                            {campaign.budget.min} DZD - {campaign.budget.max} DZD
                          </div>
                          <div className="text-sm text-gray-600">Budget</div>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-gray-700 leading-relaxed">
                        {campaign.description}
                      </p>

                      {/* Plateformes et niches */}
                      <div className="flex flex-wrap gap-2">
                        {campaign.platforms.map((platform) => (
                          <Badge key={platform} variant="secondary" className="flex items-center gap-1">
                            <SocialPlatformIcon platform={platform} size="sm"/>
                            <span className="capitalize">{platform}</span>
                          </Badge>
                        ))}
                        {campaign.niches.map((niche) => (
                          <Badge key={niche} variant="outline" className="text-gray-900">
                            {niche}
                          </Badge>
                        ))}
                      </div>

                      {/* Informations supplémentaires */}
                      <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>Échéance: {new Date(campaign.deadline).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>{campaign.applicationsCount} candidatures</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span>{campaign.client.location || 'France'}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-center gap-4">
                          <Button variant="ghost" className='text-gray-900' size="sm">
                            <Heart className="h-4 w-4 mr-2" />
                            Sauvegarder
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" asChild>
                            <Link href={`/campaigns/${campaign.id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              Voir détails
                            </Link>
                          </Button>
                          {user && user.role === 'influencer' && (
                            <Button 
                              onClick={() => handleApplyToCampaign(campaign.id)}
                              disabled={isApplying}
                            >
                              {isApplying ? 'Envoi en cours...' : 'Postuler'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            )}

            {!isLoading && filteredCampaigns.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="space-y-4">
                    <div className="text-gray-500">
                      <Search className="h-12 w-12 mx-auto" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Aucune campagne trouvée
                      </h3>
                      <p className="text-gray-600">
                        Essayez de modifier vos critères de recherche ou supprimez certains filtres.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedPlatform('all');
                        setSelectedNiche('all');
                        setBudgetMin('');
                        setBudgetMax('');
                      }}
                    >
                      Réinitialiser les filtres
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
        </div>
      </div>

      {/* Application Modal */}
      <Dialog open={showApplicationModal} onOpenChange={setShowApplicationModal}>
        <DialogContent className="max-w-2xl bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900">Postuler à la campagne</DialogTitle>
            <DialogDescription className="text-gray-600">
              Personnalisez votre candidature pour maximiser vos chances
            </DialogDescription>
          </DialogHeader>

          {selectedCampaign && (
            <div className="space-y-6">
              {/* Campaign Info */}
              <div className="p-4 rounded-lg space-y-2 border border-gray-900">
                <h3 className="font-semibold text-lg text-gray-900">{selectedCampaign.title}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-gray-900" />
                    <span>{selectedCampaign.brandName || 'Marque'}</span>
                  </div>
                  {selectedCampaign.budget && (
                    <div className="flex items-center gap-1">
                      <span>Budget:</span>
                      <span className="font-semibold">
                        {selectedCampaign.budget.min} DZD - {selectedCampaign.budget.max} DZD
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Application Form */}
              <div className="space-y-4">
                {/* Message */}
                <div className="space-y-2">
                  <Label htmlFor="message" className="text-gray-900">
                    Message de candidature <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Expliquez pourquoi vous êtes le bon choix pour cette campagne..."
                    value={applicationMessage}
                    onChange={(e) => setApplicationMessage(e.target.value)}
                    rows={6}
                    className="resize-none border border-gray-900 bg-white text-gray-900"
                  />
                  <p className="text-xs text-gray-600">
                    Présentez votre expérience, votre audience et ce que vous pouvez apporter à la campagne
                  </p>
                </div>

                {/* Proposed Price */}
                <div className="space-y-2">
                  <Label htmlFor="price" className="text-gray-900">
                    Montant proposé (DZD) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="10"
                    placeholder="Exemple: 500"
                    className="border border-gray-900 bg-white text-gray-900"
                    value={proposedPrice}
                    onChange={(e) => setProposedPrice(e.target.value)}
                  />
                  {selectedCampaign.budget && (
                    <p className="text-xs text-gray-600">
                      Budget suggéré: {selectedCampaign.budget.min} DZD - {selectedCampaign.budget.max} DZD
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowApplicationModal(false)}
                  disabled={isApplying}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSubmitApplication}
                  disabled={isApplying || !applicationMessage.trim() || !proposedPrice}
                >
                  {isApplying ? 'Envoi en cours...' : 'Envoyer la candidature'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
