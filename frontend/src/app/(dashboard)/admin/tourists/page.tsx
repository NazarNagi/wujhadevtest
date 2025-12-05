'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Users, Eye, Ban, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useAdminTourists, useSuspendTourist, useActivateTourist } from '@/hooks/api/useAdmin';
import { formatDate } from '@/lib/utils';

export default function AdminTouristsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminTourists({ page, search });
  const suspendTourist = useSuspendTourist();
  const activateTourist = useActivateTourist();

  const handleSuspend = async (id: string) => {
    const reason = prompt('Reason for suspension:');
    if (reason) {
      await suspendTourist.mutateAsync({ id, reason });
    }
  };

  const handleActivate = async (id: string) => {
    await activateTourist.mutateAsync(id);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tourist Management</h1>
            <p className="mt-1 text-gray-500">
              View and manage tourist accounts
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="flex gap-4">
          <div className="flex-1 max-w-md">
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-5 w-5" />}
            />
          </div>
        </div>

        {/* Tourists List */}
        {isLoading ? (
          <PageSpinner />
        ) : !data?.data || data.data.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No tourists found"
            description={search ? 'Try a different search term.' : 'No tourists registered yet.'}
          />
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {data.data.map((tourist) => (
                    <tr key={tourist.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar
                            firstName={tourist.firstName}
                            lastName={tourist.lastName}
                            size="sm"
                          />
                          <div>
                            <p className="font-medium text-gray-900">
                              {tourist.firstName} {tourist.lastName}
                            </p>
                            <p className="text-sm text-gray-500">{tourist.nationality || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900">{tourist.email}</p>
                        <p className="text-sm text-gray-500">{tourist.phone}</p>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={tourist.accountStatus} />
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(tourist.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Link href={`/admin/tourists/${tourist.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          {tourist.accountStatus === 'active' ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSuspend(tourist.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleActivate(tourist.id)}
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
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === data.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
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

