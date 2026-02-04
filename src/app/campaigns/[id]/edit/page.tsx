'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft,
  Plus,
  X,
  Save
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { campaignsApi } from '@/lib/api';
import { availableNiches } from '@/lib/mock-data';

const platforms = ['instagram', 'tiktok', 'youtube', 'twitter', 'linkedin'];

export default function EditCampaignPage() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;
  const { user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budgetMin: '',
    budgetMax: '',
    deadline: '',
    platforms: [] as string[],
    niches: [] as string[],
    requirements: [''],
    deliverables: [''],
    status: 'draft'
  });

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push('/login');
      return;
    }

    loadCampaign();
  }, [user, authLoading, campaignId]);

  const loadCampaign = async () => {
    try {
      setIsLoadingData(true);
      const response = await campaignsApi.getCampaign(campaignId);
      
      if (response.success && response.data) {
        const campaign = response.data;
        setFormData({
          title: campaign.title || '',
          description: campaign.description || '',
          budgetMin: String(campaign.budgetMin || campaign.budget_min || ''),
          budgetMax: String(campaign.budgetMax || campaign.budget_max || ''),
          deadline: campaign.deadline ? campaign.deadline.split('T')[0] : '',
          platforms: campaign.platforms || [],
          niches: campaign.niches || [],
          requirements: campaign.requirements && campaign.requirements.length > 0 ? campaign.requirements : [''],
          deliverables: campaign.deliverables && campaign.deliverables.length > 0 ? campaign.deliverables : [''],
          status: campaign.status || 'draft'
        });
      }
    } catch (error) {
      console.error('Error loading campaign:', error);
      alert('Erreur lors du chargement de la campagne');
      router.push('/campaigns');
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const togglePlatform = (platform: string) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform]
    }));
  };

  const toggleNiche = (niche: string) => {
    setFormData(prev => ({
      ...prev,
      niches: prev.niches.includes(niche)
        ? prev.niches.filter(n => n !== niche)
        : [...prev.niches, niche]
    }));
  };

  const addRequirement = () => {
    setFormData(prev => ({
      ...prev,
      requirements: [...prev.requirements, '']
    }));
  };

  const updateRequirement = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.map((r, i) => i === index ? value : r)
    }));
  };

  const removeRequirement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index)
    }));
  };

  const addDeliverable = () => {
    setFormData(prev => ({
      ...prev,
      deliverables: [...prev.deliverables, '']
    }));
  };

  const updateDeliverable = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      deliverables: prev.deliverables.map((d, i) => i === index ? value : d)
    }));
  };

  const removeDeliverable = (index: number) => {
    setFormData(prev => ({
      ...prev,
      deliverables: prev.deliverables.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!formData.title || !formData.description || !formData.budgetMin || !formData.budgetMax || !formData.deadline) {
        alert('Veuillez remplir tous les champs obligatoires');
        setIsLoading(false);
        return;
      }

      if (formData.platforms.length === 0) {
        alert('Veuillez sélectionner au moins une plateforme');
        setIsLoading(false);
        return;
      }

      if (formData.niches.length === 0) {
        alert('Veuillez sélectionner au moins une niche');
        setIsLoading(false);
        return;
      }

      const campaignData = {
        title: formData.title,
        description: formData.description,
        budgetMin: parseInt(formData.budgetMin),
        budgetMax: parseInt(formData.budgetMax),
        deadline: formData.deadline,
        platforms: formData.platforms,
        niches: formData.niches,
        requirements: formData.requirements.filter(r => r.trim() !== ''),
        deliverables: formData.deliverables.filter(d => d.trim() !== ''),
        status: formData.status
      };

      const response = await campaignsApi.updateCampaign(campaignId, campaignData);
      
      if (response.success) {
        alert('Campagne mise à jour avec succès !');
        router.push('/campaigns');
      } else {
        alert('Erreur lors de la mise à jour: ' + (response.message || 'Erreur inconnue'));
      }
    } catch (error) {
      console.error('Error updating campaign:', error);
      alert('Erreur lors de la mise à jour de la campagne');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || !user || isLoadingData) {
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
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/campaigns">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Modifier la campagne</h1>
            <p className="text-gray-600">Mettez à jour les détails de votre campagne</p>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Informations générales</CardTitle>
              <CardDescription>Les informations de base de votre campagne</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titre de la campagne *</Label>
                <Input
                  id="title"
                  placeholder="Ex: Lancement nouvelle collection été"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Décrivez votre campagne en détail..."
                  rows={4}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="budgetMin">Budget minimum (DZD) *</Label>
                  <Input
                    id="budgetMin"
                    type="number"
                    placeholder="500"
                    value={formData.budgetMin}
                    onChange={(e) => handleInputChange('budgetMin', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="budgetMax">Budget maximum (DZD) *</Label>
                  <Input
                    id="budgetMax"
                    type="number"
                    placeholder="2000"
                    value={formData.budgetMax}
                    onChange={(e) => handleInputChange('budgetMax', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deadline">Date limite *</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => handleInputChange('deadline', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Platforms */}
          <Card>
            <CardHeader>
              <CardTitle>Plateformes *</CardTitle>
              <CardDescription>Sélectionnez les plateformes pour cette campagne</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {platforms.map((platform) => (
                  <Badge
                    key={platform}
                    variant={formData.platforms.includes(platform) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => togglePlatform(platform)}
                  >
                    {platform}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Niches */}
          <Card>
            <CardHeader>
              <CardTitle>Niches *</CardTitle>
              <CardDescription>Sélectionnez les niches concernées</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {availableNiches.map((niche) => (
                  <Badge
                    key={niche}
                    variant={formData.niches.includes(niche) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleNiche(niche)}
                  >
                    {niche}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle>Exigences</CardTitle>
              <CardDescription>Les critères que l'influenceur doit respecter</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.requirements.map((req, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Ex: Minimum 10k followers"
                    value={req}
                    onChange={(e) => updateRequirement(index, e.target.value)}
                  />
                  {formData.requirements.length > 1 && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => removeRequirement(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addRequirement}>
                <Plus className="h-4 w-4 mr-1" />
                Ajouter une exigence
              </Button>
            </CardContent>
          </Card>

          {/* Deliverables */}
          <Card>
            <CardHeader>
              <CardTitle>Livrables</CardTitle>
              <CardDescription>Ce que l'influenceur doit produire</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.deliverables.map((deliverable, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Ex: 3 posts Instagram + 2 stories"
                    value={deliverable}
                    onChange={(e) => updateDeliverable(index, e.target.value)}
                  />
                  {formData.deliverables.length > 1 && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => removeDeliverable(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addDeliverable}>
                <Plus className="h-4 w-4 mr-1" />
                Ajouter un livrable
              </Button>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-4 justify-end">
            <Button variant="outline" onClick={() => router.push('/campaigns')}>
              Annuler
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Enregistrer
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
