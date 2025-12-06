'use client';

import { useState } from 'react';
import { CreditCard, Plus, Trash2, Check, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { PaymentMethod } from '@/types';

const cardIcons: Record<string, string> = {
  CARD: '💳',
  MADA: '🏦',
  APPLE_PAY: '🍎',
  STC_PAY: '📱',
};

export default function TouristPaymentMethodsPage() {
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: paymentMethods, isLoading } = useQuery({
    queryKey: ['tourist', 'payment-methods'],
    queryFn: () => apiClient.get<PaymentMethod[]>('/tourist/payment-methods'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/tourist/payment-methods/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tourist', 'payment-methods'] });
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: (id: string) => apiClient.post(`/tourist/payment-methods/${id}/default`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tourist', 'payment-methods'] });
    },
  });

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this payment method?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const handleSetDefault = async (id: string) => {
    await setDefaultMutation.mutateAsync(id);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payment Methods</h1>
            <p className="mt-1 text-gray-500">
              Manage your saved payment methods
            </p>
          </div>
          <Button
            onClick={() => setShowAddForm(true)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add Payment Method
          </Button>
        </div>

        {/* Info Banner */}
        <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-800">Secure Payments</h3>
              <p className="mt-1 text-sm text-blue-600">
                Your payment information is encrypted and securely stored. We never store your full card number.
              </p>
            </div>
          </div>
        </div>

        {/* Add Payment Method Form */}
        {showAddForm && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Add New Payment Method</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 text-center">
                <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 font-medium">Payment integration coming soon</p>
                <p className="text-sm text-gray-500 mt-1">
                  In the full version, you would connect to a payment provider like Stripe or Mada here.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    alert('Payment method integration would connect to a payment provider (Stripe, Mada, etc.)');
                    setShowAddForm(false);
                  }}
                >
                  Demo: Add Test Card
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Payment Methods List */}
        {isLoading ? (
          <PageSpinner />
        ) : !paymentMethods || paymentMethods.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No payment methods"
            description="Add a payment method to make booking faster and easier."
            action={{
              label: 'Add Payment Method',
              onClick: () => setShowAddForm(true),
            }}
          />
        ) : (
          <div className="grid gap-4">
            {paymentMethods.map((method) => (
              <Card key={method.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">
                      {cardIcons[method.type] || '💳'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">
                          {method.type === 'MADA' ? 'Mada' :
                            method.type === 'APPLE_PAY' ? 'Apple Pay' :
                              method.type === 'STC_PAY' ? 'STC Pay' : 'Card'}
                          {' '}•••• {method.lastFourDigits}
                        </p>
                        {method.isDefault && (
                          <Badge variant="success">Default</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {method.cardholderName} • Expires {method.expiryDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!method.isDefault && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetDefault(method.id)}
                        isLoading={setDefaultMutation.isPending}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Set Default
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(method.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      isLoading={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Supported Payment Methods */}
        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Supported Payment Methods</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'Visa', icon: '💳' },
              { name: 'Mastercard', icon: '💳' },
              { name: 'Mada', icon: '🏦' },
              { name: 'Apple Pay', icon: '🍎' },
            ].map((pm) => (
              <div
                key={pm.name}
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-200"
              >
                <span className="text-xl">{pm.icon}</span>
                <span className="text-sm text-gray-700">{pm.name}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}

