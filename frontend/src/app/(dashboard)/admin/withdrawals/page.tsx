'use client';

import { useState } from 'react';
import { Wallet, Check, X, Clock, DollarSign } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import {
  usePendingWithdrawals,
  useAdminWithdrawals,
  useApproveWithdrawal,
  useRejectWithdrawal,
  useMarkWithdrawalProcessing,
  useCompleteWithdrawal,
} from '@/hooks/api/useAdmin';
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/utils';

export default function AdminWithdrawalsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data: pendingWithdrawals, isLoading: pendingLoading } = usePendingWithdrawals();
  const { data, isLoading: allLoading } = useAdminWithdrawals({ page, status: statusFilter || undefined });
  
  const approveWithdrawal = useApproveWithdrawal();
  const rejectWithdrawal = useRejectWithdrawal();
  const markProcessing = useMarkWithdrawalProcessing();
  const completeWithdrawal = useCompleteWithdrawal();

  const isLoading = pendingLoading || allLoading;

  const handleApprove = async (id: string) => {
    if (confirm('Approve this withdrawal request?')) {
      await approveWithdrawal.mutateAsync(id);
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Reason for rejection:');
    if (reason) {
      await rejectWithdrawal.mutateAsync({ id, reason });
    }
  };

  const handleMarkProcessing = async (id: string) => {
    await markProcessing.mutateAsync(id);
  };

  const handleComplete = async (id: string) => {
    const transactionRef = prompt('Enter bank transaction reference (optional):');
    await completeWithdrawal.mutateAsync({ id, transactionRef: transactionRef || undefined });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Withdrawal Management</h1>
          <p className="mt-1 text-gray-500">
            Process guide withdrawal requests
          </p>
        </div>

        {/* Pending Withdrawals */}
        {pendingWithdrawals && pendingWithdrawals.length > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-yellow-800">
                <Clock className="h-5 w-5" />
                Pending Approval ({pendingWithdrawals.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingWithdrawals.slice(0, 5).map((withdrawal) => (
                  <div
                    key={withdrawal.id}
                    className="flex items-center justify-between p-4 bg-white rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {withdrawal.accountHolderName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {withdrawal.bankName} • {formatRelativeTime(withdrawal.requestedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-lg font-semibold">
                        {formatCurrency(withdrawal.amount, withdrawal.currency)}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleApprove(withdrawal.id)}
                          isLoading={approveWithdrawal.isPending}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReject(withdrawal.id)}
                          isLoading={rejectWithdrawal.isPending}
                          className="text-red-600"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Withdrawals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>All Withdrawals</CardTitle>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <PageSpinner />
            ) : !data?.data || data.data.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="No withdrawals found"
                description="No withdrawals match your filters."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guide</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bank</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Requested</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {data.data.map((withdrawal) => (
                      <tr key={withdrawal.id}>
                        <td className="px-4 py-4">
                          <p className="font-medium">{withdrawal.accountHolderName}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-sm">{withdrawal.bankName}</p>
                          <p className="text-xs text-gray-500">•••• {withdrawal.iban.slice(-4)}</p>
                        </td>
                        <td className="px-4 py-4 font-medium">
                          {formatCurrency(withdrawal.amount, withdrawal.currency)}
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={withdrawal.status} />
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500">
                          {formatDate(withdrawal.requestedAt)}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            {withdrawal.status === 'approved' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleMarkProcessing(withdrawal.id)}
                              >
                                Mark Processing
                              </Button>
                            )}
                            {withdrawal.status === 'processing' && (
                              <Button
                                size="sm"
                                onClick={() => handleComplete(withdrawal.id)}
                              >
                                Complete
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Pagination */}
                {data.totalPages > 1 && (
                  <div className="px-4 py-4 border-t flex items-center justify-between">
                    <p className="text-sm text-gray-500">
                      Page {page} of {data.totalPages}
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
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

