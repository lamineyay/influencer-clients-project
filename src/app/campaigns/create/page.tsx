'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
  Save,
  Send
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { campaignsApi } from '@/lib/api';
import { availableNiches } from '@/lib/mock-data';

const platforms = ['instagram', 'tiktok', 'youtube', 'twitter', 'linkedin'];

export default function CreateCampaignPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budgetMin: '',
    budgetMax: '',
    deadline: '',
    platforms: [] as string[],
    niches: [] as string[],
    requirements: [''],
    deliverables: ['']
  });

  const currentUser = user || {
    name: 'Marie Dubois',
    role: 'client' as const,
    avatar: '/avatars/marie.jpg'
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

  const handleSubmit = async (status: 'draft' | 'active') => {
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
        status
      };

      const response = await campaignsApi.createCampaign(campaignData);
      
      if (response.success) {
        alert('Campagne créée avec succès !');
        router.push('/campaigns');
      } else {
        alert('Erreur lors de la création de la campagne: ' + (response.error || 'Erreur inconnue'));
      }
    } catch (error) {
      console.error('Error creating campaign:', error);
      alert('Erreur lors de la création de la campagne');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild className='text-gray-900'>
            <Link href="/campaigns">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Créer une campagne</h1>
            <p className="text-gray-600">Définissez les détails de votre nouvelle campagne</p>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-gray-900">Informations générales</CardTitle>
              <CardDescription>Les informations de base de votre campagne</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-gray-900">Titre de la campagne *</Label>
                <Input
                  id="title"
                  placeholder="Ex: Lancement nouvelle collection été"
                  className="bg-white border border-gray-900 text-gray-900"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-900">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Décrivez votre campagne en détail..."
                  className="bg-white border border-gray-900 text-gray-900"
                  rows={4}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="budgetMin" className="text-gray-900">Budget minimum (DZD) *</Label>
                  <Input
                    id="budgetMin"
                    type="number"
                    placeholder="500"
                    className="bg-white border border-gray-900 text-gray-900"
                    value={formData.budgetMin}
                    onChange={(e) => handleInputChange('budgetMin', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="budgetMax" className="text-gray-900">Budget maximum (DZD) *</Label>
                  <Input
                    id="budgetMax"
                    type="number"
                    placeholder="2000"
                    className="bg-white border border-gray-900 text-gray-900"
                    value={formData.budgetMax}
                    onChange={(e) => handleInputChange('budgetMax', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deadline" className="text-gray-900">Date limite *</Label>
                  <Input
                    id="deadline"
                    type="date"
                    className="bg-white border border-gray-900 text-gray-900"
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
              <CardTitle>Plateformes</CardTitle>
              <CardDescription>Sélectionnez les réseaux sociaux ciblés</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 ">
                {platforms.map((platform) => (
                  <Badge
                    key={platform}
                    variant={formData.platforms.includes(platform) ? 'default' : 'outline'}
                    className={`cursor-pointer capitalize py-2 px-4 ${formData.platforms.includes(platform) ? 'text-white' : 'text-gray-900'}`}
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
              <CardTitle>Niches</CardTitle>
              <CardDescription>Sélectionnez les domaines pertinents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {availableNiches.map((niche) => (
                  <Badge
                    key={niche}
                    variant={formData.niches.includes(niche) ? 'default' : 'outline'}
                    className= {`cursor-pointer py-2 px-4 ${formData.niches.includes(niche) ? 'text-white' : 'text-gray-900'}`}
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
              <CardDescription>Les critères que les influenceurs doivent remplir</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.requirements.map((requirement, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Ex: Minimum 50k followers"
                    className="bg-white border border-gray-900 text-gray-900"
                    value={requirement}
                    onChange={(e) => updateRequirement(index, e.target.value)}
                  />
                  {formData.requirements.length > 1 && (
                    <Button
                      variant="ghost"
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
              <CardDescription>Ce que vous attendez des influenceurs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.deliverables.map((deliverable, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Ex: 1 post Instagram avec photos"
                    className="bg-white border border-gray-900 text-gray-900"
                    value={deliverable}
                    onChange={(e) => updateDeliverable(index, e.target.value)}
                  />
                  {formData.deliverables.length > 1 && (
                    <Button
                      variant="ghost"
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
          <div className="flex justify-end gap-4">
            <Button
              variant="outline"
              onClick={() => handleSubmit('draft')}
              disabled={isLoading}
            >
              <Save className="h-4 w-4 mr-2" />
              Enregistrer comme brouillon
            </Button>
            <Button
              onClick={() => handleSubmit('active')}
              disabled={isLoading}
            >
              <Send className="h-4 w-4 mr-2" />
              Publier la campagne
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
