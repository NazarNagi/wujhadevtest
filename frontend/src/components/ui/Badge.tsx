import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary-100 text-primary-700',
        secondary: 'bg-gray-100 text-gray-700',
        success: 'bg-green-100 text-green-700',
        warning: 'bg-yellow-100 text-yellow-800',
        danger: 'bg-red-100 text-red-700',
        info: 'bg-blue-100 text-blue-700',
        outline: 'border border-gray-200 text-gray-700',
        sand: 'bg-sand-100 text-sand-800',
        desert: 'bg-desert-100 text-desert-800',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
  VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

// Status badge helper
interface StatusBadgeProps {
  status: string;
  className?: string;
}

function StatusBadge({ status, className }: StatusBadgeProps) {
  const getVariant = (s: string): BadgeProps['variant'] => {
    const variants: Record<string, BadgeProps['variant']> = {
      // Booking status
      PENDING: 'warning',
      CONFIRMED: 'info',
      COMPLETED: 'success',
      CANCELLED: 'danger',
      // Payment status
      PAID: 'success',
      FAILED: 'danger',
      REFUNDED: 'secondary',
      // Guide verification
      verified: 'success',
      pending: 'warning',
      pending_verification: 'warning',
      submitted: 'info',
      rejected: 'danger',
      // Trip status
      DRAFT: 'secondary',
      PUBLISHED: 'success',
      // Withdrawal status
      approved: 'info',
      processing: 'info',
      completed: 'success',
      failed: 'danger',
      cancelled: 'secondary',
      // Account status
      active: 'success',
      suspended: 'danger',
    };
    return variants[s] || 'default';
  };

  const formatStatus = (s: string | null | undefined) => {
    if (!s) return 'Unknown';
    return s
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <Badge variant={getVariant(status || '')} className={className}>
      {formatStatus(status)}
    </Badge>
  );
}

export { Badge, badgeVariants, StatusBadge };

