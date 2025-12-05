'use client';

import Link from 'next/link';
import {
  Calendar,
  MapPin,
  Star,
  Clock,
  Heart,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useTouristBookings } from '@/hooks/api/useBookings';
import { formatDate, formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';

// Stats card component
function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof Calendar;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </Card>
  );
}

export default function TouristDashboard() {
  const { user } = useAuthStore();
  const { data: bookingsData, isLoading } = useTouristBookings({ limit: 5 });

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  const upcomingBookings =
    bookingsData?.data?.filter((b) => b.status === 'CONFIRMED') || [];
  const totalBookings = bookingsData?.total || 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-white">
          <h1 className="text-2xl font-bold">
            Welcome back, {user?.firstName}! 👋
          </h1>
          <p className="mt-2 text-primary-100">
            Ready to discover more amazing experiences in Saudi Arabia?
          </p>
          <Link href="/trips">
            <Button
              className="mt-6 bg-white text-primary-700 hover:bg-gray-100"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Explore New Trips
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Calendar}
            label="Total Bookings"
            value={totalBookings}
            color="bg-blue-500"
          />
          <StatCard
            icon={MapPin}
            label="Upcoming Trips"
            value={upcomingBookings.length}
            color="bg-primary-500"
          />
          <StatCard
            icon={Star}
            label="Reviews Written"
            value={0}
            color="bg-secondary-500"
          />
          <StatCard
            icon={Heart}
            label="Wishlist Items"
            value={0}
            color="bg-pink-500"
          />
        </div>

        {/* Upcoming Bookings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming Trips</CardTitle>
            <Link
              href="/tourist/bookings"
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              View all
              <ChevronRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingBookings.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No upcoming trips"
                description="You don't have any trips booked yet. Start exploring!"
                action={{
                  label: 'Browse Trips',
                  onClick: () => (window.location.href = '/trips'),
                }}
              />
            ) : (
              <div className="space-y-4">
                {upcomingBookings.slice(0, 3).map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-16 h-16 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-6 w-6 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">
                        {booking.bookingReference}
                      </h3>
                      <div className="mt-1 flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {formatDate(booking.tripDate)}
                        </span>
                        <StatusBadge status={booking.status} />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {formatCurrency(booking.totalPrice, booking.currency)}
                      </p>
                      <Link
                        href={`/tourist/bookings/${booking.id}`}
                        className="text-sm text-primary-600 hover:text-primary-700"
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link href="/trips">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary-100">
                  <MapPin className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Explore Trips</h3>
                  <p className="text-sm text-gray-500">
                    Discover new experiences
                  </p>
                </div>
              </div>
            </Card>
          </Link>
          <Link href="/tourist/wishlist">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-pink-100">
                  <Heart className="h-6 w-6 text-pink-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">My Wishlist</h3>
                  <p className="text-sm text-gray-500">Saved trips for later</p>
                </div>
              </div>
            </Card>
          </Link>
          <Link href="/tourist/reviews">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-secondary-100">
                  <Star className="h-6 w-6 text-secondary-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Write Reviews</h3>
                  <p className="text-sm text-gray-500">Share your experience</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

