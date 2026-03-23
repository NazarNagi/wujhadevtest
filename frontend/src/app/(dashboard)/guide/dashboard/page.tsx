'use client';

import Link from 'next/link';
import {
  MapPin,
  Calendar,
  DollarSign,
  Star,
  TrendingUp,
  Users,
  Clock,
  ArrowRight,
  ChevronRight,
  Plus,
  AlertCircle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { Rating } from '@/components/ui/Rating';
import { useGuideDashboard, useGuideProfile } from '@/hooks/api/useGuide';
import { useGuideBookings } from '@/hooks/api/useBookings';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  color,
}: {
  icon: typeof MapPin;
  label: string;
  value: string | number;
  trend?: string;
  color: string;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        {trend && (
          <span className="flex items-center gap-1 text-sm text-green-600">
            <TrendingUp className="h-4 w-4" />
            {trend}
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </Card>
  );
}

export default function GuideDashboard() {
  const { user } = useAuthStore();
  const { data: dashboard, isLoading: dashboardLoading } = useGuideDashboard();
  const { data: profile, isLoading: profileLoading } = useGuideProfile();
  const { data: bookings, isLoading: bookingsLoading } = useGuideBookings({ limit: 5, status: 'PENDING' });

  const isLoading = dashboardLoading || profileLoading || bookingsLoading;

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  const needsVerification = profile && profile.verificationStatus !== 'verified';
  const pendingBookings = bookings?.data || [];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Verification Alert */}
        {needsVerification && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-yellow-100">
                <AlertCircle className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-yellow-800">
                  Complete Your Verification
                </h3>
                <p className="mt-1 text-sm text-yellow-700">
                  {profile?.verificationStatus === 'pending'
                    ? 'Submit your documents to start accepting bookings.'
                    : profile?.verificationStatus === 'submitted'
                      ? 'Your documents are under review. We will notify you soon.'
                      : 'Additional documents are required. Please check your email.'}
                </p>
                {profile?.verificationStatus === 'pending' && (
                  <Link href="/guide/profile">
                    <Button size="sm" className="mt-4" variant="secondary">
                      Complete Profile
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                Welcome back, {user?.firstName}! 👋
              </h1>
              <p className="mt-2 text-primary-100">
                {profile?.isVerified
                  ? "You're all set to guide amazing experiences!"
                  : 'Complete your profile to start accepting bookings.'}
              </p>
              {profile?.isVerified && (
                <div className="mt-4 flex items-center gap-2">
                  <Rating value={profile.rating || 0} showValue />
                  <span className="text-primary-200">
                    ({profile.reviewCount || 0} reviews)
                  </span>
                </div>
              )}
            </div>
            {needsVerification ? (
              <Button
                className="bg-white/50 text-primary-700 cursor-not-allowed"
                leftIcon={<Plus className="h-4 w-4" />}
                disabled
                onClick={() => alert('Please complete your verification before creating trips. An admin will review your account shortly.')}
              >
                Create Trip
              </Button>
            ) : (
              <Link href="/guide/trips/new">
                <Button
                  className="bg-white text-primary-700 hover:bg-gray-100"
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Create Trip
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={MapPin}
            label="Active Trips"
            value={dashboard?.publishedTrips || 0}
            color="bg-primary-500"
          />
          <StatCard
            icon={Calendar}
            label="Pending Bookings"
            value={dashboard?.pendingBookings || 0}
            color="bg-blue-500"
          />
          <StatCard
            icon={DollarSign}
            label="Available Balance"
            value={formatCurrency(dashboard?.availableBalance || 0, 'SAR')}
            color="bg-green-500"
          />
          <StatCard
            icon={Star}
            label="Average Rating"
            value={dashboard?.averageRating?.toFixed(1) || '0.0'}
            color="bg-secondary-500"
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Pending Bookings */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Pending Bookings</CardTitle>
              <Link
                href="/guide/bookings"
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View all
                <ChevronRight className="h-4 w-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {pendingBookings.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="No pending bookings"
                  description="New booking requests will appear here."
                />
              ) : (
                <div className="space-y-3">
                  {pendingBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-gray-50"
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          {booking.bookingReference}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(booking.tripDate)} • {booking.numberOfPeople} people
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/guide/bookings/${booking.id}`}>
                          <Button size="sm">Review</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Earnings Summary */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Earnings Summary</CardTitle>
              <Link
                href="/guide/earnings"
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View details
                <ChevronRight className="h-4 w-4" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-green-50">
                  <div>
                    <p className="text-sm text-gray-600">Available to Withdraw</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(dashboard?.availableBalance || 0, 'SAR')}
                    </p>
                  </div>
                  <Link href="/guide/withdrawals">
                    <Button size="sm" variant="default">
                      Withdraw
                    </Button>
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-gray-50">
                    <p className="text-sm text-gray-500">Total Earnings</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {formatCurrency(dashboard?.totalEarnings || 0, 'SAR')}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-gray-50">
                    <p className="text-sm text-gray-500">Pending</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {formatCurrency(dashboard?.pendingEarnings || 0, 'SAR')}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {needsVerification ? (
            <Card className="p-6 opacity-60 cursor-not-allowed" onClick={() => alert('Please complete your verification before creating trips. An admin will review your account shortly.')}>
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gray-200">
                  <Plus className="h-6 w-6 text-gray-400" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-500">Create Trip</h3>
                  <p className="text-sm text-gray-400">Verification required</p>
                </div>
              </div>
            </Card>
          ) : (
            <Link href="/guide/trips/new">
              <Card hover className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary-100">
                    <Plus className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Create Trip</h3>
                    <p className="text-sm text-gray-500">Add new experience</p>
                  </div>
                </div>
              </Card>
            </Link>
          )}
          <Link href="/guide/trips">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-100">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">My Trips</h3>
                  <p className="text-sm text-gray-500">Manage your tours</p>
                </div>
              </div>
            </Card>
          </Link>
          <Link href="/guide/reviews">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-secondary-100">
                  <Star className="h-6 w-6 text-secondary-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Reviews</h3>
                  <p className="text-sm text-gray-500">See feedback</p>
                </div>
              </div>
            </Card>
          </Link>
          <Link href="/guide/profile">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-purple-100">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Profile</h3>
                  <p className="text-sm text-gray-500">Update your info</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

