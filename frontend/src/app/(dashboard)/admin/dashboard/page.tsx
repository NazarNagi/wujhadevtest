'use client';

import Link from 'next/link';
import {
  Users,
  Shield,
  MapPin,
  Calendar,
  DollarSign,
  Star,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  FileText,
  Clock,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { Avatar } from '@/components/ui/Avatar';
import {
  useAdminDashboard,
  usePendingGuides,
  usePendingWithdrawals,
} from '@/hooks/api/useAdmin';
import { useReportedReviews } from '@/hooks/api/useReviews';
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  color,
  href,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  trend?: string;
  color: string;
  href?: string;
}) {
  const content = (
    <Card className={`p-6 ${href ? 'hover:shadow-lg transition-shadow cursor-pointer' : ''}`}>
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
      <p className="mt-4 text-3xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </Card>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const { data: dashboard, isLoading: dashboardLoading } = useAdminDashboard();
  const { data: pendingGuides, isLoading: guidesLoading } = usePendingGuides();
  const { data: pendingWithdrawals, isLoading: withdrawalsLoading } = usePendingWithdrawals();
  const { data: reportedReviews, isLoading: reviewsLoading } = useReportedReviews();

  const isLoading = dashboardLoading || guidesLoading || withdrawalsLoading || reviewsLoading;

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  const alertCount =
    (dashboard?.pendingGuides || 0) +
    (dashboard?.pendingWithdrawals || 0) +
    (dashboard?.reportedReviews || 0);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-2xl p-8 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                Admin Dashboard
              </h1>
              <p className="mt-2 text-red-100">
                Welcome back, {user?.firstName}. Here's what's happening today.
              </p>
            </div>
            {alertCount > 0 && (
              <div className="bg-white/20 backdrop-blur rounded-lg px-4 py-2">
                <p className="text-sm font-medium">
                  {alertCount} items need attention
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Users}
            label="Total Tourists"
            value={dashboard?.totalTourists || 0}
            color="bg-blue-500"
            href="/admin/tourists"
          />
          <StatCard
            icon={Shield}
            label="Total Guides"
            value={dashboard?.totalGuides || 0}
            color="bg-primary-500"
            href="/admin/guides"
          />
          <StatCard
            icon={MapPin}
            label="Total Trips"
            value={dashboard?.totalTrips || 0}
            color="bg-purple-500"
            href="/admin/trips"
          />
          <StatCard
            icon={DollarSign}
            label="Total Revenue"
            value={formatCurrency(dashboard?.totalRevenue || 0, 'SAR')}
            trend="+12%"
            color="bg-green-500"
          />
        </div>

        {/* Alerts Section */}
        {alertCount > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="h-6 w-6 text-yellow-600" />
              <h2 className="text-lg font-semibold text-yellow-800">
                Requires Attention
              </h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {(dashboard?.pendingGuides || 0) > 0 && (
                <Link
                  href="/admin/pending-guides"
                  className="flex items-center justify-between p-4 bg-white rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-100">
                      <Shield className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Pending Guides</p>
                      <p className="text-sm text-gray-500">Awaiting approval</p>
                    </div>
                  </div>
                  <Badge variant="warning">{dashboard?.pendingGuides}</Badge>
                </Link>
              )}
              {(dashboard?.pendingWithdrawals || 0) > 0 && (
                <Link
                  href="/admin/withdrawals"
                  className="flex items-center justify-between p-4 bg-white rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-100">
                      <DollarSign className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Withdrawals</p>
                      <p className="text-sm text-gray-500">Pending review</p>
                    </div>
                  </div>
                  <Badge variant="warning">{dashboard?.pendingWithdrawals}</Badge>
                </Link>
              )}
              {(dashboard?.reportedReviews || 0) > 0 && (
                <Link
                  href="/admin/reviews"
                  className="flex items-center justify-between p-4 bg-white rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-red-100">
                      <Star className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Reported Reviews</p>
                      <p className="text-sm text-gray-500">Needs moderation</p>
                    </div>
                  </div>
                  <Badge variant="danger">{dashboard?.reportedReviews}</Badge>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Pending Guide Approvals */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary-600" />
                Pending Guide Approvals
              </CardTitle>
              <Link
                href="/admin/pending-guides"
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View all
                <ChevronRight className="h-4 w-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {!pendingGuides || pendingGuides.length === 0 ? (
                <EmptyState
                  icon={Shield}
                  title="No pending approvals"
                  description="All guide applications have been reviewed."
                />
              ) : (
                <div className="space-y-3">
                  {pendingGuides.slice(0, 4).map((guide) => (
                    <div
                      key={guide.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar
                          firstName={guide.firstName}
                          lastName={guide.lastName}
                          src={guide.profileImage}
                          size="md"
                        />
                        <div>
                          <p className="font-medium text-gray-900">
                            {guide.firstName} {guide.lastName}
                          </p>
                          <p className="text-sm text-gray-500">{guide.email}</p>
                        </div>
                      </div>
                      <Link href={`/admin/guides/${guide.id}`}>
                        <Button size="sm">Review</Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Withdrawals */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                Pending Withdrawals
              </CardTitle>
              <Link
                href="/admin/withdrawals"
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View all
                <ChevronRight className="h-4 w-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {!pendingWithdrawals || pendingWithdrawals.length === 0 ? (
                <EmptyState
                  icon={DollarSign}
                  title="No pending withdrawals"
                  description="All withdrawal requests have been processed."
                />
              ) : (
                <div className="space-y-3">
                  {pendingWithdrawals.slice(0, 4).map((withdrawal) => (
                    <div
                      key={withdrawal.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-gray-50"
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          {withdrawal.accountHolderName}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatRelativeTime(withdrawal.requestedAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(withdrawal.amount, withdrawal.currency)}
                        </p>
                        <StatusBadge status={withdrawal.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/admin/tourists">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-100">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Manage Tourists</h3>
                  <p className="text-sm text-gray-500">View all users</p>
                </div>
              </div>
            </Card>
          </Link>
          <Link href="/admin/guides">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary-100">
                  <Shield className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Manage Guides</h3>
                  <p className="text-sm text-gray-500">Review & approve</p>
                </div>
              </div>
            </Card>
          </Link>
          <Link href="/admin/analytics">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-purple-100">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Analytics</h3>
                  <p className="text-sm text-gray-500">View reports</p>
                </div>
              </div>
            </Card>
          </Link>
          <Link href="/admin/audit-logs">
            <Card hover className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gray-100">
                  <FileText className="h-6 w-6 text-gray-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Audit Logs</h3>
                  <p className="text-sm text-gray-500">Activity history</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

