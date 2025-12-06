'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin,
  Clock,
  Users,
  Calendar,
  Star,
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Globe,
  MessageCircle,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Rating } from '@/components/ui/Rating';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/Empty';
import { useTrip } from '@/hooks/api/useTrips';
import { useTripReviews } from '@/hooks/api/useReviews';
import { formatCurrency, formatDuration, formatDate } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';

export default function TripDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.id as string;

  const { data: trip, isLoading, isError } = useTrip(tripId);
  const { data: reviewsData } = useTripReviews(tripId, { limit: 5 });
  const { isAuthenticated, user } = useAuthStore();

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [guestCount, setGuestCount] = useState(1);

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <PageSpinner />
      </div>
    );
  }

  if (isError || !trip) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16">
          <ErrorState
            title="Trip not found"
            message="This trip may have been removed or doesn't exist."
            retry={() => router.back()}
          />
        </div>
      </div>
    );
  }

  const handleBookNow = () => {
    if (isAuthenticated) {
      // Registered user - go to dashboard booking
      router.push(`/tourist/bookings/new?tripId=${tripId}&date=${selectedDate}&guests=${guestCount}`);
    } else {
      // Guest - go to public booking page
      router.push(`/book?tripId=${tripId}&date=${selectedDate}&guests=${guestCount}`);
    }
  };

  const totalPrice = trip.price * guestCount;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/trips" className="text-gray-500 hover:text-primary-600">
              Trips
            </Link>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <Link
              href={`/trips?destination=${trip.destination}`}
              className="text-gray-500 hover:text-primary-600"
            >
              {trip.destination}
            </Link>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <span className="text-gray-900 font-medium truncate max-w-[200px]">
              {trip.title}
            </span>
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Trip Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-gray-200">
                {trip.images && trip.images.length > 0 ? (
                  <Image
                    src={trip.images[selectedImageIndex]}
                    alt={trip.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <MapPin className="h-16 w-16 text-gray-400" />
                  </div>
                )}

                {/* Navigation */}
                {trip.images && trip.images.length > 1 && (
                  <>
                    <button
                      onClick={() => setSelectedImageIndex((i) => (i === 0 ? trip.images.length - 1 : i - 1))}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center hover:bg-white"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex((i) => (i === trip.images.length - 1 ? 0 : i + 1))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center hover:bg-white"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}

                {/* Actions */}
                <div className="absolute top-4 right-4 flex gap-2">
                  <button className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center hover:bg-white">
                    <Heart className="h-5 w-5 text-gray-600" />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center hover:bg-white">
                    <Share2 className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Thumbnails */}
              {trip.images && trip.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {trip.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 ${index === selectedImageIndex ? 'ring-2 ring-primary-600' : ''
                        }`}
                    >
                      <Image src={image} alt="" fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Meta */}
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                {trip.categories?.map((cat) => (
                  <Badge key={cat} variant="outline">{cat}</Badge>
                ))}
              </div>
              <h1 className="text-3xl font-display font-bold text-gray-900">
                {trip.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-gray-600">
                <span className="flex items-center gap-1">
                  <MapPin className="h-5 w-5 text-primary-600" />
                  {trip.destination}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-5 w-5" />
                  {formatDuration(trip.durationHours, trip.durationDays)}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-5 w-5" />
                  Max {trip.maxParticipants} people
                </span>
                <Rating value={trip.rating} reviewCount={trip.reviewCount} />
              </div>
            </div>

            {/* Description */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About This Trip</h2>
              <p className="text-gray-600 whitespace-pre-line">{trip.description}</p>
            </Card>

            {/* Included/Excluded */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">What's Included</h3>
                <ul className="space-y-3">
                  {trip.includedServices?.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600">{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Not Included</h3>
                <ul className="space-y-3">
                  {trip.excludedServices?.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <X className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600">{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Itinerary */}
            {trip.itinerary && trip.itinerary.length > 0 && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Itinerary</h2>
                <div className="space-y-6">
                  {trip.itinerary.map((item, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold">
                          {index + 1}
                        </div>
                        {index < trip.itinerary.length - 1 && (
                          <div className="flex-1 w-0.5 bg-gray-200 my-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                          <Clock className="h-4 w-4" />
                          {item.time} • {item.duration} min
                        </div>
                        <h4 className="font-semibold text-gray-900">{item.title}</h4>
                        <p className="mt-1 text-gray-600">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Meeting Point */}
            {trip.meetingPoint && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Meeting Point</h2>
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary-100">
                    <MapPin className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{trip.meetingPoint.name}</h3>
                    <p className="text-gray-600">{trip.meetingPoint.address}</p>
                    {trip.meetingPoint.instructions && (
                      <p className="mt-2 text-sm text-gray-500">{trip.meetingPoint.instructions}</p>
                    )}
                  </div>
                </div>
              </Card>
            )}

            {/* Reviews */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Reviews</h2>
                <Link
                  href={`/trips/${tripId}/reviews`}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  See all reviews
                </Link>
              </div>

              {reviewsData?.data && reviewsData.data.length > 0 ? (
                <div className="space-y-6">
                  {reviewsData.data.map((review) => (
                    <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                      <div className="flex items-start gap-4">
                        <Avatar firstName="User" size="md" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Rating value={review.rating} showValue={false} size="sm" />
                            <span className="text-sm text-gray-500">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                          <h4 className="mt-1 font-medium text-gray-900">{review.title}</h4>
                          <p className="mt-2 text-gray-600">{review.comment}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No reviews yet</p>
              )}
            </Card>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Booking Card */}
              <Card className="p-6">
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-3xl font-bold text-primary-600">
                    {formatCurrency(trip.price, trip.currency)}
                  </span>
                  <span className="text-gray-500">/ person</span>
                </div>

                {/* Date Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Date
                  </label>
                  <select
                    value={selectedDate || ''}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Choose a date</option>
                    {trip.startDates?.map((date) => (
                      <option key={date} value={date}>
                        {formatDate(date)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Guest Count */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Guests
                  </label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                      className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                      disabled={guestCount <= 1}
                    >
                      -
                    </button>
                    <span className="text-xl font-semibold w-12 text-center">
                      {guestCount}
                    </span>
                    <button
                      onClick={() => setGuestCount((c) => Math.min(trip.maxParticipants, c + 1))}
                      className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                      disabled={guestCount >= trip.maxParticipants}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Price Summary */}
                <div className="border-t border-gray-100 pt-4 mb-6">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">
                      {formatCurrency(trip.price, trip.currency)} × {guestCount} guests
                    </span>
                    <span className="font-medium">
                      {formatCurrency(totalPrice, trip.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span className="text-primary-600">
                      {formatCurrency(totalPrice, trip.currency)}
                    </span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleBookNow}
                  disabled={!selectedDate}
                >
                  {isAuthenticated ? 'Book Now' : 'Login to Book'}
                </Button>

                <p className="mt-4 text-sm text-center text-gray-500">
                  Free cancellation up to 24 hours before
                </p>
              </Card>

              {/* Guide Card */}
              {trip.guide && (
                <Card className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Your Guide</h3>
                  <Link
                    href={`/guides/${trip.guideId}`}
                    className="flex items-center gap-4 group"
                  >
                    <Avatar
                      src={trip.guide.profileImage}
                      firstName={trip.guide.firstName}
                      lastName={trip.guide.lastName}
                      size="lg"
                    />
                    <div>
                      <h4 className="font-medium text-gray-900 group-hover:text-primary-600">
                        {trip.guide.firstName} {trip.guide.lastName}
                      </h4>
                      <Rating value={trip.guide.rating} reviewCount={trip.guide.reviewCount} size="sm" />
                    </div>
                  </Link>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {trip.guide.languages?.map((lang) => (
                      <Badge key={lang} variant="outline">
                        <Globe className="h-3 w-3 mr-1" />
                        {lang}
                      </Badge>
                    ))}
                  </div>
                  <Button variant="outline" className="w-full mt-4">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Contact Guide
                  </Button>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

