'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star, Edit2, Trash2, MapPin, Calendar } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Rating } from '@/components/ui/Rating';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useMyReviews, useDeleteReview } from '@/hooks/api/useReviews';
import { formatDate } from '@/lib/utils';

export default function TouristReviewsPage() {
  const { data: reviews, isLoading } = useMyReviews();
  const deleteReview = useDeleteReview();

  const handleDelete = async (reviewId: string) => {
    if (confirm('Are you sure you want to delete this review?')) {
      await deleteReview.mutateAsync(reviewId);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Reviews</h1>
          <p className="mt-1 text-gray-500">
            Reviews you've written for trips you've taken
          </p>
        </div>

        {/* Reviews List */}
        {isLoading ? (
          <PageSpinner />
        ) : !reviews || reviews.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No reviews yet"
            description="After completing a trip, you can share your experience by writing a review."
            action={{
              label: 'View My Bookings',
              onClick: () => (window.location.href = '/tourist/bookings'),
            }}
          />
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <Card key={review.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Rating value={review.rating} showValue={false} />
                      <span className="text-sm text-gray-500">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {review.title}
                    </h3>
                    <p className="mt-2 text-gray-600">{review.comment}</p>

                    {/* Trip Info */}
                    {review.tripId && (
                      <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                        <Link
                          href={`/trips/${review.tripId}`}
                          className="flex items-center gap-1 hover:text-primary-600"
                        >
                          <MapPin className="h-4 w-4" />
                          View Trip
                        </Link>
                      </div>
                    )}

                    {/* Guide Response */}
                    {review.guideResponse && (
                      <div className="mt-4 pl-4 border-l-2 border-primary-200 bg-primary-50 rounded-r-lg p-4">
                        <p className="text-sm font-medium text-primary-700">
                          Guide Response
                        </p>
                        <p className="mt-1 text-sm text-gray-600">
                          {review.guideResponse.comment}
                        </p>
                        <p className="mt-2 text-xs text-gray-500">
                          {formatDate(review.guideResponse.respondedAt)}
                        </p>
                      </div>
                    )}

                    {/* Review Images */}
                    {review.images && review.images.length > 0 && (
                      <div className="mt-4 flex gap-2">
                        {review.images.map((image, index) => (
                          <div
                            key={index}
                            className="w-20 h-20 rounded-lg bg-gray-100"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(review.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

