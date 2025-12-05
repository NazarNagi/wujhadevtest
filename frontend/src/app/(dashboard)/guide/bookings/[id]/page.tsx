'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  Clock,
  Phone,
  Mail,
  MessageCircle,
  Check,
  X,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/Empty';
import {
  useBooking,
  useConfirmBooking,
  useRejectBooking,
  useCompleteBooking,
} from '@/hooks/api/useBookings';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';

export default function GuideBookingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const { data: booking, isLoading, isError } = useBooking(bookingId);
  const confirmBooking = useConfirmBooking();
  const rejectBooking = useRejectBooking();
  const completeBooking = useCompleteBooking();

  const handleConfirm = async () => {
    if (confirm('Confirm this booking?')) {
      await confirmBooking.mutateAsync(bookingId);
    }
  };

  const handleReject = async () => {
    const reason = prompt('Reason for rejection:');
    if (reason) {
      await rejectBooking.mutateAsync({ id: bookingId, reason });
    }
  };

  const handleComplete = async () => {
    if (confirm('Mark this booking as completed?')) {
      await completeBooking.mutateAsync(bookingId);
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
          message="This booking may have been removed or doesn't exist."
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
          href="/guide/bookings"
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
              Received on {formatDateTime(booking.createdAt)}
            </p>
          </div>
          <div className="flex gap-3">
            {booking.status === 'PENDING' && (
              <>
                <Button
                  onClick={handleConfirm}
                  isLoading={confirmBooking.isPending}
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  Confirm
                </Button>
                <Button
                  variant="outline"
                  onClick={handleReject}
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
                onClick={handleComplete}
                isLoading={completeBooking.isPending}
                leftIcon={<CheckCircle className="h-4 w-4" />}
              >
                Mark Complete
              </Button>
            )}
          </div>
        </div>

        {/* Status Alert */}
        {booking.status === 'PENDING' && (
          <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-yellow-800">Action Required</h3>
                <p className="mt-1 text-sm text-yellow-600">
                  This booking is waiting for your confirmation. Please confirm or reject it within 24 hours.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Trip Details */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Trip Details</h2>
              <div className="flex items-start gap-4">
                <div className="w-24 h-24 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-8 w-8 text-primary-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {booking.trip?.title || 'Trip'}
                  </h3>
                  <p className="text-gray-600">{booking.trip?.destination}</p>
                  <div className="mt-3 grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(booking.tripDate)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="h-4 w-4" />
                      <span>{booking.numberOfPeople} people</span>
                    </div>
                    {booking.trip?.duration && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>{booking.trip.duration}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Guest Info */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Guest Information</h2>
              {booking.guestInfo ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Avatar
                      firstName={booking.guestInfo.firstName}
                      lastName={booking.guestInfo.lastName}
                      size="lg"
                    />
                    <div>
                      <p className="font-medium text-gray-900">
                        {booking.guestInfo.firstName} {booking.guestInfo.lastName}
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Mail className="h-4 w-4" />
                          {booking.guestInfo.email}
                        </span>
                        {booking.guestInfo.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-4 w-4" />
                            {booking.guestInfo.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button variant="outline">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                </div>
              ) : (
                <p className="text-gray-500">Guest information not available</p>
              )}
            </Card>

            {/* Special Requests */}
            {booking.specialRequests && (
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Special Requests</h2>
                <p className="text-gray-600">{booking.specialRequests}</p>
              </Card>
            )}

            {/* Meeting Point */}
            {booking.trip?.meetingPoint && (
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Meeting Point</h2>
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary-100">
                    <MapPin className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {booking.trip.meetingPoint.name}
                    </h3>
                    <p className="text-gray-600">
                      {booking.trip.meetingPoint.address}
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Earnings Summary */}
            <Card className="p-6 bg-green-50 border-green-200">
              <h3 className="font-semibold text-gray-900 mb-4">Your Earnings</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Booking Total</span>
                  <span>{formatCurrency(booking.totalPrice, booking.currency)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Platform Fee (15%)</span>
                  <span className="text-red-600">
                    -{formatCurrency(booking.totalPrice * 0.15, booking.currency)}
                  </span>
                </div>
                <div className="pt-3 border-t border-green-200 flex justify-between font-semibold text-lg">
                  <span>Your Earnings</span>
                  <span className="text-green-600">
                    {formatCurrency(booking.totalPrice * 0.85, booking.currency)}
                  </span>
                </div>
              </div>
              <p className="mt-4 text-sm text-green-700">
                Earnings will be available for withdrawal after the trip is completed.
              </p>
            </Card>

            {/* Payment Info */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Payment Status</h3>
              <div className="space-y-3">
                {booking.payment && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Status</span>
                      <StatusBadge status={booking.payment.status} />
                    </div>
                    {booking.payment.paidAt && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Paid on</span>
                        <span>{formatDate(booking.payment.paidAt)}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </Card>

            {/* Booking Timeline */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-600 mt-2" />
                  <div>
                    <p className="font-medium text-gray-900">Booking Created</p>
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

