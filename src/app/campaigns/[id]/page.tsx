'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { SocialPlatformIcon } from '@/components/ui/social-platform-icon';
import { ReportModal } from '@/components/ui/report-modal';
import { 
  Calendar, 
  MapPin, 
  Users,
  DollarSign,
  CheckCircle,
  Heart,
  Share2,
  ArrowLeft,
  Send,
  PauseCircle
} from 'lucide-react';
import Link from 'next/link';
import { campaignsApi, collaborationsApi } from '@/lib/api';
import { Campaign } from '@/lib/types';

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const campaignId = params.id as string;
  
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [applicationMessage, setApplicationMessage] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [currentCollaboration, setCurrentCollaboration] = useState<any>(null);

  useEffect(() => {
    if (!authLoading) {
      loadCampaign();
      checkCollaborationStatus();
    }
  }, [campaignId, authLoading]);

  const checkCollaborationStatus = async () => {
    try {
      const response = await collaborationsApi.getMyCollaborations();
      if (response.success && response.data) {
        const existingCollab = response.data.find((c: any) => c.campaignId === campaignId);
        if (existingCollab) {
          setCurrentCollaboration(existingCollab);
          setHasApplied(true);
        }
      }
      // Silently fail for 401/403 - user just isn't logged in, which is fine
    } catch (error) {
      // Only log unexpected errors
      console.error('Unexpected error checking collaboration status:', error);
    }
  };

  const loadCampaign = async () => {
    try {
      setIsLoading(true);
      const response = await campaignsApi.getCampaign(campaignId);
      if (response.success && response.data) {
        setCampaign(response.data as Campaign);
      } else {
        // Campaign not found or error loading - show message
        console.warn('Campaign not found or error loading:', response.message);
        router.push('/feed');
      }
    } catch (error) {
      console.error('Error loading campaign:', error);
      alert('Erreur lors du chargement de la campagne');
      router.push('/feed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await collaborationsApi.apply({
        campaignId,
        message: applicationMessage,
        proposedPrice: parseInt(proposedPrice) || 0
      });

      if (response.success) {
        setHasApplied(true);
        alert('Candidature envoyée avec succès !');
        setApplicationMessage('');
        setProposedPrice('');
      } else {
        alert('Erreur: ' + (response.message || response.error || 'Une erreur est survenue'));
      }
    } catch (error) {
      console.error('Error applying:', error);
      alert('Erreur lors de l\'envoi de la candidature');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSave = () => {
    // TODO: Implémenter la sauvegarde
    console.log('Campagne sauvegardée:', campaignId);
    alert('Campagne sauvegardée !');
  };

  const handleShare = () => {
    // TODO: Implémenter le partage
    navigator.clipboard.writeText(window.location.href);
    alert('Lien copié dans le presse-papiers !');
  };

  const handleDeactivate = async () => {
    if (!confirm('Êtes-vous sûr de vouloir désactiver cette campagne ? Elle ne sera plus visible par les influenceurs.')) {
      return;
    }

    try {
      const response = await campaignsApi.deactivateCampaign(campaignId);
      if (response.success) {
        alert('Campagne désactivée avec succès');
        loadCampaign();
      } else {
        alert('Erreur: ' + (response.message || 'Impossible de désactiver la campagne'));
      }
    } catch (error) {
      console.error('Error deactivating campaign:', error);
      alert('Erreur lors de la désactivation de la campagne');
    }
  };

  if (authLoading || isLoading) {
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

  if (!campaign) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Campagne introuvable</h2>
          <Button onClick={() => router.push(user?.role === 'influencer' ? '/feed' : '/campaigns')} className="mt-4">
            {user?.role === 'influencer' ? 'Retour aux opportunités' : 'Retour'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild className="text-gray-900">
            <Link href={user?.role === 'influencer' ? '/feed' : '/campaigns'}>
              <ArrowLeft className="mr-2 h-4 w-4 text-gray-900 hover:text-white" />
                {user?.role === 'influencer' ? 'Retour aux opportunités' : 'Retour'}
              </Link>
            </Button>
          </div>

          {/* En-tête de la campagne */}
          <Card>
            <CardHeader>
              <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold text-gray-900">
                      {campaign.title}
                    </h1>
                    <StatusBadge status={campaign.status} />
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={campaign.client?.avatar} />
                      <AvatarFallback>
                        {campaign.client?.name ? campaign.client.name.split(' ').map((n: string) => n[0]).join('') : 'CL'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h2 className="font-semibold text-lg">{campaign.client?.name || 'Client'}</h2>
                      {campaign.client?.company && <p className="text-gray-600">{campaign.client.company}</p>}
                      {campaign.client?.industry && <p className="text-sm text-gray-500">{campaign.client.industry}</p>}
                    </div>
                  </div>
                </div>
                
                <div className="text-right space-y-2">
                  <div className="text-2xl font-bold text-green-600">
                    {campaign.budget.min} DZD - {campaign.budget.max} DZD
                  </div>
                  <div className="text-sm text-gray-600">Budget proposé</div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleSave}>
                      <Heart className="h-4 w-4 mr-2" />
                      Sauvegarder
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleShare}>
                      <Share2 className="h-4 w-4 mr-2" />
                      Partager
                    </Button>
                    <ReportModal 
                      targetId={campaign.id}
                      campaignId={campaign.id}
                      targetType="campaign"
                      targetName={campaign.title}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Contenu principal */}
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle>Description de la campagne</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {campaign.description}
                  </p>
                </CardContent>
              </Card>

              {/* Plateformes et niches */}
              <Card>
                <CardHeader>
                  <CardTitle>Plateformes et niches ciblées</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Plateformes</h4>
                      <div className="flex flex-wrap gap-2">
                        {campaign.platforms.map((platform) => (
                          <Badge key={platform} variant="secondary" className="flex items-center gap-2">
                            <SocialPlatformIcon platform={platform} size="sm" />
                            <span className="capitalize">{platform}</span>
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Niches</h4>
                      <div className="flex flex-wrap gap-2 ">
                        {campaign.niches.map((niche) => (
                          <Badge key={niche} variant="outline" className='text-gray-900'>
                            {niche}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Exigences */}
              <Card>
                <CardHeader>
                  <CardTitle>Exigences</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {campaign.requirements.map((requirement, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{requirement}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Livrables */}
              <Card>
                <CardHeader>
                  <CardTitle>Livrables attendus</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {campaign.deliverables.map((deliverable, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{deliverable}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Informations clés */}
              <Card>
                <CardHeader>
                  <CardTitle>Informations clés</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Échéance</p>
                      <p className="text-sm text-gray-600">
                        {new Date(campaign.deadline).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Candidatures</p>
                      <p className="text-sm text-gray-600">
                        {campaign.applicationsCount} influenceurs ont postulé
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Localisation</p>
                      <p className="text-sm text-gray-600">
                        {campaign.client.location || 'France'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Budget</p>
                      <p className="text-sm text-gray-600">
                        {campaign.budget.min} DZD - {campaign.budget.max} DZD
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {user.role === 'client' && user.id === campaign.clientId && campaign.status === 'active' && (
                    <Button 
                      variant="outline" 
                      className="w-full text-orange-600 border-orange-300 hover:bg-orange-50"
                      onClick={handleDeactivate}
                    >
                      <PauseCircle className="mr-2 h-4 w-4" />
                      Désactiver la campagne
                    </Button>
                  )}
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/clients/${campaign.client.id}`}>
                      Voir le profil client
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Formulaire de candidature */}
              {user && user.role === 'influencer' && !hasApplied && (
                <Card>
                  <CardHeader>
                    <CardTitle>Postuler à cette campagne</CardTitle>
                    <CardDescription>
                      Envoyez votre proposition personnalisée
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleApply} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="price" className="text-gray-900">Prix proposé (DZD)</Label>
                        <Input
                          id="price"
                          type="number"
                          placeholder="1200"
                          className='bg-white border border-gray-900 text-gray-900'
                          value={proposedPrice}
                          onChange={(e) => setProposedPrice(e.target.value)}
                          required
                          min={campaign.budget.min}
                          max={campaign.budget.max}
                        />
                        <p className="text-xs text-gray-500">
                          Budget: {campaign.budget.min} DZD - {campaign.budget.max} DZD
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="message" className="text-gray-900">Message de motivation</Label>
                        <Textarea
                          id="message"
                          placeholder="Expliquez pourquoi vous êtes le bon choix pour cette campagne..."
                          className='bg-white border border-gray-900 text-gray-900'
                          value={applicationMessage}
                          onChange={(e) => setApplicationMessage(e.target.value)}
                          required
                          rows={4}
                        />
                      </div>
                      
                      <Button 
                        type="submit" 
                        className="w-full" 
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                            Envoi en cours...
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-4 w-4" />
                            Envoyer ma candidature
                          </>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}

              {hasApplied && (
                <Card className="border-green-200 bg-green-50">
                  <CardContent className="pt-6">
                    <div className="text-center space-y-2">
                      <CheckCircle className="h-8 w-8 text-green-600 mx-auto" />
                      <h3 className="font-semibold text-green-900">
                        {currentCollaboration?.status === 'pending' && 'Candidature envoyée !'}
                        {currentCollaboration?.status === 'active' && 'Collaboration en cours'}
                        {currentCollaboration?.status === 'completed' && 'Collaboration terminée'}
                        {currentCollaboration?.status === 'rejected' && 'Candidature refusée'}
                      </h3>
                      <p className="text-sm text-green-700">
                        {currentCollaboration?.status === 'pending' && 'Le client va examiner votre proposition.'}
                        {currentCollaboration?.status === 'active' && 'Vous travaillez actuellement sur cette campagne.'}
                        {currentCollaboration?.status === 'completed' && 'Cette collaboration est terminée.'}
                        {currentCollaboration?.status === 'rejected' && 'Votre candidature n\'a pas été retenue.'}
                      </p>
                      {currentCollaboration && (
                        <Button variant="outline" className="mt-4" asChild>
                          <Link href="/collaborations">
                            Voir mes collaborations
                          </Link>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
      </div>
    </DashboardLayout>
  );
}
