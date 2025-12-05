'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, MapPin, Edit2, Eye, Trash2, MoreVertical } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { Rating } from '@/components/ui/Rating';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';
import type { Trip, TripStatus } from '@/types';

const statusTabs: { label: string; value: TripStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Published', value: 'PUBLISHED' },
  { label: 'Draft', value: 'DRAFT' },
];

export default function GuideTripsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TripStatus | 'all'>('all');

  const { data: trips, isLoading } = useQuery({
    queryKey: ['guide', 'trips', activeTab],
    queryFn: () => apiClient.get<Trip[]>('/guide/trips', { 
      status: activeTab === 'all' ? undefined : activeTab 
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/guide/trips/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guide', 'trips'] });
    },
  });

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Trips</h1>
            <p className="mt-1 text-gray-500">
              Create and manage your tour experiences
            </p>
          </div>
          <Link href="/guide/trips/new">
            <Button leftIcon={<Plus className="h-4 w-4" />}>
              Create New Trip
            </Button>
          </Link>
        </div>

        {/* Status Tabs */}
        <div className="flex gap-2">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Trips List */}
        {isLoading ? (
          <PageSpinner />
        ) : !trips || trips.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No trips yet"
            description="Create your first trip and start accepting bookings."
            action={{
              label: 'Create Trip',
              onClick: () => (window.location.href = '/guide/trips/new'),
            }}
          />
        ) : (
          <div className="grid gap-4">
            {trips.map((trip) => (
              <Card key={trip.id} className="p-6">
                <div className="flex items-start gap-6">
                  {/* Image */}
                  <div className="w-32 h-24 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-8 w-8 text-primary-600" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-semibold text-gray-900 truncate">
                            {trip.title}
                          </h3>
                          <StatusBadge status={trip.status} />
                        </div>
                        <p className="text-gray-600">{trip.destination}</p>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/trips/${trip.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/guide/trips/${trip.id}/edit`}>
                          <Button variant="ghost" size="sm">
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(trip.id, trip.title)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <span>{trip.durationHours} hours</span>
                      <span>Max {trip.maxParticipants} people</span>
                      <span className="font-medium text-primary-600">
                        {formatCurrency(trip.price, trip.currency)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <Rating value={trip.rating} reviewCount={trip.reviewCount} size="sm" />
                      <span className="text-sm text-gray-500">
                        {trip.currentParticipants} bookings
                      </span>
                    </div>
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

