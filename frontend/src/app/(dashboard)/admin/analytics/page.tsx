'use client';

import { useState } from 'react';
import {
  TrendingUp,
  Users,
  MapPin,
  DollarSign,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { useAnalytics } from '@/hooks/api/useAdmin';
import { formatCurrency } from '@/lib/utils';

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const { data: analytics, isLoading } = useAnalytics(period);

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  // Mock data for demonstration
  const stats = {
    revenue: { value: 125000, change: 12.5 },
    bookings: { value: 234, change: 8.2 },
    newUsers: { value: 156, change: -3.4 },
    activeGuides: { value: 48, change: 5.0 },
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="mt-1 text-gray-500">
              Platform performance and insights
            </p>
          </div>
          <div className="flex gap-2">
            {(['day', 'week', 'month', 'year'] as const).map((p) => (
              <Button
                key={p}
                variant={period === p ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod(p)}
                className="capitalize"
              >
                {p}
              </Button>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-green-100">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${stats.revenue.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stats.revenue.change >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                {Math.abs(stats.revenue.change)}%
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-gray-900">
              {formatCurrency(stats.revenue.value, 'SAR')}
            </p>
            <p className="text-sm text-gray-500">Total Revenue</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-blue-100">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${stats.bookings.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stats.bookings.change >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                {Math.abs(stats.bookings.change)}%
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-gray-900">{stats.bookings.value}</p>
            <p className="text-sm text-gray-500">Total Bookings</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-purple-100">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${stats.newUsers.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stats.newUsers.change >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                {Math.abs(stats.newUsers.change)}%
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-gray-900">{stats.newUsers.value}</p>
            <p className="text-sm text-gray-500">New Users</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-orange-100">
                <MapPin className="h-6 w-6 text-orange-600" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${stats.activeGuides.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stats.activeGuides.change >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                {Math.abs(stats.activeGuides.change)}%
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-gray-900">{stats.activeGuides.value}</p>
            <p className="text-sm text-gray-500">Active Guides</p>
          </Card>
        </div>

        {/* Charts Placeholder */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center text-gray-400 border-2 border-dashed rounded-lg">
                Chart placeholder - integrate with Recharts
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bookings by Destination</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center text-gray-400 border-2 border-dashed rounded-lg">
                Chart placeholder - integrate with Recharts
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Performers */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Destinations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {['AlUla', 'Riyadh', 'Jeddah', 'Neom', 'Abha'].map((dest, i) => (
                  <div key={dest} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-600 text-sm font-medium flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="font-medium">{dest}</span>
                    </div>
                    <span className="text-gray-500">{Math.floor(Math.random() * 50 + 10)} bookings</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Guides</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {['Ahmed Al-Rashid', 'Mohammed Ali', 'Fatima Hassan', 'Omar Khan', 'Sara Ahmed'].map((guide, i) => (
                  <div key={guide} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-secondary-100 text-secondary-600 text-sm font-medium flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="font-medium">{guide}</span>
                    </div>
                    <span className="text-gray-500">{formatCurrency(Math.floor(Math.random() * 20000 + 5000), 'SAR')}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

