import * as React from 'react';
import { Star, StarHalf } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  reviewCount?: number;
  className?: string;
}

const sizeClasses = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export function Rating({
  value,
  max = 5,
  size = 'md',
  showValue = true,
  reviewCount,
  className,
}: RatingProps) {
  // Handle undefined, null, or NaN values
  const safeValue = typeof value === 'number' && !isNaN(value) ? Math.max(0, Math.min(value, max)) : 0;

  const fullStars = Math.floor(safeValue);
  const hasHalfStar = safeValue % 1 >= 0.5;
  const emptyStars = Math.max(0, max - fullStars - (hasHalfStar ? 1 : 0));

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="flex">
        {fullStars > 0 && [...Array(fullStars)].map((_, i) => (
          <Star
            key={`full-${i}`}
            className={cn(sizeClasses[size], 'fill-secondary-500 text-secondary-500')}
          />
        ))}
        {hasHalfStar && (
          <div className="relative">
            <Star className={cn(sizeClasses[size], 'text-gray-200')} />
            <StarHalf
              className={cn(
                sizeClasses[size],
                'absolute top-0 left-0 fill-secondary-500 text-secondary-500'
              )}
            />
          </div>
        )}
        {emptyStars > 0 && [...Array(emptyStars)].map((_, i) => (
          <Star
            key={`empty-${i}`}
            className={cn(sizeClasses[size], 'text-gray-200')}
          />
        ))}
      </div>
      {showValue && (
        <span className="text-sm font-medium text-gray-700">
          {safeValue.toFixed(1)}
        </span>
      )}
      {reviewCount !== undefined && (
        <span className="text-sm text-gray-500">
          ({reviewCount} review{reviewCount !== 1 ? 's' : ''})
        </span>
      )}
    </div>
  );
}

// Interactive rating input
interface RatingInputProps {
  value: number;
  onChange: (value: number) => void;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
}

export function RatingInput({
  value,
  onChange,
  size = 'lg',
  disabled = false,
  className,
}: RatingInputProps) {
  const [hoverValue, setHoverValue] = React.useState<number | null>(null);

  return (
    <div className={cn('flex gap-1', className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={disabled}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHoverValue(star)}
          onMouseLeave={() => setHoverValue(null)}
          className={cn(
            'transition-transform hover:scale-110 focus:outline-none',
            disabled && 'cursor-not-allowed opacity-50'
          )}
        >
          <Star
            className={cn(
              sizeClasses[size],
              (hoverValue || value) >= star
                ? 'fill-secondary-500 text-secondary-500'
                : 'text-gray-300 hover:text-secondary-300'
            )}
          />
        </button>
      ))}
    </div>
  );
}

