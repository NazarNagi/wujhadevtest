'use client';

import { useState } from 'react';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { KSA_DESTINATIONS, TRIP_CATEGORIES, SUPPORTED_LANGUAGES } from '@/types';
import type { TripSearchFilters } from '@/types';

interface TripSearchFiltersProps {
  filters: TripSearchFilters;
  onFiltersChange: (filters: TripSearchFilters) => void;
  className?: string;
}

export function TripSearchFilters({
  filters,
  onFiltersChange,
  className,
}: TripSearchFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);

  const updateFilter = (key: keyof TripSearchFilters, value: unknown) => {
    onFiltersChange({ ...filters, [key]: value, page: 1 });
  };

  const clearFilters = () => {
    onFiltersChange({ page: 1, limit: filters.limit });
  };

  const hasActiveFilters =
    filters.destination ||
    filters.priceMin ||
    filters.priceMax ||
    filters.duration ||
    filters.rating ||
    filters.language;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search Bar */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search trips by name, destination..."
            value={filters.query || ''}
            onChange={(e) => updateFilter('query', e.target.value)}
            leftIcon={<Search className="h-5 w-5" />}
          />
        </div>
        <Button
          variant={showFilters ? 'default' : 'outline'}
          onClick={() => setShowFilters(!showFilters)}
          leftIcon={<Filter className="h-4 w-4" />}
        >
          Filters
          {hasActiveFilters && (
            <span className="ml-2 h-5 w-5 rounded-full bg-white/20 text-xs flex items-center justify-center">
              !
            </span>
          )}
        </Button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="rounded-xl bg-white border border-gray-200 p-6 shadow-sm animate-slide-down">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Filter Trips</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                <X className="h-4 w-4" />
                Clear all
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Destination */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination
              </label>
              <select
                value={filters.destination || ''}
                onChange={(e) => updateFilter('destination', e.target.value || undefined)}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">All destinations</option>
                {KSA_DESTINATIONS.map((dest) => (
                  <option key={dest} value={dest}>
                    {dest}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Range (SAR)
              </label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filters.priceMin || ''}
                  onChange={(e) =>
                    updateFilter('priceMin', e.target.value ? Number(e.target.value) : undefined)
                  }
                  className="w-1/2"
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={filters.priceMax || ''}
                  onChange={(e) =>
                    updateFilter('priceMax', e.target.value ? Number(e.target.value) : undefined)
                  }
                  className="w-1/2"
                />
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration
              </label>
              <select
                value={filters.duration || ''}
                onChange={(e) => updateFilter('duration', e.target.value || undefined)}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Any duration</option>
                <option value="half-day">Half Day (&lt;4 hours)</option>
                <option value="full-day">Full Day (4-8 hours)</option>
                <option value="multi-day">Multi-Day</option>
              </select>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Language
              </label>
              <select
                value={filters.language || ''}
                onChange={(e) => updateFilter('language', e.target.value || undefined)}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Any language</option>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Rating Filter */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Rating
            </label>
            <div className="flex gap-2">
              {[null, 4, 4.5].map((rating) => (
                <button
                  key={rating?.toString() || 'any'}
                  onClick={() => updateFilter('rating', rating ?? undefined)}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                    filters.rating === rating
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  {rating ? `${rating}+ ★` : 'Any'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters && !showFilters && (
        <div className="flex flex-wrap gap-2">
          {filters.destination && (
            <FilterChip
              label={filters.destination}
              onRemove={() => updateFilter('destination', undefined)}
            />
          )}
          {(filters.priceMin || filters.priceMax) && (
            <FilterChip
              label={`${filters.priceMin || 0} - ${filters.priceMax || '∞'} SAR`}
              onRemove={() => {
                onFiltersChange({
                  ...filters,
                  priceMin: undefined,
                  priceMax: undefined,
                });
              }}
            />
          )}
          {filters.duration && (
            <FilterChip
              label={filters.duration.replace('-', ' ')}
              onRemove={() => updateFilter('duration', undefined)}
            />
          )}
          {filters.language && (
            <FilterChip
              label={filters.language}
              onRemove={() => updateFilter('language', undefined)}
            />
          )}
          {filters.rating && (
            <FilterChip
              label={`${filters.rating}+ stars`}
              onRemove={() => updateFilter('rating', undefined)}
            />
          )}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-sm">
      {label}
      <button onClick={onRemove} className="hover:text-primary-900">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

