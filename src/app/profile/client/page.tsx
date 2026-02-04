'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { ImageUpload } from '@/components/ui/image-upload';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/auth-context';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Calendar,
  Users,
  Target,
  TrendingUp,
  Edit,
  Save,
  X,
  Star,
  BarChart3,
  DollarSign,
  ExternalLink,
  Camera,
  AlertTriangle,
  Heart
} from 'lucide-react';
import { usersApi, statsApi } from '@/lib/api';

const availableIndustries = ['E-commerce', 'Mode', 'Beauté', 'Tech', 'Alimentation', 'Sport', 'Lifestyle'];

export default function ClientProfilePage() {
  const { user, refreshUser, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [profileImage, setProfileImage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [profileData, setProfileData] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    industry: '',
    website: '',
    description: '',
    location: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push('/login');
      return;
    }
    
    const fetchProfile = async () => {
      try {
        const response = await usersApi.getProfile();
        const profile = response.data;
        
        if (profile) {
          setProfileData(profile);
          setProfileImage(profile.avatar || '');
          setFormData({
            name: profile.name || '',
            company: profile.companyName || '',
            industry: profile.industry || '',
            website: profile.website || '',
            description: profile.companyDescription || '',
            location: '',
            email: profile.email || '',
            phone: ''
          });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };
    
    fetchProfile();
    loadStats();
  }, [user, authLoading, router]);

  const loadStats = async () => {
    try {
      const response = await statsApi.getClientStats();
      if (response.success && response.data) {
        setStats(response.data);
      } else {
        console.warn('Failed to load stats:', response.message || response.error);
        setStats({
          activeCampaigns: 0,
          totalBudget: 0,
          totalApplications: 0,
          pendingApplications: 0,
          completedCollaborations: 0,
          recentCampaigns: []
        });
      }
    } catch (error) {
      console.error('Error loading stats:', error);
      setStats({
        activeCampaigns: 0,
        totalBudget: 0,
        totalApplications: 0,
        pendingApplications: 0,
        completedCollaborations: 0,
        recentCampaigns: []
      });
    }
  };

  useEffect(() => {
    if (profileData) {
      setFormData({
        name: profileData.name || '',
        company: profileData.companyName || '',
        industry: profileData.industry || '',
        website: profileData.website || '',
        description: profileData.companyDescription || '',
        location: '',
        email: profileData.email || '',
        phone: ''
      });
      setProfileImage(profileData.avatar || '');
    }
  }, [profileData]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      const response = await usersApi.updateProfile(formData);
      if (response.success) {
        // Refresh profile from API
        const profileResponse = await usersApi.getProfile();
        setProfileData(profileResponse.data);
        await refreshUser();
        setIsEditing(false);
        alert('Profil mis à jour avec succès !');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Erreur lors de la mise à jour du profil');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (profileData) {
      setFormData({
        name: profileData.name || '',
        company: profileData.companyName || '',
        industry: profileData.industry || '',
        website: profileData.website || '',
        description: profileData.companyDescription || '',
        location: '',
        email: profileData.email || '',
        phone: ''
      });
    }
    setIsEditing(false);
  };

  const handleImageChange = (newImageUrl: string) => {
    setProfileImage(newImageUrl);
    // TODO: Sauvegarder l'image dans le backend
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
      <motion.div 
        className="space-y-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Mon profil client
            </h1>
            <p className="text-gray-600">
              Gérez vos informations professionnelles et votre présence sur la plateforme
            </p>
          </div>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Modifier le profil
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleCancel} disabled={isLoading}>
                <X className="mr-2 h-4 w-4" />
                Annuler
              </Button>
              <Button onClick={handleSave} disabled={isLoading}>
                <Save className="mr-2 h-4 w-4" />
                {isLoading ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Sidebar avec photo de profil */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardContent className="p-6 text-center">
                <ImageUpload
                  currentImage={profileImage}
                  fallbackText={user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                  onImageChange={handleImageChange}
                  className="mx-auto"
                />
                <div className="mt-4">
                  <h3 className="text-lg font-semibold text-gray-900">{formData.name}</h3>
                  <p className="text-gray-500">{formData.company}</p>
                  <Badge variant="secondary" className="mt-2">
                    Client
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Statistiques rapides */}
            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-600">Campagnes actives</span>
                  </div>
                  <span className="font-semibold text-gray-900">{stats?.activeCampaigns || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-600">Collaborations</span>
                  </div>
                  <span className="font-semibold text-gray-900">{stats?.totalCollaborations || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-red-500" />
                    <span className="text-sm text-gray-600">Note moyenne</span>
                  </div>
                  <span className="font-semibold text-gray-900">{stats?.averageRating || '0.0'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-purple-600" />
                    <span className="text-sm text-gray-600">Budget total</span>
                  </div>
                  <span className="font-semibold text-gray-900">{(stats?.totalBudget || 0).toLocaleString()} DZD</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contenu principal */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="general" className="w-full">
              <TabsList className="grid w-full grid-cols-1">
                <TabsTrigger value="general">Général</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-6">
                {/* Message pour profil incomplet */}
                {(!formData.name || !formData.company || !formData.industry || !formData.description) && (
                  <Card className="bg-orange-50 border-orange-200">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                        <div>
                          <h3 className="font-semibold text-orange-900 mb-1">
                            Complétez vos informations
                          </h3>
                          <p className="text-sm text-orange-700">
                            Veuillez remplir toutes les informations de votre profil pour commencer à utiliser votre compte et créer des campagnes.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
                {/* Informations de base */}
                <Card>
                      <CardHeader>
                        <CardTitle>Informations générales</CardTitle>
                        <CardDescription>
                          Vos informations de base visibles par les influenceurs
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="name" className="text-sm font-medium text-gray-700">Nom / Nom de contact</Label>
                            {isEditing ? (
                              <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                              />
                            ) : (
                              <p className="text-gray-900 font-medium">{formData.name}</p>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="company" className="text-sm font-medium text-gray-700">Entreprise</Label>
                            {isEditing ? (
                              <Input
                                id="company"
                                value={formData.company}
                                onChange={(e) => handleInputChange('company', e.target.value)}
                                placeholder="Beauty Brand Co"
                              />
                            ) : (
                              <p className="text-gray-900 font-medium">{formData.company}</p>
                            )}
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="industry" className="text-sm font-medium text-gray-700">Secteur d&apos;activité</Label>
                            {isEditing ? (
                              <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Sélectionnez un secteur" />
                                </SelectTrigger>
                                <SelectContent>
                                  {availableIndustries.map((industry) => (
                                    <SelectItem key={industry} value={industry}>
                                      {industry}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <p className="text-gray-900 font-medium">{formData.industry}</p>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="location" className="text-sm font-medium text-gray-700">Localisation</Label>
                            {isEditing ? (
                              <Input
                                id="location"
                                value={formData.location}
                                onChange={(e) => handleInputChange('location', e.target.value)}
                                placeholder="Paris, France"
                              />
                            ) : (
                              <p className="text-gray-900 font-medium">{formData.location}</p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="website" className="text-sm font-medium text-gray-700">Site web</Label>
                          {isEditing ? (
                            <Input
                              id="website"
                              type="url"
                              value={formData.website}
                              onChange={(e) => handleInputChange('website', e.target.value)}
                              placeholder="https://votre-site.com"
                            />
                          ) : (
                            <div className="flex items-center gap-2">
                              <Globe className="h-4 w-4 text-gray-400" />
                              <a 
                                href={formData.website} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-500 flex items-center gap-1"
                              >
                                {formData.website}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="description" className="text-sm font-medium text-gray-700">Description de l&apos;entreprise</Label>
                          {isEditing ? (
                            <Textarea
                              id="description"
                              value={formData.description}
                              onChange={(e) => handleInputChange('description', e.target.value)}
                              placeholder="Décrivez votre entreprise, vos valeurs et vos objectifs..."
                              rows={4}
                            />
                          ) : (
                            <p className="text-gray-700 leading-relaxed">
                              {formData.description || 'Aucune description ajoutée.'}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </motion.div>
        </DashboardLayout>
      );
    }
