'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Shield, Eye, Ban, CheckCircle, Star } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Rating } from '@/components/ui/Rating';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useAdminGuides, useSuspendGuide, useActivateGuide } from '@/hooks/api/useAdmin';
import { formatDate } from '@/lib/utils';

export default function AdminGuidesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminGuides({ page, search, status: statusFilter || undefined });
  const suspendGuide = useSuspendGuide();
  const activateGuide = useActivateGuide();

  const handleSuspend = async (id: string) => {
    const reason = prompt('Reason for suspension:');
    if (reason) {
      await suspendGuide.mutateAsync({ id, reason });
    }
  };

  const handleActivate = async (id: string) => {
    await activateGuide.mutateAsync(id);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Guide Management</h1>
            <p className="mt-1 text-gray-500">
              View and manage guide accounts
            </p>
          </div>
          <Link href="/admin/pending-guides">
            <Button variant="outline">View Pending Approvals</Button>
          </Link>
        </div>

        {/* Search & Filters */}
        <div className="flex gap-4">
          <div className="flex-1 max-w-md">
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-5 w-5" />}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-4 py-2"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {/* Guides List */}
        {isLoading ? (
          <PageSpinner />
        ) : !data?.data || data.data.length === 0 ? (
          <EmptyState
            icon={Shield}
            title="No guides found"
            description={search ? 'Try a different search term.' : 'No guides registered yet.'}
          />
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guide</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verification</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {data.data.map((guide) => (
                    <tr key={guide.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={guide.profileImage}
                            firstName={guide.firstName}
                            lastName={guide.lastName}
                            size="sm"
                          />
                          <div>
                            <p className="font-medium text-gray-900">
                              {guide.firstName} {guide.lastName}
                            </p>
                            <p className="text-sm text-gray-500">{guide.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={guide.verificationStatus} />
                      </td>
                      <td className="px-6 py-4">
                        <Rating value={guide.rating} reviewCount={guide.reviewCount} size="sm" />
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={guide.accountStatus} />
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(guide.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Link href={`/admin/guides/${guide.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          {guide.accountStatus === 'active' ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSuspend(guide.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleActivate(guide.id)}
                              className="text-green-600 hover:text-green-700"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="px-6 py-4 border-t flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Showing {(page - 1) * 10 + 1} to {Math.min(page * 10, data.total)} of {data.total}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                    Previous
                  </Button>
                  <Button variant="outline" size="sm" disabled={page === data.totalPages} onClick={() => setPage((p) => p + 1)}>
                    Next
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

