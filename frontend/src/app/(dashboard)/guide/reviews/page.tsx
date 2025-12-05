'use client';

import { useState } from 'react';
import { Star, MessageCircle, Calendar, MapPin } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Rating } from '@/components/ui/Rating';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useRespondToReview } from '@/hooks/api/useReviews';
import { formatDate } from '@/lib/utils';
import type { Review } from '@/types';

export default function GuideReviewsPage() {
  const [respondingTo, setRespondingTo] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['guide', 'reviews'],
    queryFn: () => apiClient.get<Review[]>('/guide/reviews'),
  });

  const respondToReview = useRespondToReview();

  const handleRespond = async (reviewId: string) => {
    if (responseText.trim()) {
      await respondToReview.mutateAsync({ reviewId, comment: responseText });
      setRespondingTo(null);
      setResponseText('');
    }
  };

  // Calculate stats
  const avgRating = reviews?.length 
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
    : 0;
  const ratingCounts = [5, 4, 3, 2, 1].map(
    (rating) => reviews?.filter((r) => r.rating === rating).length || 0
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
          <p className="mt-1 text-gray-500">
            See what travelers are saying about your tours
          </p>
        </div>

        {isLoading ? (
          <PageSpinner />
        ) : !reviews || reviews.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No reviews yet"
            description="Reviews from travelers will appear here after they complete your tours."
          />
        ) : (
          <>
            {/* Stats Card */}
            <Card className="p-6">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Average Rating */}
                <div className="text-center">
                  <p className="text-5xl font-bold text-gray-900">{avgRating.toFixed(1)}</p>
                  <Rating value={avgRating} showValue={false} size="lg" className="justify-center mt-2" />
                  <p className="text-gray-500 mt-2">{reviews.length} reviews</p>
                </div>

                {/* Rating Distribution */}
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating, index) => (
                    <div key={rating} className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 w-3">{rating}</span>
                      <Star className="h-4 w-4 text-secondary-500 fill-secondary-500" />
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-secondary-500 rounded-full"
                          style={{
                            width: `${(ratingCounts[index] / reviews.length) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm text-gray-500 w-8">{ratingCounts[index]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Reviews List */}
            <div className="space-y-4">
              {reviews.map((review) => (
                <Card key={review.id} className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar firstName="User" size="md" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Rating value={review.rating} showValue={false} size="sm" />
                        <span className="text-sm text-gray-500">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-semibold text-gray-900">{review.title}</h3>
                      <p className="mt-2 text-gray-600">{review.comment}</p>

                      {/* Trip Info */}
                      {review.tripId && (
                        <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                          <MapPin className="h-4 w-4" />
                          <span>Trip review</span>
                        </div>
                      )}

                      {/* Response Section */}
                      {review.guideResponse ? (
                        <div className="mt-4 pl-4 border-l-2 border-primary-200 bg-primary-50 rounded-r-lg p-4">
                          <p className="text-sm font-medium text-primary-700">Your Response</p>
                          <p className="mt-1 text-sm text-gray-600">
                            {review.guideResponse.comment}
                          </p>
                          <p className="mt-2 text-xs text-gray-500">
                            {formatDate(review.guideResponse.respondedAt)}
                          </p>
                        </div>
                      ) : respondingTo === review.id ? (
                        <div className="mt-4 space-y-3">
                          <textarea
                            value={responseText}
                            onChange={(e) => setResponseText(e.target.value)}
                            placeholder="Write your response..."
                            className="w-full rounded-lg border border-gray-200 px-4 py-3 min-h-[100px]"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleRespond(review.id)}
                              isLoading={respondToReview.isPending}
                            >
                              Submit Response
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRespondingTo(null);
                                setResponseText('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-4"
                          onClick={() => setRespondingTo(review.id)}
                          leftIcon={<MessageCircle className="h-4 w-4" />}
                        >
                          Respond
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

