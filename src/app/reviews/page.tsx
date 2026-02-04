'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RatingStars } from '@/components/ui/rating-stars';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Star,
  TrendingUp,
  ThumbsUp,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { reviewsApi } from '@/lib/api';

export default function ReviewsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [reviews, setReviews] = useState<any[]>([]);
  const [pendingReviews, setPendingReviews] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedCollab, setSelectedCollab] = useState<any>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push('/login');
      return;
    }
    loadData();
  }, [user, authLoading]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [reviewsResponse, pendingResponse] = await Promise.all([
        reviewsApi.getMyReviews(),
        reviewsApi.getPendingReviews()
      ]);
      
      if (reviewsResponse.success) {
        const reviewsData = reviewsResponse.data;
        setReviews(Array.isArray(reviewsData) ? reviewsData : reviewsData?.reviews || []);
      }
      
      if (pendingResponse.success) {
        setPendingReviews(Array.isArray(pendingResponse.data) ? pendingResponse.data : []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setReviews([]);
      setPendingReviews([]);
    } finally {
      setIsLoading(false);
    }
  };

  const openRatingModal = (collab: any) => {
    setSelectedCollab(collab);
    setRating(0);
    setComment('');
    setShowRatingModal(true);
  };

  const submitReview = async () => {
    if (!selectedCollab || rating === 0 || !comment.trim()) {
      return;
    }

    try {
      setIsSubmitting(true);
      const reviewedId = user?.role === 'influencer' 
        ? selectedCollab.client_id 
        : selectedCollab.influencer_id;

      const response = await reviewsApi.createReview({
        reviewedId,
        campaignId: selectedCollab.campaign_id,
        rating,
        comment: comment.trim()
      });

      if (response.success) {
        setShowRatingModal(false);
        loadData(); // Reload data
      }
    } catch (error) {
      console.error('Error submitting review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  // Calculate stats
  const reviewsArray = Array.isArray(reviews) ? reviews : [];
  const totalReviews = reviewsArray.length;
  const averageRating = totalReviews > 0 ? reviewsArray.reduce((sum, r) => sum + (r.rating || 0), 0) / totalReviews : 0;
  
  // Rating distribution
  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviewsArray.filter(r => r.rating === rating).length,
    percentage: totalReviews > 0 ? (reviewsArray.filter(r => r.rating === rating).length / totalReviews) * 100 : 0
  }));

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Avis & Évaluations</h1>
          <p className="text-gray-600">Gérez vos avis et évaluez vos collaborations</p>
        </div>

        {/* Pending Reviews Section */}
        {pendingReviews.length > 0 && (
          <Card className="border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-800">
                <AlertCircle className="h-5 w-5" />
                Collaborations à évaluer ({pendingReviews.length})
              </CardTitle>
              <CardDescription>
                Évaluez vos collaborations terminées pour aider la communauté
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingReviews.map((collab) => (
                  <div key={collab.collaboration_id} className="bg-white p-4 rounded-lg border flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={user?.role === 'influencer' ? collab.client_avatar : collab.influencer_avatar} />
                        <AvatarFallback>
                          {(user?.role === 'influencer' ? collab.client_name : collab.influencer_name)?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">
                          {user?.role === 'influencer' ? collab.client_name : collab.influencer_name}
                        </p>
                        <p className="text-sm text-gray-600">{collab.campaign_title}</p>
                        {collab.client_company && (
                          <p className="text-xs text-gray-500">{collab.client_company}</p>
                        )}
                      </div>
                    </div>
                    <Button onClick={() => openRatingModal(collab)}>
                      <Star className="h-4 w-4 mr-2" />
                      Évaluer
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-bold">{averageRating.toFixed(1)}</span>
                <RatingStars rating={averageRating} size="sm" />
              </div>
              <p className="text-xs text-muted-foreground mt-1">Sur 5 étoiles</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total des avis</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalReviews}</div>
              <p className="text-xs text-muted-foreground mt-1">Avis reçus</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux de satisfaction</CardTitle>
              <ThumbsUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {totalReviews > 0 ? ((reviewsArray.filter(r => r.rating >= 4).length / totalReviews) * 100).toFixed(0) : 0}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">4+ étoiles</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Rating Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Distribution des notes</CardTitle>
              <CardDescription>Répartition de vos évaluations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {ratingDistribution.map(({ rating, count, percentage }) => (
                <div key={rating} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 w-16">
                    <span className="text-sm font-medium">{rating}</span>
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Reviews List */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Avis récents</CardTitle>
              <CardDescription>Les derniers avis de vos clients</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
                </div>
              ) : (
                <div className="space-y-6">
                  {reviewsArray.length === 0 ? (
                    <p className="text-center text-gray-300 py-8">Aucun avis pour le moment</p>
                  ) : (
                    reviewsArray.map((review) => (
                      <div key={review.id} className="border-b pb-6 last:border-0 last:pb-0">
                        <div className="flex items-start gap-4">
                          <Avatar>
                            <AvatarImage src={review.reviewer_avatar} />
                            <AvatarFallback>
                              {review.reviewer_name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium">{review.reviewer_name || 'Utilisateur'}</p>
                                <p className="text-sm text-gray-300">
                                  {review.reviewer?.company && `${review.reviewer.company} • `}
                                  {new Date(review.createdAt || review.created_at).toLocaleDateString()}
                                </p>
                              </div>
                              <RatingStars rating={review.rating} size="sm" />
                            </div>
                            {(review.campaign?.title || review.campaign_title) && (
                              <Badge variant="outline" className="mt-2">
                                {review.campaign?.title || review.campaign_title}
                              </Badge>
                            )}
                            <p className="mt-3 text-gray-400">{review.comment}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tips Card */}
        <Card className="bg-white border-none">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white rounded-full shadow-sm">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Améliorez votre note</h3>
                <p className="text-gray-700 mt-1">
                  Voici quelques conseils pour obtenir de meilleurs avis :
                </p>
                <ul className="mt-3 space-y-2 text-gray-600">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                    Communiquez régulièrement avec vos clients
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                    Respectez les délais convenus
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                    Fournissez un contenu de qualité
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                    Demandez des retours après chaque collaboration
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rating Modal */}
      <Dialog open={showRatingModal} onOpenChange={setShowRatingModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Évaluer la collaboration</DialogTitle>
            <DialogDescription>
              Partagez votre expérience avec {user?.role === 'influencer' ? selectedCollab?.client_name : selectedCollab?.influencer_name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Collaboration Info */}
            <div className="bg-gray-100 p-3 rounded-lg">
              <p className="text-sm font-medium">{selectedCollab?.campaign_title}</p>
              <p className="text-xs text-gray-600 mt-1">
                {user?.role === 'influencer' ? selectedCollab?.client_name : selectedCollab?.influencer_name}
              </p>
            </div>

            {/* Rating Stars */}
            <div>
              <label className="block text-sm font-medium mb-2">Votre note *</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-8 w-8 ${
                        star <= rating
                          ? 'text-yellow-500 fill-yellow-500'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-medium mb-2">Votre commentaire *</label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Décrivez votre expérience avec cette collaboration..."
                rows={4}
                className="resize-none"
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowRatingModal(false)}
                disabled={isSubmitting}
              >
                Annuler
              </Button>
              <Button
                className="flex-1"
                onClick={submitReview}
                disabled={isSubmitting || rating === 0 || !comment.trim()}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Envoi...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Publier l&apos;avis
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
