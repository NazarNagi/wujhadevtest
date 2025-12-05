'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  Phone,
  Mail,
  RefreshCw,
  X,
  AlertCircle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/Empty';
import { useBooking, useAdminCancelBooking, useIssueRefund } from '@/hooks/api/useBookings';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';

export default function AdminBookingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const { data: booking, isLoading, isError } = useBooking(bookingId);
  const cancelBooking = useAdminCancelBooking();
  const issueRefund = useIssueRefund();

  const handleCancel = async () => {
    const reason = prompt('Reason for cancellation:');
    if (reason) {
      await cancelBooking.mutateAsync({ id: bookingId, reason });
    }
  };

  const handleRefund = async () => {
    if (confirm('Issue a full refund for this booking?')) {
      await issueRefund.mutateAsync({ bookingId });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  if (isError || !booking) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Booking not found"
          message="This booking may have been deleted."
          retry={() => router.back()}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Back Button */}
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Bookings
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                Booking #{booking.bookingReference}
              </h1>
              <StatusBadge status={booking.status} />
            </div>
            <p className="mt-1 text-gray-500">
              Created on {formatDateTime(booking.createdAt)}
            </p>
          </div>
          <div className="flex gap-3">
            {booking.status === 'CONFIRMED' && (
              <>
                <Button
                  variant="outline"
                  onClick={handleRefund}
                  isLoading={issueRefund.isPending}
                  leftIcon={<RefreshCw className="h-4 w-4" />}
                >
                  Issue Refund
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  isLoading={cancelBooking.isPending}
                  className="text-red-600 hover:bg-red-50"
                  leftIcon={<X className="h-4 w-4" />}
                >
                  Cancel Booking
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Trip Details */}
            <Card>
              <CardHeader>
                <CardTitle>Trip Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-8 w-8 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {booking.trip?.title || 'Trip'}
                    </h3>
                    <p className="text-gray-600">{booking.trip?.destination}</p>
                    <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(booking.tripDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {booking.numberOfPeople} people
                      </span>
                    </div>
                    <Link
                      href={`/admin/trips/${booking.tripId}`}
                      className="mt-2 inline-block text-primary-600 hover:text-primary-700 text-sm"
                    >
                      View Trip →
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tourist Info */}
            <Card>
              <CardHeader>
                <CardTitle>Tourist Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar
                    firstName={booking.tourist?.firstName || booking.guestInfo?.firstName}
                    lastName={booking.tourist?.lastName || booking.guestInfo?.lastName}
                    size="lg"
                  />
                  <div>
                    <p className="font-medium text-gray-900">
                      {booking.tourist?.firstName || booking.guestInfo?.firstName}{' '}
                      {booking.tourist?.lastName || booking.guestInfo?.lastName}
                    </p>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        {booking.tourist?.email || booking.guestInfo?.email}
                      </span>
                      {(booking.tourist?.phone || booking.guestInfo?.phone) && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          {booking.tourist?.phone || booking.guestInfo?.phone}
                        </span>
                      )}
                    </div>
                    {booking.touristId && (
                      <Link
                        href={`/admin/tourists/${booking.touristId}`}
                        className="mt-2 inline-block text-primary-600 hover:text-primary-700 text-sm"
                      >
                        View Tourist Profile →
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Guide Info */}
            <Card>
              <CardHeader>
                <CardTitle>Guide Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar
                    src={booking.guide?.profileImage}
                    firstName={booking.guide?.firstName}
                    lastName={booking.guide?.lastName}
                    size="lg"
                  />
                  <div>
                    <p className="font-medium text-gray-900">
                      {booking.guide?.firstName} {booking.guide?.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{booking.guide?.email}</p>
                    {booking.guideId && (
                      <Link
                        href={`/admin/guides/${booking.guideId}`}
                        className="mt-2 inline-block text-primary-600 hover:text-primary-700 text-sm"
                      >
                        View Guide Profile →
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cancellation Reason */}
            {booking.status === 'CANCELLED' && booking.cancellationReason && (
              <Card className="border-red-200 bg-red-50">
                <CardHeader>
                  <CardTitle className="text-red-800">Cancellation Reason</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-red-600">{booking.cancellationReason}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Payment Summary */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Payment Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{formatCurrency(booking.totalPrice, booking.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Platform Fee</span>
                  <span>{formatCurrency(booking.totalPrice * 0.15, booking.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Guide Earnings</span>
                  <span>{formatCurrency(booking.totalPrice * 0.85, booking.currency)}</span>
                </div>
                <div className="pt-3 border-t flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{formatCurrency(booking.totalPrice, booking.currency)}</span>
                </div>
              </div>

              {booking.payment && (
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Payment Status</span>
                    <StatusBadge status={booking.payment.status} />
                  </div>
                  {booking.payment.paidAt && (
                    <p className="text-sm text-gray-500">
                      Paid: {formatDate(booking.payment.paidAt)}
                    </p>
                  )}
                </div>
              )}
            </Card>

            {/* Timeline */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-600 mt-2" />
                  <div>
                    <p className="font-medium text-gray-900">Created</p>
                    <p className="text-sm text-gray-500">{formatDateTime(booking.createdAt)}</p>
                  </div>
                </div>
                {booking.confirmedAt && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-600 mt-2" />
                    <div>
                      <p className="font-medium text-gray-900">Confirmed</p>
                      <p className="text-sm text-gray-500">{formatDateTime(booking.confirmedAt)}</p>
                    </div>
                  </div>
                )}
                {booking.completedAt && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-600 mt-2" />
                    <div>
                      <p className="font-medium text-gray-900">Completed</p>
                      <p className="text-sm text-gray-500">{formatDateTime(booking.completedAt)}</p>
                    </div>
                  </div>
                )}
                {booking.cancelledAt && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-red-600 mt-2" />
                    <div>
                      <p className="font-medium text-gray-900">Cancelled</p>
                      <p className="text-sm text-gray-500">{formatDateTime(booking.cancelledAt)}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

