'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  Clock,
  Download,
  Phone,
  Mail,
  MessageCircle,
  X,
  AlertCircle,
  CheckCircle,
  Star,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/Empty';
import { useBooking, useCancelBooking, useBookingTicket } from '@/hooks/api/useBookings';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';

export default function BookingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const { data: booking, isLoading, isError } = useBooking(bookingId);
  const { data: ticket } = useBookingTicket(bookingId);
  const cancelBooking = useCancelBooking();

  const handleCancel = async () => {
    if (confirm('Are you sure you want to cancel this booking? Cancellation policies may apply.')) {
      await cancelBooking.mutateAsync({ id: bookingId });
      router.push('/tourist/bookings');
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

  const canCancel = booking.status === 'PENDING' || booking.status === 'CONFIRMED';
  const canWriteReview = booking.status === 'COMPLETED';

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Back Button */}
        <Link
          href="/tourist/bookings"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Bookings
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
              Booked on {formatDateTime(booking.createdAt)}
            </p>
          </div>
          <div className="flex gap-3">
            {booking.status === 'CONFIRMED' && (
              <Button leftIcon={<Download className="h-4 w-4" />}>
                Download Ticket
              </Button>
            )}
            {canCancel && (
              <Button
                variant="outline"
                onClick={handleCancel}
                isLoading={cancelBooking.isPending}
                className="text-red-600 hover:bg-red-50"
              >
                Cancel Booking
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
                <h3 className="font-medium text-yellow-800">Pending Confirmation</h3>
                <p className="mt-1 text-sm text-yellow-600">
                  Your booking is awaiting confirmation from the guide. 
                  You'll receive an email once it's confirmed.
                </p>
              </div>
            </div>
          </div>
        )}

        {booking.status === 'CONFIRMED' && (
          <div className="p-4 rounded-lg bg-green-50 border border-green-200">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-green-800">Booking Confirmed</h3>
                <p className="mt-1 text-sm text-green-600">
                  Your trip is confirmed! Don't forget to download your ticket.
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
                      <span>{booking.numberOfPeople} {booking.numberOfPeople === 1 ? 'person' : 'people'}</span>
                    </div>
                    {booking.trip?.duration && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>{booking.trip.duration}</span>
                      </div>
                    )}
                  </div>
                  {booking.trip && (
                    <Link
                      href={`/trips/${booking.trip.id}`}
                      className="mt-4 inline-block text-primary-600 hover:text-primary-700 text-sm"
                    >
                      View Trip Details →
                    </Link>
                  )}
                </div>
              </div>
            </Card>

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

            {/* Special Requests */}
            {booking.specialRequests && (
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Special Requests</h2>
                <p className="text-gray-600">{booking.specialRequests}</p>
              </Card>
            )}

            {/* Cancellation Info */}
            {booking.status === 'CANCELLED' && booking.cancellationReason && (
              <Card className="p-6 bg-red-50 border-red-200">
                <h2 className="text-lg font-semibold text-red-800 mb-2">Cancellation Reason</h2>
                <p className="text-red-600">{booking.cancellationReason}</p>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Payment Summary */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Payment Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Trip Price × {booking.numberOfPeople}</span>
                  <span>{formatCurrency(booking.totalPrice, booking.currency)}</span>
                </div>
                <div className="pt-3 border-t flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span className="text-primary-600">
                    {formatCurrency(booking.totalPrice, booking.currency)}
                  </span>
                </div>
              </div>
              {booking.payment && (
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Payment Status</span>
                    <StatusBadge status={booking.payment.status} />
                  </div>
                  {booking.payment.paidAt && (
                    <p className="mt-2 text-sm text-gray-500">
                      Paid on {formatDate(booking.payment.paidAt)}
                    </p>
                  )}
                </div>
              )}
            </Card>

            {/* Guide Info */}
            {booking.guide && (
              <Card className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Your Guide</h3>
                <div className="flex items-center gap-4">
                  <Avatar
                    src={booking.guide.profileImage}
                    firstName={booking.guide.firstName}
                    lastName={booking.guide.lastName}
                    size="lg"
                  />
                  <div>
                    <p className="font-medium text-gray-900">
                      {booking.guide.firstName} {booking.guide.lastName}
                    </p>
                    {booking.guide.phone && (
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {booking.guide.phone}
                      </p>
                    )}
                  </div>
                </div>
                <Button variant="outline" className="w-full mt-4">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Contact Guide
                </Button>
              </Card>
            )}

            {/* Write Review */}
            {canWriteReview && (
              <Card className="p-6 bg-secondary-50 border-secondary-200">
                <div className="flex items-center gap-3 mb-3">
                  <Star className="h-6 w-6 text-secondary-600" />
                  <h3 className="font-semibold text-gray-900">Rate Your Experience</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  How was your trip? Your feedback helps other travelers.
                </p>
                <Link href={`/tourist/reviews/new?bookingId=${bookingId}`}>
                  <Button className="w-full">Write a Review</Button>
                </Link>
              </Card>
            )}

            {/* Need Help */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Need Help?</h3>
              <div className="space-y-3 text-sm">
                <a href="#" className="flex items-center gap-2 text-primary-600 hover:text-primary-700">
                  <Mail className="h-4 w-4" />
                  Contact Support
                </a>
                <a href="#" className="flex items-center gap-2 text-primary-600 hover:text-primary-700">
                  <Phone className="h-4 w-4" />
                  +966 11 000 0000
                </a>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

