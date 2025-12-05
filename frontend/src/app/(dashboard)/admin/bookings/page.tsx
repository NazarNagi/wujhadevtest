'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar, Eye, X, RefreshCw, MapPin, Users } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useAdminBookings, useAdminCancelBooking, useIssueRefund } from '@/hooks/api/useBookings';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { BookingStatus } from '@/types';

const statusTabs: { label: string; value: BookingStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export default function AdminBookingsPage() {
  const [activeTab, setActiveTab] = useState<BookingStatus | 'all'>('all');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminBookings({
    status: activeTab === 'all' ? undefined : activeTab,
    page,
    limit: 10,
  });

  const cancelBooking = useAdminCancelBooking();
  const issueRefund = useIssueRefund();

  const handleCancel = async (id: string) => {
    const reason = prompt('Reason for cancellation:');
    if (reason) {
      await cancelBooking.mutateAsync({ id, reason });
    }
  };

  const handleRefund = async (bookingId: string) => {
    if (confirm('Issue a full refund for this booking?')) {
      await issueRefund.mutateAsync({ bookingId });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Booking Management</h1>
          <p className="mt-1 text-gray-500">
            View and manage all platform bookings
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
            description="No bookings match your filters."
          />
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trip Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guests</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {data.data.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{booking.bookingReference}</p>
                        <p className="text-sm text-gray-500">
                          {formatDate(booking.createdAt)}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span>{formatDate(booking.tripDate)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-gray-400" />
                          <span>{booking.numberOfPeople}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium">
                        {formatCurrency(booking.totalPrice, booking.currency)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Link href={`/admin/bookings/${booking.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          {booking.status === 'CONFIRMED' && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRefund(booking.id)}
                                className="text-purple-600"
                              >
                                <RefreshCw className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCancel(booking.id)}
                                className="text-red-600"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="px-6 py-4 border-t flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Showing {(page - 1) * 10 + 1} to {Math.min(page * 10, data.total)} of {data.total}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                    Previous
                  </Button>
                  <Button variant="outline" size="sm" disabled={page === data.totalPages} onClick={() => setPage((p) => p + 1)}>
                    Next
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

