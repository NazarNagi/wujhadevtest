'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, MapPin, Eye, Ban, Star, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useAdminTrips, useSuspendTrip, useRestoreTrip, useFeatureTrip } from '@/hooks/api/useAdmin';
import { formatCurrency } from '@/lib/utils';

export default function AdminTripsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminTrips({ page, status: statusFilter || undefined });
  const suspendTrip = useSuspendTrip();
  const restoreTrip = useRestoreTrip();
  const featureTrip = useFeatureTrip();

  const handleSuspend = async (id: string) => {
    const reason = prompt('Reason for suspension:');
    if (reason) {
      await suspendTrip.mutateAsync({ id, reason });
    }
  };

  const handleRestore = async (id: string) => {
    await restoreTrip.mutateAsync(id);
  };

  const handleFeature = async (id: string) => {
    await featureTrip.mutateAsync(id);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trip Management</h1>
          <p className="mt-1 text-gray-500">
            Moderate and manage all trips
          </p>
        </div>

        {/* Filters */}
        <div className="flex gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-4 py-2"
          >
            <option value="">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* Trips List */}
        {isLoading ? (
          <PageSpinner />
        ) : !data?.data || data.data.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No trips found"
            description="No trips match your filters."
          />
        ) : (
          <div className="space-y-4">
            {data.data.map((trip) => (
              <Card key={trip.id} className="p-6">
                <div className="flex items-start gap-6">
                  {/* Image */}
                  <div className="w-32 h-24 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-8 w-8 text-primary-600" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-semibold text-gray-900">{trip.title}</h3>
                      <StatusBadge status={trip.status} />
                      {trip.isFeatured && <Badge variant="secondary">Featured</Badge>}
                      {trip.isSuspended && <Badge variant="danger">Suspended</Badge>}
                    </div>
                    <p className="text-gray-600">{trip.destination}</p>

                    <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <span>{trip.durationHours} hours</span>
                      <span>Max {trip.maxParticipants} people</span>
                      <span className="font-medium text-primary-600">
                        {formatCurrency(trip.price, trip.currency)}
                      </span>
                      <Rating value={trip.rating} reviewCount={trip.reviewCount} size="sm" />
                    </div>

                    <p className="mt-2 text-sm text-gray-500">
                      Guide ID: {trip.guideId}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <Link href={`/trips/${trip.id}`}>
                      <Button variant="outline" size="sm" className="w-full">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </Link>
                    {!trip.isFeatured && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleFeature(trip.id)}
                        className="w-full"
                      >
                        <Star className="h-4 w-4 mr-1" />
                        Feature
                      </Button>
                    )}
                    {trip.isSuspended ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestore(trip.id)}
                        className="w-full text-green-600"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Restore
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSuspend(trip.id)}
                        className="w-full text-red-600"
                      >
                        <Ban className="h-4 w-4 mr-1" />
                        Suspend
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                <Button variant="outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <span className="flex items-center px-4 text-sm text-gray-500">
                  Page {page} of {data.totalPages}
                </span>
                <Button variant="outline" disabled={page === data.totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

