'use client';

import { useState } from 'react';
import { CreditCard, Plus, Trash2, Check, Building2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import {
  useBankAccounts,
  useAddBankAccount,
  useSetDefaultBankAccount,
  useDeleteBankAccount,
} from '@/hooks/api/useGuide';
import { isValidSaudiIBAN } from '@/lib/utils';
import { GUIDE_CONSTRAINTS } from '@/types';

const bankAccountSchema = z.object({
  iban: z.string().refine(isValidSaudiIBAN, 'Invalid Saudi IBAN format'),
  bankName: z.string().min(2, 'Bank name is required'),
  accountHolderName: z.string().min(2, 'Account holder name is required'),
});

type BankAccountForm = z.infer<typeof bankAccountSchema>;

const saudiBanks = [
  'Al Rajhi Bank',
  'National Commercial Bank (NCB)',
  'Saudi National Bank (SNB)',
  'Riyad Bank',
  'Banque Saudi Fransi',
  'Saudi British Bank (SABB)',
  'Arab National Bank',
  'Alinma Bank',
  'Bank AlJazira',
  'Bank Albilad',
];

export default function GuideBankAccountsPage() {
  const [showAddForm, setShowAddForm] = useState(false);
  const { data: bankAccounts, isLoading } = useBankAccounts();
  const addBankAccount = useAddBankAccount();
  const setDefaultAccount = useSetDefaultBankAccount();
  const deleteAccount = useDeleteBankAccount();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<BankAccountForm>({
    resolver: zodResolver(bankAccountSchema),
  });

  const onSubmit = async (data: BankAccountForm) => {
    await addBankAccount.mutateAsync(data);
    reset();
    setShowAddForm(false);
  };

  const handleSetDefault = async (id: string) => {
    await setDefaultAccount.mutateAsync(id);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this bank account?')) {
      await deleteAccount.mutateAsync(id);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  const canAddMore = !bankAccounts || bankAccounts.length < GUIDE_CONSTRAINTS.MAX_BANK_ACCOUNTS;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bank Accounts</h1>
            <p className="mt-1 text-gray-500">
              Manage your bank accounts for withdrawals
            </p>
          </div>
          {canAddMore && (
            <Button
              onClick={() => setShowAddForm(true)}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add Bank Account
            </Button>
          )}
        </div>

        {/* Add Form */}
        {showAddForm && (
          <Card className="p-6 border-2 border-primary-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Bank Account</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="form-group">
                <label className="form-label">IBAN</label>
                <Input
                  placeholder="SA0000000000000000000000"
                  error={errors.iban?.message}
                  {...register('iban')}
                />
                <p className="mt-1 text-xs text-gray-500">
                  Saudi IBAN starts with SA followed by 22 digits
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">Bank Name</label>
                <select
                  className="w-full rounded-lg border border-gray-200 px-4 py-3"
                  {...register('bankName')}
                >
                  <option value="">Select bank</option>
                  {saudiBanks.map((bank) => (
                    <option key={bank} value={bank}>{bank}</option>
                  ))}
                </select>
                {errors.bankName && (
                  <p className="mt-1 text-sm text-red-500">{errors.bankName.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Account Holder Name</label>
                <Input
                  placeholder="As shown on bank account"
                  error={errors.accountHolderName?.message}
                  {...register('accountHolderName')}
                />
              </div>

              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowAddForm(false);
                    reset();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" isLoading={addBankAccount.isPending}>
                  Add Account
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Bank Accounts List */}
        {!bankAccounts || bankAccounts.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No bank accounts"
            description="Add a bank account to receive your earnings."
            action={{
              label: 'Add Bank Account',
              onClick: () => setShowAddForm(true),
            }}
          />
        ) : (
          <div className="grid gap-4">
            {bankAccounts.map((account) => (
              <Card key={account.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-primary-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">{account.bankName}</p>
                        {account.isDefault && (
                          <Badge variant="success">Default</Badge>
                        )}
                        {account.isVerified && (
                          <Badge variant="info">Verified</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        IBAN: {account.iban.slice(0, 4)}...{account.iban.slice(-4)}
                      </p>
                      <p className="text-sm text-gray-500">{account.accountHolderName}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {!account.isDefault && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetDefault(account.id)}
                        isLoading={setDefaultAccount.isPending}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Set Default
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(account.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      isLoading={deleteAccount.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Info */}
        <Card className="p-4 bg-blue-50 border-blue-200">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> You can add up to {GUIDE_CONSTRAINTS.MAX_BANK_ACCOUNTS} bank accounts. 
            Withdrawals will be processed to your default account. Processing typically takes 1-3 business days.
          </p>
        </Card>
      </div>
    </DashboardLayout>
  );
}

