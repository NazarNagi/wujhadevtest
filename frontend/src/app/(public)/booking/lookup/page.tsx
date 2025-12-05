'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Calendar, MapPin, Users, Clock, Download, AlertCircle } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { useBookingByReference } from '@/hooks/api/useBookings';
import { formatDate, formatCurrency } from '@/lib/utils';

export default function BookingLookupPage() {
  const [reference, setReference] = useState('');
  const [searchedRef, setSearchedRef] = useState('');
  
  const { data: booking, isLoading, isError, error } = useBookingByReference(searchedRef);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (reference.trim()) {
      setSearchedRef(reference.trim().toUpperCase());
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
            Find Your Booking
          </h1>
          <p className="mt-4 text-lg text-primary-200">
            Enter your booking reference to view your trip details
          </p>
        </div>
      </section>

      {/* Search Form */}
      <section className="py-12">
        <div className="max-w-xl mx-auto px-4">
          <Card className="p-8">
            <form onSubmit={handleSearch}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Booking Reference
              </label>
              <div className="flex gap-3">
                <Input
                  placeholder="e.g., WJ-ABC123-XYZ"
                  value={reference}
                  onChange={(e) => setReference(e.target.value.toUpperCase())}
                  leftIcon={<Search className="h-5 w-5" />}
                  className="flex-1"
                />
                <Button type="submit" isLoading={isLoading}>
                  Search
                </Button>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                You can find this in your confirmation email
              </p>
            </form>

            {/* Error State */}
            {isError && searchedRef && (
              <div className="mt-6 p-4 rounded-lg bg-red-50 border border-red-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-red-800">Booking Not Found</h3>
                    <p className="mt-1 text-sm text-red-600">
                      We couldn't find a booking with reference "{searchedRef}". 
                      Please check the reference and try again.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </section>

      {/* Booking Result */}
      {booking && (
        <section className="pb-16">
          <div className="max-w-3xl mx-auto px-4">
            <Card className="overflow-hidden">
              {/* Header */}
              <div className="bg-primary-600 text-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-primary-200 text-sm">Booking Reference</p>
                    <p className="text-2xl font-bold">{booking.bookingReference}</p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>
              </div>

              {/* Trip Info */}
              <div className="p-6 border-b">
                <h2 className="font-semibold text-gray-900 mb-4">Trip Details</h2>
                <div className="flex items-start gap-4">
                  <div className="w-24 h-24 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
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
                        {booking.numberOfPeople} {booking.numberOfPeople === 1 ? 'person' : 'people'}
                      </span>
                      {booking.trip?.duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {booking.trip.duration}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Meeting Point */}
              {booking.trip?.meetingPoint && (
                <div className="p-6 border-b">
                  <h2 className="font-semibold text-gray-900 mb-4">Meeting Point</h2>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {booking.trip.meetingPoint.name}
                      </p>
                      <p className="text-gray-600">
                        {booking.trip.meetingPoint.address}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Guide Info */}
              {booking.guide && (
                <div className="p-6 border-b">
                  <h2 className="font-semibold text-gray-900 mb-4">Your Guide</h2>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                      <span className="text-primary-600 font-semibold">
                        {booking.guide.firstName?.charAt(0)}{booking.guide.lastName?.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {booking.guide.firstName} {booking.guide.lastName}
                      </p>
                      {booking.guide.phone && (
                        <p className="text-sm text-gray-500">
                          Contact: {booking.guide.phone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Info */}
              <div className="p-6 border-b bg-gray-50">
                <h2 className="font-semibold text-gray-900 mb-4">Payment Summary</h2>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span>{formatCurrency(booking.totalPrice, booking.currency)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold border-t pt-2">
                    <span>Total Paid</span>
                    <span className="text-primary-600">
                      {formatCurrency(booking.totalPrice, booking.currency)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="p-6">
                <div className="flex flex-wrap gap-4">
                  {booking.status === 'CONFIRMED' && (
                    <Button leftIcon={<Download className="h-4 w-4" />}>
                      Download Ticket
                    </Button>
                  )}
                  <Button variant="outline">
                    Contact Support
                  </Button>
                </div>

                {booking.status === 'PENDING' && (
                  <p className="mt-4 text-sm text-yellow-600 bg-yellow-50 p-3 rounded-lg">
                    Your booking is pending confirmation from the guide. 
                    You'll receive an email once it's confirmed.
                  </p>
                )}
              </div>
            </Card>
          </div>
        </section>
      )}

      {/* Help Section */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-display font-bold text-gray-900">
            Need Help?
          </h2>
          <p className="mt-4 text-gray-600">
            Can't find your booking? Our support team is here to help.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link href="/contact">
              <Button variant="outline">Contact Support</Button>
            </Link>
            <Link href="/faqs">
              <Button variant="ghost">View FAQs</Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

