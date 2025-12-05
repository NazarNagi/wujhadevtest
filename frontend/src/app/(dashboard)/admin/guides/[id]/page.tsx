'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Globe,
  Star,
  Calendar,
  Ban,
  CheckCircle,
  Shield,
  DollarSign,
  FileText,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Rating } from '@/components/ui/Rating';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/Empty';
import {
  useGuideDetails,
  useSuspendGuide,
  useActivateGuide,
  useApproveGuide,
  useRejectGuide,
} from '@/hooks/api/useAdmin';
import { formatDate, formatCurrency } from '@/lib/utils';

export default function AdminGuideDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const guideId = params.id as string;

  const { data: guide, isLoading, isError } = useGuideDetails(guideId);
  const suspendGuide = useSuspendGuide();
  const activateGuide = useActivateGuide();
  const approveGuide = useApproveGuide();
  const rejectGuide = useRejectGuide();

  const handleSuspend = async () => {
    const reason = prompt('Reason for suspension:');
    if (reason) {
      await suspendGuide.mutateAsync({ id: guideId, reason });
    }
  };

  const handleActivate = async () => {
    await activateGuide.mutateAsync(guideId);
  };

  const handleApprove = async () => {
    if (confirm('Approve this guide?')) {
      await approveGuide.mutateAsync(guideId);
    }
  };

  const handleReject = async () => {
    const reason = prompt('Reason for rejection:');
    if (reason) {
      await rejectGuide.mutateAsync({ id: guideId, reason });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  if (isError || !guide) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Guide not found"
          message="This guide account may have been deleted."
          retry={() => router.back()}
        />
      </DashboardLayout>
    );
  }

  const isPending = guide.verificationStatus === 'pending' || guide.verificationStatus === 'submitted';

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Back Button */}
        <Link
          href="/admin/guides"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Guides
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <Avatar
              src={guide.profileImage}
              firstName={guide.firstName}
              lastName={guide.lastName}
              size="xl"
              className="w-24 h-24"
            />
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900">
                  {guide.firstName} {guide.lastName}
                </h1>
                <StatusBadge status={guide.accountStatus} />
                <StatusBadge status={guide.verificationStatus} />
              </div>
              <Rating value={guide.rating} reviewCount={guide.reviewCount} />
              <p className="text-gray-500 mt-1">
                Hourly Rate: {formatCurrency(guide.hourlyRate, 'SAR')}
              </p>
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            {isPending && (
              <>
                <Button
                  onClick={handleApprove}
                  isLoading={approveGuide.isPending}
                  leftIcon={<CheckCircle className="h-4 w-4" />}
                >
                  Approve
                </Button>
                <Button
                  variant="outline"
                  onClick={handleReject}
                  isLoading={rejectGuide.isPending}
                  className="text-red-600"
                  leftIcon={<Ban className="h-4 w-4" />}
                >
                  Reject
                </Button>
              </>
            )}
            {!isPending && guide.accountStatus === 'active' && (
              <Button
                variant="outline"
                onClick={handleSuspend}
                isLoading={suspendGuide.isPending}
                className="text-red-600"
                leftIcon={<Ban className="h-4 w-4" />}
              >
                Suspend
              </Button>
            )}
            {guide.accountStatus === 'suspended' && (
              <Button
                onClick={handleActivate}
                isLoading={activateGuide.isPending}
                leftIcon={<CheckCircle className="h-4 w-4" />}
              >
                Activate
              </Button>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bio */}
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 whitespace-pre-line">
                  {guide.bio || 'No bio provided'}
                </p>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <span>{guide.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <span>{guide.phone}</span>
                </div>
              </CardContent>
            </Card>

            {/* Languages & Specialties */}
            <Card>
              <CardHeader>
                <CardTitle>Languages & Specialties</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Languages</p>
                  <div className="flex flex-wrap gap-2">
                    {guide.languages?.map((lang: string) => (
                      <Badge key={lang} variant="outline">
                        <Globe className="h-3 w-3 mr-1" />
                        {lang}
                      </Badge>
                    )) || <span className="text-gray-500">None specified</span>}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Specialties</p>
                  <div className="flex flex-wrap gap-2">
                    {guide.specialties?.map((spec: string) => (
                      <Badge key={spec} variant="secondary">{spec}</Badge>
                    )) || <span className="text-gray-500">None specified</span>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trips */}
            <Card>
              <CardHeader>
                <CardTitle>Active Trips</CardTitle>
              </CardHeader>
              <CardContent>
                {guide.trips && guide.trips.length > 0 ? (
                  <div className="space-y-4">
                    {guide.trips.map((trip: any) => (
                      <div
                        key={trip.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{trip.title}</p>
                          <p className="text-sm text-gray-500">{trip.destination}</p>
                        </div>
                        <div className="text-right">
                          <StatusBadge status={trip.status} />
                          <p className="text-sm font-medium mt-1">
                            {formatCurrency(trip.price, trip.currency)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No trips created</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Statistics */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Member Since</span>
                  <span className="font-medium">{formatDate(guide.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Completed Tours</span>
                  <span className="font-medium">{guide.completedTours || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Earnings</span>
                  <span className="font-medium">
                    {formatCurrency(guide.totalEarnings || 0, 'SAR')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Average Rating</span>
                  <span className="font-medium">{guide.rating?.toFixed(1) || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Reviews</span>
                  <span className="font-medium">{guide.reviewCount || 0}</span>
                </div>
              </div>
            </Card>

            {/* Verification Documents */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Verification</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">ID Verification</span>
                  {guide.idVerified ? (
                    <Badge variant="success">Verified</Badge>
                  ) : (
                    <Badge variant="warning">Pending</Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">License</span>
                  {guide.licenseVerified ? (
                    <Badge variant="success">Verified</Badge>
                  ) : (
                    <Badge variant="warning">Pending</Badge>
                  )}
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4">
                <FileText className="h-4 w-4 mr-2" />
                View Documents
              </Button>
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
                  <DollarSign className="h-4 w-4 mr-2" />
                  View Earnings
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

