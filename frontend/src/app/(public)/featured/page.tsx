'use client';

import Link from 'next/link';
import { Star, MapPin, Clock, Users, ArrowRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { PageSpinner } from '@/components/ui/Spinner';
import { useFeaturedTrips } from '@/hooks/api/useTrips';
import { formatCurrency, formatDuration } from '@/lib/utils';

export default function FeaturedPage() {
  const { data: trips, isLoading } = useFeaturedTrips();

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-gradient-to-br from-secondary-500 via-secondary-600 to-secondary-700 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <Badge className="bg-white/20 text-white mb-4">Hand-picked by our team</Badge>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Featured Experiences
          </h1>
          <p className="mt-4 text-xl text-white/90 max-w-2xl mx-auto">
            Our most loved and highly-rated tours, personally selected 
            to give you the best of Saudi Arabia.
          </p>
        </div>
      </section>

      {/* Featured Trips */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          {isLoading ? (
            <PageSpinner />
          ) : !trips || trips.length === 0 ? (
            <div className="text-center py-16">
              <Star className="h-16 w-16 mx-auto text-gray-300" />
              <h2 className="mt-4 text-2xl font-bold text-gray-900">Coming Soon</h2>
              <p className="mt-2 text-gray-600">
                Featured experiences are being curated. Check back soon!
              </p>
              <Link href="/trips">
                <Button className="mt-6">Browse All Trips</Button>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {trips.map((trip) => (
                <Link key={trip.id} href={`/trips/${trip.id}`}>
                  <Card hover className="h-full overflow-hidden group">
                    <div className="relative h-48 bg-primary-100">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <Badge className="absolute top-4 left-4" variant="secondary">
                        <Star className="h-3 w-3 mr-1 fill-current" />
                        Featured
                      </Badge>
                      <div className="absolute bottom-4 left-4 right-4">
                        <h3 className="text-white font-semibold text-lg">{trip.title}</h3>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-gray-500 text-sm mb-3">
                        <MapPin className="h-4 w-4" />
                        <span>{trip.destination}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatDuration(trip.durationHours, trip.durationDays)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          Max {trip.maxParticipants}
                        </span>
                      </div>
                      <Rating value={trip.rating} reviewCount={trip.reviewCount} size="sm" />
                      <div className="mt-4 flex items-center justify-between">
                        <div>
                          <span className="text-2xl font-bold text-primary-600">
                            {formatCurrency(trip.price, trip.currency)}
                          </span>
                          <span className="text-gray-500">/person</span>
                        </div>
                        <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

