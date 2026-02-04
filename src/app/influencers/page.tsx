'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RatingStars } from '@/components/ui/rating-stars';
import { SocialPlatformIcon } from '@/components/ui/social-platform-icon';
import { 
  Search, 
  Filter,
  MapPin,
  Users
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { usersApi, statsApi } from '@/lib/api';

export default function InfluencersPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNiche, setSelectedNiche] = useState<string>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [influencers, setInfluencers] = useState<any[]>([]);
  const [availableNiches, setAvailableNiches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedNiche, selectedPlatform, searchTerm]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Load niches if not loaded
      if (availableNiches.length === 0) {
        const nichesResponse = await statsApi.getNiches();
        if (nichesResponse.success && nichesResponse.data) {
          setAvailableNiches((nichesResponse.data as string[]) || []);
        }
      }

      // Load influencers with filters
      const params: any = { limit: 20 };
      if (searchTerm) params.search = searchTerm;
      if (selectedNiche !== 'all') params.niche = selectedNiche;
      if (selectedPlatform !== 'all') params.platform = selectedPlatform;

      const response = await usersApi.getInfluencers(params);
      if (response.success) {
        setInfluencers((response.data as any)?.influencers || response.data || []);
      }
    } catch (error) {
      console.error('Error loading influencers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const platforms = ['instagram', 'tiktok', 'youtube', 'twitter', 'linkedin'];

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Trouver des Influenceurs</h1>
          <p className="text-gray-600">Découvrez des créateurs de contenu pour vos campagnes</p>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-900" />
                <Input
                  placeholder="Rechercher par nom ou bio..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white text-gray-900"
                />
              </div>
            </div>

            {/* Platform Filter */}
            <div>
              <p className="text-sm font-medium text-gray-400 mb-2">Plateforme</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedPlatform === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPlatform('all')}
                  className={selectedPlatform !== 'all' ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-900' : ''}
                >
                  Toutes
                </Button>
                {platforms.map((platform) => (
                  <Button
                    key={platform}
                    variant={selectedPlatform === platform ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedPlatform(platform)}
                    className={`capitalize ${selectedPlatform !== platform ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-900' : ''}`}
                  >
                    {platform}
                  </Button>
                ))}
              </div>
            </div>

            {/* Niche Filter */}
            <div>
              <p className="text-sm font-medium text-gray-400 mb-2">Niche</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedNiche === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedNiche('all')}
                  className={selectedNiche !== 'all' ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-900' : ''}
                >
                  Toutes
                </Button>
                {availableNiches.slice(0, 10).map((niche) => (
                  <Button
                    key={niche}
                    variant={selectedNiche === niche ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedNiche(niche)}
                    className={selectedNiche !== niche ? 'bg-white text-gray-900 border-gray-200 hover:bg-gray-900' : ''}
                  >
                    {niche}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results count */}
        {!isLoading && (
          <p className="text-sm text-gray-400">
            {influencers.length} influenceur{influencers.length > 1 ? 's' : ''} trouvé{influencers.length > 1 ? 's' : ''}
          </p>
        )}

        {/* Influencers Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
          </div>
        ) : influencers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Aucun influenceur trouvé</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {influencers.map((influencer) => (
              <Card key={influencer.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  {/* Avatar */}
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={influencer.avatar} />
                    <AvatarFallback className="text-xl">
                      {influencer.name.split(' ').map((n: string) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>

                  {/* Name & Status */}
                  <div>
                    <h3 className="font-semibold text-lg">{influencer.name}</h3>
                    <div className="flex items-center justify-center gap-2 mt-1">
                      {influencer.isAvailable ? (
                        <Badge variant="default" className="bg-green-100 text-green-600">
                          Disponible
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          Non disponible
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-2">
                    <RatingStars rating={influencer.rating} size="sm" />
                    <span className="text-sm text-gray-500">({influencer.reviewCount} avis)</span>
                  </div>

                  {/* Location */}
                  {influencer.location && (
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      <span>{influencer.location}</span>
                    </div>
                  )}

                  {/* Niches */}
                  <div className="flex flex-wrap justify-center gap-1">
                    {(influencer.niches || []).slice(0, 3).map((niche: string, i: number) => (
                      <Badge key={i} variant="outline" className="text-xs text-gray-700">
                        {niche}
                      </Badge>
                    ))}
                  </div>

                  {/* Social Accounts */}
                  <div className="flex items-center gap-4">
                    {(influencer.socialAccounts || []).slice(0, 3).map((account: any) => (
                      <div key={account.platform} className="flex items-center gap-1 text-sm">
                        <SocialPlatformIcon platform={account.platform} size="sm" />
                        <span className="text-gray-900">
                          {account.followers >= 1000 
                            ? `${(account.followers / 1000).toFixed(0)}K`
                            : account.followers}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Pricing */}
                  <div className="text-sm text-gray-600">
                    À partir de <span className="font-semibold text-gray-900">{influencer.priceStory || influencer.pricing?.story || 0} DZD</span> / story
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 w-full">
                    <Button variant="outline" className="flex-1" asChild>
                      <Link href={`/influencers/${influencer.id}`}>
                        Voir profil
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        )}

        {!isLoading && influencers.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500">Aucun influenceur ne correspond à vos critères</p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedNiche('all');
                  setSelectedPlatform('all');
                }}
              >
                Réinitialiser les filtres
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
