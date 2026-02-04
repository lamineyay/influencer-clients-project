'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { RatingStars } from '@/components/ui/rating-stars';
import { SocialPlatformIcon } from '@/components/ui/social-platform-icon';
import { 
  Edit,
  Save,
  X,
  Camera,
  Plus,
  ExternalLink,
  MapPin,
  Users,
  Star,
  Eye,
  DollarSign,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { usersApi, statsApi } from '@/lib/api';
import { availableNiches } from '@/lib/mock-data';

const languages = ['Français', 'Anglais', 'Espagnol', 'Italien', 'Allemand'];

export default function InfluencerProfilePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState<any>({
    name: '',
    bio: '',
    location: '',
    niches: [],
    languages: [],
    isAvailable: true,
    socialAccounts: [],
    pricing: {}
  });

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push('/login');
      return;
    }
    
    // Fetch full profile data from API
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const response = await usersApi.getProfile();
        const profile = response.data;
        
        setProfileData(profile);
        setFormData({
          name: profile.name || '',
          bio: profile.bio || '',
          location: profile.location || '',
          niches: profile.niches || [],
          languages: profile.languages || [],
          isAvailable: profile.isAvailable !== false,
          socialAccounts: profile.socialAccounts || [],
          pricing: {
            story: profile.pricing?.story || 0,
            post: profile.pricing?.post || 0,
            video: profile.pricing?.video || 0,
            reel: profile.pricing?.reel || 0
          }
        });
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchProfile();
  }, [user, authLoading, router]);

  if (authLoading || isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNicheToggle = (niche: string) => {
    setFormData(prev => ({
      ...prev,
      niches: prev.niches.includes(niche)
        ? prev.niches.filter(n => n !== niche)
        : [...prev.niches, niche]
    }));
  };

  const handleLanguageToggle = (language: string) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.includes(language)
        ? prev.languages.filter(l => l !== language)
        : [...prev.languages, language]
    }));
  };

  const handleSocialAccountChange = (index: number, field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      socialAccounts: prev.socialAccounts.map((account, i) =>
        i === index ? { ...account, [field]: value } : account
      )
    }));
  };

  const handlePricingChange = (type: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      pricing: { ...prev.pricing, [type]: parseInt(value) || 0 }
    }));
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      
      // Format data according to backend schema
      const updateData = {
        name: formData.name,
        bio: formData.bio,
        location: formData.location,
        isAvailable: formData.isAvailable,
        pricing: {
          story: formData.pricing?.story || 0,
          post: formData.pricing?.post || 0,
          video: formData.pricing?.video || 0,
          reel: formData.pricing?.reel || 0
        },
        niches: formData.niches || [],
        languages: formData.languages || [],
        socialAccounts: (formData.socialAccounts || []).map((account: any) => ({
          platform: account.platform,
          username: account.username,
          followers: account.followers || 0,
          url: account.url || '',
          isVerified: account.isVerified || false
        }))
      };

      const response = await usersApi.updateProfile(updateData);
      
      if (response.success) {
        // Refresh profile data from API after saving
        const profileResponse = await usersApi.getProfile();
        const updatedProfile = profileResponse.data;
        
        setProfileData(updatedProfile);
        setFormData({
          name: updatedProfile.name || '',
          bio: updatedProfile.bio || '',
          location: updatedProfile.location || '',
          niches: updatedProfile.niches || [],
          languages: updatedProfile.languages || [],
          isAvailable: updatedProfile.isAvailable !== false,
          socialAccounts: updatedProfile.socialAccounts || [],
          pricing: {
            story: updatedProfile.pricing?.story || 0,
            post: updatedProfile.pricing?.post || 0,
            video: updatedProfile.pricing?.video || 0,
            reel: updatedProfile.pricing?.reel || 0
          }
        });
        setIsEditing(false);
        alert('Profil mis à jour avec succès !');
      } else {
        throw new Error(response.message || 'Erreur lors de la mise à jour');
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      alert(error.message || 'Erreur lors de la mise à jour du profil');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (profileData) {
      setFormData({
        name: profileData.name || '',
        bio: profileData.bio || '',
        location: profileData.location || '',
        niches: profileData.niches || [],
        languages: profileData.languages || [],
        isAvailable: profileData.isAvailable !== false,
        socialAccounts: profileData.socialAccounts || [],
        pricing: {
          story: profileData.pricing?.story || 0,
          post: profileData.pricing?.post || 0,
          video: profileData.pricing?.video || 0,
          reel: profileData.pricing?.reel || 0
        }
      });
    }
    setIsEditing(false);
  };

  const handleViewPublicProfile = () => {
    // Open public influencer profile in new tab
    if (user?.id) {
      router.push(`/influencers/${user.id}`);
    }
  };

  const handleAddSocialAccount = () => {
    // Add a new empty social account to the form
    const newAccount = {
      platform: 'instagram',
      username: '',
      followers: 0,
      url: '',
      verified: false
    };
    setFormData({
      ...formData,
      socialAccounts: [...formData.socialAccounts, newAccount]
    });
    setIsEditing(true); // Automatically enter edit mode
  };

  return (
    <DashboardLayout user={user}>
      <div className="space-y-8">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Mon profil influenceur
            </h1>
            <p className="text-gray-600">
              Gérez votre profil et optimisez votre visibilité auprès des marques
            </p>
          </div>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Modifier le profil
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleCancel}>
                <X className="mr-2 h-4 w-4" />
                Annuler
              </Button>
              <Button onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Sauvegarder
              </Button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contenu principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Message pour profil incomplet */}
            {(!formData.name || !formData.bio || !formData.location || formData.niches.length === 0) && (
              <Card className="bg-orange-50 border-orange-200">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-orange-900 mb-1">
                        Complétez vos informations
                      </h3>
                      <p className="text-sm text-orange-700">
                        Veuillez remplir toutes les informations de votre profil pour commencer à utiliser votre compte et recevoir des offres de collaboration.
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
                  Vos informations de base visibles par les clients
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className='text-sm font-medium text-gray-700'>Nom / Pseudo</Label>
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
                    <Label htmlFor="location" className='text-sm font-medium text-gray-700'>Localisation</Label>
                    {isEditing ? (
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        placeholder="Paris, France"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-900">{formData.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio" className='text-sm font-medium text-gray-700'>Biographie</Label>
                  {isEditing ? (
                    <Textarea
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="Présentez-vous en quelques mots..."
                      rows={4}
                    />
                  ) : (
                    <p className="text-gray-900 leading-relaxed">
                      {formData.bio || 'Aucune biographie ajoutée.'}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Disponible pour de nouvelles collaborations</h4>
                    <p className="text-sm text-gray-600">
                      Les clients pourront vous contacter pour des projets
                    </p>
                  </div>
                  {isEditing ? (
                    <Switch
                      checked={formData.isAvailable}
                      onCheckedChange={(checked) => handleInputChange('isAvailable', checked)}
                    />
                  ) : (
                    <Badge variant={formData.isAvailable ? 'default' : 'secondary'}>
                      {formData.isAvailable ? 'Disponible' : 'Indisponible'}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Niches et langues */}
            <Card>
              <CardHeader>
                <CardTitle>Niches et langues</CardTitle>
                <CardDescription>
                  Définissez vos domaines d&apos;expertise et langues parlées
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label className='text-sm font-medium text-gray-700'>Niches (sélectionnez jusqu&apos;à 5)</Label>
                  {isEditing ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {availableNiches.map((niche) => (
                        <div key={niche} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`niche-${niche}`}
                            checked={formData.niches.includes(niche)}
                            onChange={() => handleNicheToggle(niche)}
                            className="rounded border-gray-300"
                          />
                          <Label htmlFor={`niche-${niche}`} className="text-sm font-medium text-gray-700">
                            {niche}
                          </Label>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {formData.niches.map((niche) => (
                        <Badge key={niche} variant="secondary">
                          {niche}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Label className='text-sm font-medium text-gray-700'>Langues parlées</Label>
                  {isEditing ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {languages.map((language) => (
                        <div key={language} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`lang-${language}`}
                            checked={formData.languages.includes(language)}
                            onChange={() => handleLanguageToggle(language)}
                            className="rounded border-gray-300"
                          />
                          <Label htmlFor={`lang-${language}`} className="text-sm">
                            {language}
                          </Label>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {formData.languages.map((language) => (
                        <Badge key={language} variant="outline">
                          {language}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Réseaux sociaux */}
            <Card>
              <CardHeader>
                <CardTitle>Réseaux sociaux</CardTitle>
                <CardDescription>
                  Vos comptes et statistiques sur les différentes plateformes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.socialAccounts.length === 0 ? (
                  <div className="text-center py-8 text-gray-600">
                    <p>Aucun réseau social ajouté</p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-4"
                      onClick={handleAddSocialAccount}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter un réseau social
                    </Button>
                  </div>
                ) : (
                  formData.socialAccounts.map((account, index) => (
                    <div key={index} className="p-4 border rounded-lg space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <SocialPlatformIcon platform={account.platform} size="md" />
                          <div>
                            <h4 className="font-medium capitalize">{account.platform}</h4>
                            <p className="text-sm text-gray-500">@{account.username}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {account.verified && (
                            <Badge variant="default" className="text-xs">
                              Vérifié
                            </Badge>
                          )}
                          {isEditing && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const newAccounts = formData.socialAccounts.filter((_, i) => i !== index);
                                setFormData({ ...formData, socialAccounts: newAccounts });
                              }}
                            >
                              <X className="h-4 w-4 text-red-500" />
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {isEditing ? (
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Plateforme</Label>
                            <select
                              className="w-full border border-gray-300 rounded-md px-3 py-2"
                              value={account.platform}
                              onChange={(e) => handleSocialAccountChange(index, 'platform', e.target.value)}
                            >
                              <option value="instagram">Instagram</option>
                              <option value="tiktok">TikTok</option>
                              <option value="youtube">YouTube</option>
                              <option value="twitter">Twitter</option>
                              <option value="linkedin">LinkedIn</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <Label>Nom d&apos;utilisateur</Label>
                            <Input
                              value={account.username}
                              onChange={(e) => handleSocialAccountChange(index, 'username', e.target.value)}
                              placeholder="@votre_pseudo"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Nombre de followers</Label>
                            <Input
                              type="number"
                              value={account.followers}
                              onChange={(e) => handleSocialAccountChange(index, 'followers', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>URL du profil</Label>
                            <Input
                              value={account.url || ''}
                              onChange={(e) => handleSocialAccountChange(index, 'url', e.target.value)}
                              placeholder={`https://${account.platform}.com/votre_pseudo`}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              <span>{account.followers.toLocaleString()} followers</span>
                            </div>
                          </div>
                          {account.url && (
                            <Button variant="ghost" className='text-gray-700 hover:bg-gray-900' size="sm" asChild>
                              <a href={account.url} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Tarifs */}
            <Card>
              <CardHeader>
                <CardTitle>Tarifs indicatifs</CardTitle>
                <CardDescription>
                  Vos tarifs pour différents types de contenus (en DZD)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {Object.entries(formData.pricing).map(([type, price]) => (
                    <div key={type} className="space-y-2">
                      <Label htmlFor={`price-${type}`} className="capitalize text-gray-700">
                        {type === 'story' ? 'Story' : 
                         type === 'post' ? 'Post' :
                         type === 'video' ? 'Vidéo' : 'Reel'}
                      </Label>
                      {isEditing ? (
                        <div className="relative">
                          <Input
                            id={`price-${type}`}
                            type="number"
                            value={price}
                            onChange={(e) => handlePricingChange(type, e.target.value)}
                            className="pr-16"
                          />
                          <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                            DZD
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-gray-400" />
                          <span className="font-semibold text-lg text-gray-900">{price} DZD</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Photo de profil */}
            <Card>
              <CardHeader>
                <CardTitle>Photo de profil</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <Avatar className="h-24 w-24 mx-auto">
                  <AvatarImage src={user?.avatar} />
                  <AvatarFallback className="text-lg">
                    {user?.name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                  </AvatarFallback>
                </Avatar>
                <Button variant="outline" size="sm">
                  <Camera className="mr-2 h-4 w-4" />
                  Changer la photo
                </Button>
              </CardContent>
            </Card>

            {/* Statistiques */}
            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center space-y-2">
                  <RatingStars rating={profileData?.rating || 0} size="lg" />
                  <p className="text-sm text-gray-600">
                    Basé sur {profileData?.reviewCount || 0} avis
                  </p>
                </div>
                
                <div className="space-y-3 pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Profil complété</span>
                    <Badge variant="default">{profileData?.profileCompletion || 0}%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Collaborations</span>
                    <span className="font-semibold text-gray-900">{profileData?.collaborationsCount || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Taux de réponse</span>
                    <span className="font-semibold text-green-600">{profileData?.responseRate || 0}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Followers totaux</span>
                    <span className="font-semibold text-gray-900">{profileData?.totalFollowers ? (profileData.totalFollowers / 1000).toFixed(0) + 'K' : '0'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Badges */}
            <Card>
              <CardHeader>
                <CardTitle>Badges et certifications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Badge variant="default" className="w-full justify-center">
                  <Star className="mr-2 h-3 w-3" />
                  Top influenceur
                </Badge>
                <Badge variant="secondary" className="w-full justify-center">
                  <Users className="mr-2 h-3 w-3" />
                  +100K followers
                </Badge>
                <Badge variant="outline" className="w-full justify-center text-gray-700">
                  Membre depuis 2024
                </Badge>
              </CardContent>
            </Card>

            {/* Actions rapides */}
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="outline" 
                  className="bg-white w-full justify-start text-gray-700 hover:bg-gray-900 hover:text-white"
                  onClick={handleViewPublicProfile}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Voir mon profil public
                </Button>
                <Button 
                  variant="outline" 
                  className="bg-white w-full justify-start text-gray-700 hover:bg-gray-900 hover:text-white"
                  onClick={handleAddSocialAccount}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter un réseau social
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
