'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Eye, Download, X } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useTouristBookings, useCancelBooking } from '@/hooks/api/useBookings';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { BookingStatus } from '@/types';

const statusTabs: { label: string; value: BookingStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export default function TouristBookingsPage() {
  const [activeTab, setActiveTab] = useState<BookingStatus | 'all'>('all');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useTouristBookings({
    status: activeTab === 'all' ? undefined : activeTab,
    page,
    limit: 10,
  });

  const cancelBooking = useCancelBooking();

  const handleCancel = async (bookingId: string) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      await cancelBooking.mutateAsync({ id: bookingId });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
            <p className="mt-1 text-gray-500">
              View and manage all your trip bookings
            </p>
          </div>
          <Link href="/trips">
            <Button>Book New Trip</Button>
          </Link>
        </div>

        {/* Status Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setActiveTab(tab.value);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {isLoading ? (
          <PageSpinner />
        ) : !data?.data || data.data.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No bookings found"
            description={
              activeTab === 'all'
                ? "You haven't made any bookings yet."
                : `No ${activeTab.toLowerCase()} bookings.`
            }
            action={{
              label: 'Browse Trips',
              onClick: () => (window.location.href = '/trips'),
            }}
          />
        ) : (
          <div className="space-y-4">
            {data.data.map((booking) => (
              <Card key={booking.id} className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Trip Info */}
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                        <MapPin className="h-6 w-6 text-primary-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-gray-900">
                            Booking #{booking.bookingReference}
                          </h3>
                          <StatusBadge status={booking.status} />
                        </div>
                        <div className="mt-2 grid sm:grid-cols-2 gap-2 text-sm text-gray-500">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>Trip Date: {formatDate(booking.tripDate)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span>People: {booking.numberOfPeople}</span>
                          </div>
                        </div>
                        <p className="mt-2 text-sm text-gray-500">
                          Booked on {formatDate(booking.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Price & Actions */}
                  <div className="flex flex-col items-end gap-3">
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Total</p>
                      <p className="text-xl font-bold text-gray-900">
                        {formatCurrency(booking.totalPrice, booking.currency)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/tourist/bookings/${booking.id}`}>
                        <Button variant="outline" size="sm" leftIcon={<Eye className="h-4 w-4" />}>
                          Details
                        </Button>
                      </Link>
                      {booking.status === 'CONFIRMED' && (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Download className="h-4 w-4" />}
                        >
                          Ticket
                        </Button>
                      )}
                      {booking.status === 'PENDING' && (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<X className="h-4 w-4" />}
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => handleCancel(booking.id)}
                          isLoading={cancelBooking.isPending}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="flex items-center px-4 text-sm text-gray-500">
                  Page {page} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={page === data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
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

