'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar, Check, X, Eye, MapPin, Users, Clock } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import {
  useGuideBookings,
  useConfirmBooking,
  useRejectBooking,
  useCompleteBooking,
} from '@/hooks/api/useBookings';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { BookingStatus } from '@/types';

const statusTabs: { label: string; value: BookingStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export default function GuideBookingsPage() {
  const [activeTab, setActiveTab] = useState<BookingStatus | 'all'>('all');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useGuideBookings({
    status: activeTab === 'all' ? undefined : activeTab,
    page,
    limit: 10,
  });

  const confirmBooking = useConfirmBooking();
  const rejectBooking = useRejectBooking();
  const completeBooking = useCompleteBooking();

  const handleConfirm = async (id: string) => {
    await confirmBooking.mutateAsync(id);
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
      await rejectBooking.mutateAsync({ id, reason });
    }
  };

  const handleComplete = async (id: string) => {
    if (confirm('Mark this booking as completed?')) {
      await completeBooking.mutateAsync(id);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <p className="mt-1 text-gray-500">
            Manage your trip bookings
          </p>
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
                ? "You don't have any bookings yet."
                : `No ${activeTab.toLowerCase()} bookings.`
            }
          />
        ) : (
          <div className="space-y-4">
            {data.data.map((booking) => (
              <Card key={booking.id} className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Booking Info */}
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                        <MapPin className="h-6 w-6 text-primary-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-gray-900">
                            #{booking.bookingReference}
                          </h3>
                          <StatusBadge status={booking.status} />
                        </div>
                        <div className="mt-2 grid sm:grid-cols-3 gap-2 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(booking.tripDate)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            <span>{booking.numberOfPeople} people</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>Booked {formatDate(booking.createdAt)}</span>
                          </div>
                        </div>
                        {booking.guestInfo && (
                          <p className="mt-2 text-sm text-gray-600">
                            Guest: {booking.guestInfo.firstName} {booking.guestInfo.lastName}
                          </p>
                        )}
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
                      <Link href={`/guide/bookings/${booking.id}`}>
                        <Button variant="outline" size="sm" leftIcon={<Eye className="h-4 w-4" />}>
                          Details
                        </Button>
                      </Link>
                      
                      {booking.status === 'PENDING' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleConfirm(booking.id)}
                            isLoading={confirmBooking.isPending}
                            leftIcon={<Check className="h-4 w-4" />}
                          >
                            Confirm
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReject(booking.id)}
                            isLoading={rejectBooking.isPending}
                            className="text-red-600 hover:bg-red-50"
                            leftIcon={<X className="h-4 w-4" />}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      
                      {booking.status === 'CONFIRMED' && (
                        <Button
                          size="sm"
                          onClick={() => handleComplete(booking.id)}
                          isLoading={completeBooking.isPending}
                        >
                          Mark Complete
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

