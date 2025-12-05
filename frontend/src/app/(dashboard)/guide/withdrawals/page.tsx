'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Wallet, Plus, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import {
  useGuideEarnings,
  useWithdrawalRequests,
  useRequestWithdrawal,
  useBankAccounts,
} from '@/hooks/api/useGuide';
import { formatCurrency, formatDate } from '@/lib/utils';
import { WITHDRAWAL_CONSTRAINTS } from '@/types';

export default function GuideWithdrawalsPage() {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [selectedBankId, setSelectedBankId] = useState('');

  const { data: earnings, isLoading: earningsLoading } = useGuideEarnings();
  const { data: withdrawals, isLoading: withdrawalsLoading } = useWithdrawalRequests();
  const { data: bankAccounts } = useBankAccounts();
  const requestWithdrawal = useRequestWithdrawal();

  const isLoading = earningsLoading || withdrawalsLoading;

  const handleSubmitRequest = async () => {
    const numAmount = parseFloat(amount);
    if (numAmount >= WITHDRAWAL_CONSTRAINTS.MIN_AMOUNT && selectedBankId) {
      await requestWithdrawal.mutateAsync({
        amount: numAmount,
        bankAccountId: selectedBankId,
      });
      setShowRequestForm(false);
      setAmount('');
      setSelectedBankId('');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'rejected':
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'pending':
      case 'processing':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Withdrawals</h1>
            <p className="mt-1 text-gray-500">
              Request and track your withdrawal requests
            </p>
          </div>
          <Button
            onClick={() => setShowRequestForm(true)}
            leftIcon={<Plus className="h-4 w-4" />}
            disabled={!earnings?.availableBalance || earnings.availableBalance < WITHDRAWAL_CONSTRAINTS.MIN_AMOUNT}
          >
            Request Withdrawal
          </Button>
        </div>

        {/* Available Balance */}
        <Card className="p-6 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100">Available Balance</p>
              <p className="text-3xl font-bold mt-1">
                {formatCurrency(earnings?.availableBalance || 0, earnings?.currency || 'SAR')}
              </p>
            </div>
            <div className="p-4 rounded-full bg-white/20">
              <Wallet className="h-8 w-8" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/20">
            <div className="flex justify-between text-sm">
              <span className="text-primary-100">Min withdrawal: {formatCurrency(WITHDRAWAL_CONSTRAINTS.MIN_AMOUNT, 'SAR')}</span>
              <span className="text-primary-100">Max: {formatCurrency(WITHDRAWAL_CONSTRAINTS.MAX_AMOUNT, 'SAR')}</span>
            </div>
          </div>
        </Card>

        {/* Request Form Modal */}
        {showRequestForm && (
          <Card className="p-6 border-2 border-primary-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Request Withdrawal</h3>
            <div className="space-y-4">
              <div className="form-group">
                <label className="form-label">Amount (SAR)</label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Min ${WITHDRAWAL_CONSTRAINTS.MIN_AMOUNT} SAR`}
                  min={WITHDRAWAL_CONSTRAINTS.MIN_AMOUNT}
                  max={Math.min(earnings?.availableBalance || 0, WITHDRAWAL_CONSTRAINTS.MAX_AMOUNT)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Bank Account</label>
                {!bankAccounts || bankAccounts.length === 0 ? (
                  <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
                    <p className="text-sm text-yellow-800">
                      No bank accounts found.{' '}
                      <Link href="/guide/bank-accounts" className="text-primary-600 hover:underline">
                        Add a bank account
                      </Link>{' '}
                      first.
                    </p>
                  </div>
                ) : (
                  <select
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3"
                  >
                    <option value="">Select bank account</option>
                    {bankAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.bankName} - {account.iban.slice(-4)} 
                        {account.isDefault && ' (Default)'}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setShowRequestForm(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitRequest}
                  isLoading={requestWithdrawal.isPending}
                  disabled={
                    !amount ||
                    parseFloat(amount) < WITHDRAWAL_CONSTRAINTS.MIN_AMOUNT ||
                    !selectedBankId
                  }
                >
                  Submit Request
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Withdrawal History */}
        <Card>
          <CardHeader>
            <CardTitle>Withdrawal History</CardTitle>
          </CardHeader>
          <CardContent>
            {!withdrawals || withdrawals.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="No withdrawals yet"
                description="Your withdrawal history will appear here."
              />
            ) : (
              <div className="space-y-4">
                {withdrawals.map((withdrawal) => (
                  <div
                    key={withdrawal.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      {getStatusIcon(withdrawal.status)}
                      <div>
                        <p className="font-medium text-gray-900">
                          {formatCurrency(withdrawal.amount, withdrawal.currency)}
                        </p>
                        <p className="text-sm text-gray-500">
                          {withdrawal.bankName} •••• {withdrawal.iban.slice(-4)}
                        </p>
                        <p className="text-xs text-gray-400">
                          Requested {formatDate(withdrawal.requestedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={withdrawal.status} />
                      {withdrawal.processedAt && (
                        <p className="text-xs text-gray-500 mt-1">
                          Processed {formatDate(withdrawal.processedAt)}
                        </p>
                      )}
                      {withdrawal.rejectionReason && (
                        <p className="text-xs text-red-500 mt-1">
                          {withdrawal.rejectionReason}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

