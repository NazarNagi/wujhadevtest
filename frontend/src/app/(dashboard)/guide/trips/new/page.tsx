'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  Plus,
  X,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Image as ImageIcon,
  Save,
  Eye,
  AlertCircle,
  ShieldAlert,
  Calendar,
} from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { useCreateTrip } from '@/hooks/api/useTrips';
import { useGuideProfile } from '@/hooks/api/useGuide';
import { KSA_DESTINATIONS, TRIP_CATEGORIES, SUPPORTED_LANGUAGES } from '@/types';

const tripSchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters'),
  description: z.string().min(100, 'Description must be at least 100 characters'),
  destination: z.string().min(1, 'Please select a destination'),
  durationHours: z.number().min(1, 'Duration must be at least 1 hour'),
  maxParticipants: z.number().min(1).max(20, 'Max 20 participants'),
  price: z.number().min(50, 'Minimum price is 50 SAR'),
  includedServices: z.array(z.string()).min(1, 'Add at least one included service'),
  excludedServices: z.array(z.string()),
  startDates: z.array(z.string()).min(1, 'Add at least one available date'),
  meetingPoint: z.object({
    name: z.string().min(1, 'Meeting point name is required'),
    address: z.string().min(1, 'Address is required'),
    instructions: z.string().optional(),
  }),
  categories: z.array(z.string()).min(1, 'Select at least one category'),
  languages: z.array(z.string()).min(1, 'Select at least one language'),
});

type TripForm = z.infer<typeof tripSchema>;

export default function CreateTripPage() {
  const router = useRouter();
  const createTrip = useCreateTrip();
  const { data: profile, isLoading: profileLoading } = useGuideProfile();
  const [includedInput, setIncludedInput] = useState('');
  const [excludedInput, setExcludedInput] = useState('');
  const [dateInput, setDateInput] = useState('');

  const needsVerification = profile && profile.verificationStatus !== 'verified';

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<TripForm>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      includedServices: [],
      excludedServices: [],
      startDates: [],
      categories: [],
      languages: [],
      durationHours: 4,
      maxParticipants: 10,
      price: 200,
    },
  });

  const includedServices = watch('includedServices');
  const excludedServices = watch('excludedServices');
  const startDates = watch('startDates');
  const categories = watch('categories');
  const languages = watch('languages');

  const addDate = () => {
    if (dateInput && !startDates.includes(dateInput)) {
      setValue('startDates', [...startDates, dateInput].sort());
      setDateInput('');
    }
  };

  const removeDate = (date: string) => {
    setValue('startDates', startDates.filter((d) => d !== date));
  };

  const addIncluded = () => {
    if (includedInput.trim()) {
      setValue('includedServices', [...includedServices, includedInput.trim()]);
      setIncludedInput('');
    }
  };

  const addExcluded = () => {
    if (excludedInput.trim()) {
      setValue('excludedServices', [...excludedServices, excludedInput.trim()]);
      setExcludedInput('');
    }
  };

  const removeIncluded = (index: number) => {
    setValue('includedServices', includedServices.filter((_, i) => i !== index));
  };

  const removeExcluded = (index: number) => {
    setValue('excludedServices', excludedServices.filter((_, i) => i !== index));
  };

  const toggleCategory = (category: string) => {
    if (categories.includes(category)) {
      setValue('categories', categories.filter((c) => c !== category));
    } else {
      setValue('categories', [...categories, category]);
    }
  };

  const toggleLanguage = (language: string) => {
    if (languages.includes(language)) {
      setValue('languages', languages.filter((l) => l !== language));
    } else {
      setValue('languages', [...languages, language]);
    }
  };

  const onSubmit = async (data: TripForm) => {
    try {
      await createTrip.mutateAsync(data);
      router.push('/guide/trips');
    } catch (error: any) {
      console.error('Failed to create trip:', error);
      const message = error?.response?.data?.error?.message || error?.message || 'Failed to create trip. Please try again.';
      alert(message);
    }
  };

  const onError = (formErrors: any) => {
    console.error('Form validation errors:', formErrors);
    const errorMessages = Object.entries(formErrors)
      .map(([field, error]: [string, any]) => `${field}: ${error?.message || 'Invalid'}`)
      .join('\n');
    alert('Please fix the following errors:\n\n' + errorMessages);
  };

  // Show loading state
  if (profileLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  // Show verification required message for unverified guides
  if (needsVerification) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="max-w-md text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-6">
              <ShieldAlert className="h-8 w-8 text-yellow-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-3">
              Verification Required
            </h1>
            <p className="text-gray-600 mb-6">
              You need to be verified by an admin before you can create trips.
              {profile?.verificationStatus === 'pending' && (
                <span> Please complete your profile and submit your verification documents.</span>
              )}
              {profile?.verificationStatus === 'submitted' && (
                <span> Your verification is under review. We'll notify you once it's approved.</span>
              )}
            </p>
            <div className="flex gap-3 justify-center">
              <Link href="/guide/dashboard">
                <Button variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              {profile?.verificationStatus === 'pending' && (
                <Link href="/guide/profile">
                  <Button>
                    Complete Profile
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/guide/trips"
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create New Trip</h1>
              <p className="text-gray-500">Fill in the details for your new experience</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" leftIcon={<Eye className="h-4 w-4" />}>
              Preview
            </Button>
            <Button
              onClick={handleSubmit(onSubmit, onError)}
              isLoading={createTrip.isPending}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save as Draft
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="form-group">
                <label className="form-label">Trip Title *</label>
                <Input
                  placeholder="e.g., Historical AlUla Desert Safari"
                  error={errors.title?.message}
                  {...register('title')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 min-h-[150px] focus:ring-2 focus:ring-primary-500"
                  placeholder="Describe your trip in detail..."
                  {...register('description')}
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="form-group">
                  <label className="form-label">Destination *</label>
                  <select
                    className="w-full rounded-lg border border-gray-200 px-4 py-3"
                    {...register('destination')}
                  >
                    <option value="">Select destination</option>
                    {KSA_DESTINATIONS.map((dest) => (
                      <option key={dest} value={dest}>{dest}</option>
                    ))}
                  </select>
                  {errors.destination && (
                    <p className="mt-1 text-sm text-red-500">{errors.destination.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Duration (hours) *</label>
                  <Input
                    type="number"
                    leftIcon={<Clock className="h-5 w-5" />}
                    {...register('durationHours', { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="form-group">
                  <label className="form-label">Max Participants *</label>
                  <Input
                    type="number"
                    leftIcon={<Users className="h-5 w-5" />}
                    {...register('maxParticipants', { valueAsNumber: true })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Price per Person (SAR) *</label>
                  <Input
                    type="number"
                    leftIcon={<DollarSign className="h-5 w-5" />}
                    {...register('price', { valueAsNumber: true })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Available Dates */}
          <Card>
            <CardHeader>
              <CardTitle>Available Dates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-500">
                Add the dates when this trip is available for booking. Tourists will see these dates when booking.
              </p>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={dateInput}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDateInput(e.target.value)}
                  leftIcon={<Calendar className="h-5 w-5" />}
                  className="flex-1"
                />
                <Button type="button" onClick={addDate} leftIcon={<Plus className="h-4 w-4" />}>
                  Add Date
                </Button>
              </div>
              {startDates.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {startDates.map((date) => (
                    <Badge
                      key={date}
                      variant="secondary"
                      className="flex items-center gap-1 px-3 py-1"
                    >
                      {new Date(date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                      <button
                        type="button"
                        onClick={() => removeDate(date)}
                        className="ml-1 hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic">No dates added yet</p>
              )}
              {errors.startDates && (
                <p className="text-sm text-red-500">{errors.startDates.message}</p>
              )}
            </CardContent>
          </Card>

          {/* Categories & Languages */}
          <Card>
            <CardHeader>
              <CardTitle>Categories & Languages</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="form-group">
                <label className="form-label">Categories *</label>
                <div className="flex flex-wrap gap-2">
                  {TRIP_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => toggleCategory(category)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${categories.includes(category)
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
                {errors.categories && (
                  <p className="mt-1 text-sm text-red-500">{errors.categories.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Languages You Speak *</label>
                <div className="flex flex-wrap gap-2">
                  {SUPPORTED_LANGUAGES.map((language) => (
                    <button
                      key={language}
                      type="button"
                      onClick={() => toggleLanguage(language)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${languages.includes(language)
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      {language}
                    </button>
                  ))}
                </div>
                {errors.languages && (
                  <p className="mt-1 text-sm text-red-500">{errors.languages.message}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* What's Included */}
          <Card>
            <CardHeader>
              <CardTitle>What's Included / Excluded</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="form-group">
                <label className="form-label">Included Services *</label>
                <div className="flex gap-2">
                  <Input
                    value={includedInput}
                    onChange={(e) => setIncludedInput(e.target.value)}
                    placeholder="e.g., Transportation, Lunch, Guide"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIncluded())}
                  />
                  <Button type="button" onClick={addIncluded}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {includedServices.map((service, index) => (
                    <Badge key={index} variant="success" className="py-1.5 px-3">
                      {service}
                      <button
                        type="button"
                        onClick={() => removeIncluded(index)}
                        className="ml-2"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Not Included</label>
                <div className="flex gap-2">
                  <Input
                    value={excludedInput}
                    onChange={(e) => setExcludedInput(e.target.value)}
                    placeholder="e.g., Personal expenses, Tips"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addExcluded())}
                  />
                  <Button type="button" variant="outline" onClick={addExcluded}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {excludedServices.map((service, index) => (
                    <Badge key={index} variant="danger" className="py-1.5 px-3">
                      {service}
                      <button
                        type="button"
                        onClick={() => removeExcluded(index)}
                        className="ml-2"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Meeting Point */}
          <Card>
            <CardHeader>
              <CardTitle>Meeting Point</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="form-group">
                <label className="form-label">Location Name *</label>
                <Input
                  leftIcon={<MapPin className="h-5 w-5" />}
                  placeholder="e.g., Riyadh Boulevard"
                  {...register('meetingPoint.name')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Address *</label>
                <Input
                  placeholder="Full address"
                  {...register('meetingPoint.address')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Instructions (Optional)</label>
                <textarea
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 min-h-[80px]"
                  placeholder="e.g., Meet at the main entrance near the fountain"
                  {...register('meetingPoint.instructions')}
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-4">
            <Link href="/guide/trips">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button
              type="submit"
              isLoading={createTrip.isPending}
            >
              Create Trip
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

