'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  TrendingUp,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  Download,
  Wallet,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { useGuideEarnings, useGuideTransactions } from '@/hooks/api/useGuide';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function GuideEarningsPage() {
  const [page, setPage] = useState(1);
  const { data: earnings, isLoading: earningsLoading } = useGuideEarnings();
  const { data: transactions, isLoading: transactionsLoading } = useGuideTransactions({ page, limit: 10 });

  const isLoading = earningsLoading || transactionsLoading;

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earning':
        return <ArrowUpRight className="h-4 w-4 text-green-600" />;
      case 'withdrawal':
        return <ArrowDownRight className="h-4 w-4 text-blue-600" />;
      case 'platform_fee':
        return <ArrowDownRight className="h-4 w-4 text-orange-600" />;
      case 'refund_deduction':
        return <ArrowDownRight className="h-4 w-4 text-red-600" />;
      default:
        return <DollarSign className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'earning':
        return 'text-green-600';
      case 'withdrawal':
      case 'platform_fee':
      case 'refund_deduction':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Earnings</h1>
            <p className="mt-1 text-gray-500">
              Track your earnings and transactions
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" leftIcon={<Download className="h-4 w-4" />}>
              Export
            </Button>
            <Link href="/guide/withdrawals">
              <Button leftIcon={<Wallet className="h-4 w-4" />}>
                Withdraw
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-green-100">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            <p className="mt-4 text-2xl font-bold text-gray-900">
              {formatCurrency(earnings?.totalEarnings || 0, earnings?.currency || 'SAR')}
            </p>
            <p className="text-sm text-gray-500">Total Earnings</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-blue-100">
                <Wallet className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-green-600">
              {formatCurrency(earnings?.availableBalance || 0, earnings?.currency || 'SAR')}
            </p>
            <p className="text-sm text-gray-500">Available Balance</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-yellow-100">
                <Calendar className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-gray-900">
              {formatCurrency(earnings?.pendingEarnings || 0, earnings?.currency || 'SAR')}
            </p>
            <p className="text-sm text-gray-500">Pending Earnings</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-purple-100">
                <ArrowDownRight className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-gray-900">
              {formatCurrency(earnings?.totalWithdrawn || 0, earnings?.currency || 'SAR')}
            </p>
            <p className="text-sm text-gray-500">Total Withdrawn</p>
          </Card>
        </div>

        {/* Platform Fee Info */}
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <DollarSign className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-blue-800">Platform Fee</p>
              <p className="text-sm text-blue-600">
                Wujha charges a {earnings?.platformFeePercentage || 15}% platform fee on each booking.
              </p>
            </div>
          </div>
        </Card>

        {/* Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
          </CardHeader>
          <CardContent>
            {!transactions?.data || transactions.data.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No transactions yet</p>
            ) : (
              <div className="space-y-4">
                {transactions.data.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-full bg-white">
                        {getTransactionIcon(transaction.type)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 capitalize">
                          {transaction.type.replace('_', ' ')}
                        </p>
                        <p className="text-sm text-gray-500">{transaction.description}</p>
                        <p className="text-xs text-gray-400">
                          {formatDate(transaction.createdAt)}
                        </p>
                      </div>
                    </div>
                    <p className={`text-lg font-semibold ${getTransactionColor(transaction.type)}`}>
                      {transaction.type === 'earning' ? '+' : '-'}
                      {formatCurrency(transaction.amount, transaction.currency)}
                    </p>
                  </div>
                ))}

                {/* Pagination */}
                {transactions.totalPages > 1 && (
                  <div className="flex justify-center gap-2 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      Previous
                    </Button>
                    <span className="flex items-center px-4 text-sm text-gray-500">
                      Page {page} of {transactions.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === transactions.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </Button>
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

