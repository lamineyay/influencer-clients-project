'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { RatingStars } from '@/components/ui/rating-stars';
import { SocialPlatformIcon } from '@/components/ui/social-platform-icon';
import { 
  MapPin,
  Users,
  Star,
  DollarSign,
  ExternalLink,
  ArrowLeft,
  Mail,
  Globe,
  Calendar,
  Flag,
  Lock,
  UserPlus
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { usersApi } from '@/lib/api';
import { ReportModal } from '@/components/ui/report-modal';
import { InviteCollaborationModal } from '@/components/ui/invite-collaboration-modal';

export default function InfluencerProfileViewPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, [params.id]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const response = await usersApi.getInfluencer(params.id as string);
      if (response.success) {
        setProfile(response.data);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout user={user}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  if (!profile) {
    return (
      <DashboardLayout user={user}>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Profil non trouvé</h2>
          <Button onClick={() => router.back()} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const rating = profile.rating ? parseFloat(profile.rating) : 0;

  return (
    <DashboardLayout user={user}>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
            <div className="flex gap-2">
              {user && user.role === 'client' && (
                <>
                  <InviteCollaborationModal 
                    influencerId={profile.id} 
                    influencerName={profile.name}
                  >
                    <Button variant="default">
                      <UserPlus className="mr-2 h-4 w-4" />
                      Inviter à ma collaboration
                    </Button>
                  </InviteCollaborationModal>
                  <ReportModal 
                    targetId={profile.id} 
                    targetType="profile" 
                    targetName={profile.name}
                  >
                    <Button variant="outline" size="sm">
                      <Flag className="mr-2 h-4 w-4" />
                      Signaler
                    </Button>
                  </ReportModal>
                </>
              )}
            </div>
          </div>
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile.avatar} />
              <AvatarFallback>
                {profile.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'I'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{profile.name}</h1>
              {profile.location && (
                <div className="flex items-center gap-2 mt-2 text-gray-600">
                  <MapPin className="h-4 w-4" />
                  <span>{profile.location}</span>
                </div>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge variant="secondary">Influenceur</Badge>
                {profile.niches && profile.niches.slice(0, 3).map((niche: string) => (
                  <Badge key={niche} variant="outline">{niche}</Badge>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-3">
                <RatingStars rating={rating} size="sm" />
                <span className="text-sm text-gray-600">
                  ({profile.reviewCount || 0} avis)
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            {profile.bio && (
              <Card>
                <CardHeader>
                  <CardTitle>À propos</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap">{profile.bio}</p>
                </CardContent>
              </Card>
            )}

            {/* Social Accounts */}
            {profile.socialAccounts && profile.socialAccounts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    Réseaux sociaux
                    {profile.contactInfoHidden && (
                      <Badge variant="secondary" className="text-xs">
                        <Lock className="h-3 w-3 mr-1" />
                        Infos cachées
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    {profile.contactInfoHidden 
                      ? 'Les informations de contact sont visibles uniquement avec une collaboration active'
                      : 'Présence sur les plateformes sociales'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profile.socialAccounts.map((account: any, index: number) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <SocialPlatformIcon platform={account.platform} size="md" />
                          <div>
                            <h4 className="font-medium capitalize">{account.platform}</h4>
                            <p className="text-sm text-gray-600">
                              {account.username === '***' ? (
                                <span className="flex items-center gap-1">
                                  <Lock className="h-3 w-3" />
                                  Masqué
                                </span>
                              ) : (
                                `@${account.username}`
                              )}
                            </p>
                          </div>
                        </div>
                        {account.verified && (
                          <Badge variant="default" className="text-xs">
                            Vérifié
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            <span>{(account.followers || 0).toLocaleString()} followers</span>
                          </div>
                        </div>
                        {account.url && (
                          <Button variant="ghost" size="sm" asChild>
                            <a href={account.url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Pricing */}
            {profile.pricing && Object.keys(profile.pricing).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Tarifs indicatifs</CardTitle>
                  <CardDescription>Prix par type de contenu</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {Object.entries(profile.pricing).map(([type, price]: [string, any]) => (
                      <div key={type} className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="text-gray-600 capitalize">
                          {type === 'story' ? 'Story' : 
                           type === 'post' ? 'Post' :
                           type === 'video' ? 'Vidéo' : 'Reel'}
                        </span>
                        <span className="font-semibold flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          {price} DZD
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Languages */}
            {profile.languages && profile.languages.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Langues parlées</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {profile.languages.map((language: string) => (
                      <Badge key={language} variant="secondary">
                        {language}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Informations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile.email ? (
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-sm font-medium">{profile.email}</p>
                    </div>
                  </div>
                ) : profile.contactInfoHidden ? (
                  <div className="flex items-center gap-3 text-gray-500">
                    <Lock className="h-5 w-5" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-sm font-medium">Caché sans collaboration</p>
                    </div>
                  </div>
                ) : null}

                {profile.location && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Localisation</p>
                      <p className="text-sm font-medium">{profile.location}</p>
                    </div>
                  </div>
                )}

                {profile.createdAt && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Membre depuis</p>
                      <p className="text-sm font-medium">
                        {new Date(profile.createdAt).toLocaleDateString('fr-FR', { 
                          year: 'numeric', 
                          month: 'long' 
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm text-gray-600">Note moyenne</span>
                  </div>
                  <span className="font-semibold">{rating.toFixed(1)}/5</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-600">Avis reçus</span>
                  </div>
                  <span className="font-semibold">{profile.reviewCount || 0}</span>
                </div>
                {profile.totalFollowers && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-purple-600" />
                      <span className="text-sm text-gray-600">Followers totaux</span>
                    </div>
                    <span className="font-semibold">
                      {(profile.totalFollowers / 1000).toFixed(0)}K
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
