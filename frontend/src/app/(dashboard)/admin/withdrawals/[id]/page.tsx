'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Wallet,
  Building2,
  Calendar,
  Check,
  X,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/Empty';
import {
  useWithdrawalDetails,
  useApproveWithdrawal,
  useRejectWithdrawal,
  useMarkWithdrawalProcessing,
  useCompleteWithdrawal,
} from '@/hooks/api/useAdmin';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';

export default function AdminWithdrawalDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const withdrawalId = params.id as string;

  const { data: withdrawal, isLoading, isError } = useWithdrawalDetails(withdrawalId);
  const approveWithdrawal = useApproveWithdrawal();
  const rejectWithdrawal = useRejectWithdrawal();
  const markProcessing = useMarkWithdrawalProcessing();
  const completeWithdrawal = useCompleteWithdrawal();

  const handleApprove = async () => {
    if (confirm('Approve this withdrawal request?')) {
      await approveWithdrawal.mutateAsync(withdrawalId);
    }
  };

  const handleReject = async () => {
    const reason = prompt('Reason for rejection:');
    if (reason) {
      await rejectWithdrawal.mutateAsync({ id: withdrawalId, reason });
    }
  };

  const handleMarkProcessing = async () => {
    await markProcessing.mutateAsync(withdrawalId);
  };

  const handleComplete = async () => {
    const transactionRef = prompt('Enter bank transaction reference (optional):');
    await completeWithdrawal.mutateAsync({ id: withdrawalId, transactionRef: transactionRef || undefined });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  if (isError || !withdrawal) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Withdrawal not found"
          message="This withdrawal request may have been deleted."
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
          href="/admin/withdrawals"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Withdrawals
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                Withdrawal Request
              </h1>
              <StatusBadge status={withdrawal.status} />
            </div>
            <p className="mt-1 text-gray-500">
              Requested on {formatDateTime(withdrawal.requestedAt)}
            </p>
          </div>
          <div className="flex gap-3">
            {withdrawal.status === 'pending' && (
              <>
                <Button
                  onClick={handleApprove}
                  isLoading={approveWithdrawal.isPending}
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  Approve
                </Button>
                <Button
                  variant="outline"
                  onClick={handleReject}
                  isLoading={rejectWithdrawal.isPending}
                  className="text-red-600 hover:bg-red-50"
                  leftIcon={<X className="h-4 w-4" />}
                >
                  Reject
                </Button>
              </>
            )}
            {withdrawal.status === 'approved' && (
              <Button
                onClick={handleMarkProcessing}
                isLoading={markProcessing.isPending}
                leftIcon={<Clock className="h-4 w-4" />}
              >
                Mark as Processing
              </Button>
            )}
            {withdrawal.status === 'processing' && (
              <Button
                onClick={handleComplete}
                isLoading={completeWithdrawal.isPending}
                leftIcon={<Check className="h-4 w-4" />}
              >
                Mark Complete
              </Button>
            )}
          </div>
        </div>

        {/* Status Alert */}
        {withdrawal.status === 'pending' && (
          <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-yellow-800">Action Required</h3>
                <p className="mt-1 text-sm text-yellow-600">
                  Please review this withdrawal request and approve or reject it.
                </p>
              </div>
            </div>
          </div>
        )}

        {withdrawal.status === 'rejected' && withdrawal.rejectionReason && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200">
            <div className="flex items-start gap-3">
              <X className="h-5 w-5 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-red-800">Rejection Reason</h3>
                <p className="mt-1 text-sm text-red-600">{withdrawal.rejectionReason}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Amount */}
            <Card className="p-6 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-primary-100">Withdrawal Amount</p>
                  <p className="text-4xl font-bold mt-1">
                    {formatCurrency(withdrawal.amount, withdrawal.currency)}
                  </p>
                </div>
                <div className="p-4 rounded-full bg-white/20">
                  <Wallet className="h-8 w-8" />
                </div>
              </div>
            </Card>

            {/* Bank Account Details */}
            <Card>
              <CardHeader>
                <CardTitle>Bank Account Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{withdrawal.bankName}</p>
                    <p className="text-sm text-gray-500">
                      IBAN: {withdrawal.iban.slice(0, 4)}****{withdrawal.iban.slice(-4)}
                    </p>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Account Holder</p>
                  <p className="font-medium text-gray-900">{withdrawal.accountHolderName}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Full IBAN</p>
                  <p className="font-mono text-gray-900">{withdrawal.iban}</p>
                </div>
              </CardContent>
            </Card>

            {/* Guide Info */}
            <Card>
              <CardHeader>
                <CardTitle>Guide Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar
                    firstName={withdrawal.guide?.firstName}
                    lastName={withdrawal.guide?.lastName}
                    size="lg"
                  />
                  <div>
                    <p className="font-medium text-gray-900">
                      {withdrawal.guide?.firstName} {withdrawal.guide?.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{withdrawal.guide?.email}</p>
                    <Link
                      href={`/admin/guides/${withdrawal.guideId}`}
                      className="mt-2 inline-block text-primary-600 hover:text-primary-700 text-sm"
                    >
                      View Guide Profile →
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Status Timeline */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-2" />
                  <div>
                    <p className="font-medium text-gray-900">Requested</p>
                    <p className="text-sm text-gray-500">{formatDateTime(withdrawal.requestedAt)}</p>
                  </div>
                </div>
                {withdrawal.approvedAt && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-600 mt-2" />
                    <div>
                      <p className="font-medium text-gray-900">Approved</p>
                      <p className="text-sm text-gray-500">{formatDateTime(withdrawal.approvedAt)}</p>
                    </div>
                  </div>
                )}
                {withdrawal.processingStartedAt && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-yellow-600 mt-2" />
                    <div>
                      <p className="font-medium text-gray-900">Processing Started</p>
                      <p className="text-sm text-gray-500">{formatDateTime(withdrawal.processingStartedAt)}</p>
                    </div>
                  </div>
                )}
                {withdrawal.processedAt && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-600 mt-2" />
                    <div>
                      <p className="font-medium text-gray-900">Completed</p>
                      <p className="text-sm text-gray-500">{formatDateTime(withdrawal.processedAt)}</p>
                    </div>
                  </div>
                )}
                {withdrawal.rejectedAt && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-red-600 mt-2" />
                    <div>
                      <p className="font-medium text-gray-900">Rejected</p>
                      <p className="text-sm text-gray-500">{formatDateTime(withdrawal.rejectedAt)}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Transaction Reference */}
            {withdrawal.transactionReference && (
              <Card className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Bank Reference</h3>
                <p className="font-mono text-gray-900 bg-gray-50 p-3 rounded">
                  {withdrawal.transactionReference}
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

