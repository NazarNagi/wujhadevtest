'use client';

import { Star, Eye, EyeOff, Flag, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useReportedReviews, useHideReview, useRestoreReview } from '@/hooks/api/useReviews';
import { formatDate } from '@/lib/utils';

export default function AdminReviewsPage() {
  const { data: reviews, isLoading } = useReportedReviews();
  const hideReview = useHideReview();
  const restoreReview = useRestoreReview();

  const handleHide = async (id: string) => {
    if (confirm('Hide this review from public view?')) {
      await hideReview.mutateAsync(id);
    }
  };

  const handleRestore = async (id: string) => {
    if (confirm('Restore this review to public view?')) {
      await restoreReview.mutateAsync(id);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Review Moderation</h1>
          <p className="mt-1 text-gray-500">
            Review and moderate reported content
          </p>
        </div>

        {/* Reported Reviews */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flag className="h-5 w-5 text-red-600" />
              Reported Reviews
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <PageSpinner />
            ) : !reviews || reviews.length === 0 ? (
              <EmptyState
                icon={Star}
                title="No reported reviews"
                description="All reviews have been moderated."
              />
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="p-6 rounded-lg border border-red-200 bg-red-50"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Rating value={review.rating} showValue={false} size="sm" />
                          <Badge variant="danger">Reported</Badge>
                          <StatusBadge status={review.status} />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {review.title}
                        </h3>
                        <p className="mt-2 text-gray-600">{review.comment}</p>
                        <div className="mt-4 text-sm text-gray-500">
                          <p>Posted: {formatDate(review.createdAt)}</p>
                          {review.tripId && <p>Trip ID: {review.tripId}</p>}
                          {review.guideId && <p>Guide ID: {review.guideId}</p>}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        {review.status === 'visible' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleHide(review.id)}
                            isLoading={hideReview.isPending}
                            className="text-red-600"
                          >
                            <EyeOff className="h-4 w-4 mr-1" />
                            Hide
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRestore(review.id)}
                            isLoading={restoreReview.isPending}
                            className="text-green-600"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Restore
                          </Button>
                        )}
                        <Button variant="ghost" size="sm">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Dismiss Report
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

