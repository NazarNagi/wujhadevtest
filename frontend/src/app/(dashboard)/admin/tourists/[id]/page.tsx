'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Ban,
  CheckCircle,
  Star,
  CreditCard,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/Empty';
import { useTouristDetails, useSuspendTourist, useActivateTourist } from '@/hooks/api/useAdmin';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';

export default function AdminTouristDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const touristId = params.id as string;

  const { data: tourist, isLoading, isError } = useTouristDetails(touristId);
  const suspendTourist = useSuspendTourist();
  const activateTourist = useActivateTourist();

  const handleSuspend = async () => {
    const reason = prompt('Reason for suspension:');
    if (reason) {
      await suspendTourist.mutateAsync({ id: touristId, reason });
    }
  };

  const handleActivate = async () => {
    await activateTourist.mutateAsync(touristId);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  if (isError || !tourist) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Tourist not found"
          message="This tourist account may have been deleted."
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
          href="/admin/tourists"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Tourists
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              firstName={tourist.firstName}
              lastName={tourist.lastName}
              size="xl"
            />
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">
                  {tourist.firstName} {tourist.lastName}
                </h1>
                <StatusBadge status={tourist.accountStatus} />
              </div>
              <p className="text-gray-500">Tourist Account</p>
            </div>
          </div>
          <div className="flex gap-3">
            {tourist.accountStatus === 'active' ? (
              <Button
                variant="outline"
                onClick={handleSuspend}
                isLoading={suspendTourist.isPending}
                className="text-red-600 hover:bg-red-50"
                leftIcon={<Ban className="h-4 w-4" />}
              >
                Suspend Account
              </Button>
            ) : (
              <Button
                onClick={handleActivate}
                isLoading={activateTourist.isPending}
                leftIcon={<CheckCircle className="h-4 w-4" />}
              >
                Activate Account
              </Button>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <span>{tourist.email}</span>
                  {tourist.emailVerified && (
                    <Badge variant="success">Verified</Badge>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <span>{tourist.phone || 'Not provided'}</span>
                </div>
                {tourist.nationality && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <span>{tourist.nationality}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Bookings */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                {tourist.recentBookings && tourist.recentBookings.length > 0 ? (
                  <div className="space-y-4">
                    {tourist.recentBookings.map((booking: any) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            #{booking.bookingReference}
                          </p>
                          <p className="text-sm text-gray-500">
                            {formatDate(booking.tripDate)}
                          </p>
                        </div>
                        <div className="text-right">
                          <StatusBadge status={booking.status} />
                          <p className="text-sm font-medium mt-1">
                            {formatCurrency(booking.totalPrice, booking.currency)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No bookings yet</p>
                )}
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card>
              <CardHeader>
                <CardTitle>Reviews Written</CardTitle>
              </CardHeader>
              <CardContent>
                {tourist.reviewsWritten && tourist.reviewsWritten.length > 0 ? (
                  <div className="space-y-4">
                    {tourist.reviewsWritten.map((review: any) => (
                      <div key={review.id} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-500">{formatDate(review.createdAt)}</span>
                        </div>
                        <p className="text-gray-600">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No reviews written</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Account Stats */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Account Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Member Since</span>
                  <span className="font-medium">{formatDate(tourist.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Bookings</span>
                  <span className="font-medium">{tourist.totalBookings || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Spent</span>
                  <span className="font-medium">
                    {formatCurrency(tourist.totalSpent || 0, 'SAR')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Reviews Written</span>
                  <span className="font-medium">{tourist.reviewCount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Last Active</span>
                  <span className="font-medium">
                    {tourist.lastLoginAt ? formatDate(tourist.lastLoginAt) : 'Never'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Email
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <CreditCard className="h-4 w-4 mr-2" />
                  View Transactions
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

