'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  X,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Save,
  Eye,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/Empty';
import { useTrip, useUpdateTrip, useDeleteTrip, usePublishTrip } from '@/hooks/api/useTrips';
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
  meetingPoint: z.object({
    name: z.string().min(1, 'Meeting point name is required'),
    address: z.string().min(1, 'Address is required'),
    instructions: z.string().optional(),
  }),
  categories: z.array(z.string()).min(1, 'Select at least one category'),
  languages: z.array(z.string()).min(1, 'Select at least one language'),
});

type TripForm = z.infer<typeof tripSchema>;

export default function EditTripPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.id as string;
  
  const { data: trip, isLoading, isError } = useTrip(tripId);
  const updateTrip = useUpdateTrip();
  const deleteTrip = useDeleteTrip();
  const publishTrip = usePublishTrip();
  
  const [includedInput, setIncludedInput] = useState('');
  const [excludedInput, setExcludedInput] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    watch,
    reset,
  } = useForm<TripForm>({
    resolver: zodResolver(tripSchema),
  });

  // Populate form when trip data loads
  useEffect(() => {
    if (trip) {
      reset({
        title: trip.title,
        description: trip.description,
        destination: trip.destination,
        durationHours: trip.durationHours,
        maxParticipants: trip.maxParticipants,
        price: trip.price,
        includedServices: trip.includedServices || [],
        excludedServices: trip.excludedServices || [],
        meetingPoint: trip.meetingPoint || { name: '', address: '', instructions: '' },
        categories: trip.categories || [],
        languages: trip.languages || [],
      });
    }
  }, [trip, reset]);

  const includedServices = watch('includedServices') || [];
  const excludedServices = watch('excludedServices') || [];
  const categories = watch('categories') || [];
  const languages = watch('languages') || [];

  const addIncluded = () => {
    if (includedInput.trim()) {
      setValue('includedServices', [...includedServices, includedInput.trim()], { shouldDirty: true });
      setIncludedInput('');
    }
  };

  const addExcluded = () => {
    if (excludedInput.trim()) {
      setValue('excludedServices', [...excludedServices, excludedInput.trim()], { shouldDirty: true });
      setExcludedInput('');
    }
  };

  const removeIncluded = (index: number) => {
    setValue('includedServices', includedServices.filter((_, i) => i !== index), { shouldDirty: true });
  };

  const removeExcluded = (index: number) => {
    setValue('excludedServices', excludedServices.filter((_, i) => i !== index), { shouldDirty: true });
  };

  const toggleCategory = (category: string) => {
    if (categories.includes(category)) {
      setValue('categories', categories.filter((c) => c !== category), { shouldDirty: true });
    } else {
      setValue('categories', [...categories, category], { shouldDirty: true });
    }
  };

  const toggleLanguage = (language: string) => {
    if (languages.includes(language)) {
      setValue('languages', languages.filter((l) => l !== language), { shouldDirty: true });
    } else {
      setValue('languages', [...languages, language], { shouldDirty: true });
    }
  };

  const onSubmit = async (data: TripForm) => {
    await updateTrip.mutateAsync({ id: tripId, ...data });
    router.push('/guide/trips');
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this trip? This action cannot be undone.')) {
      await deleteTrip.mutateAsync(tripId);
      router.push('/guide/trips');
    }
  };

  const handlePublish = async () => {
    if (confirm('Publish this trip? It will be visible to travelers.')) {
      await publishTrip.mutateAsync(tripId);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  if (isError || !trip) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Trip not found"
          message="This trip may have been removed or doesn't exist."
          retry={() => router.back()}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/guide/trips" className="p-2 rounded-lg hover:bg-gray-100">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Edit Trip</h1>
              <p className="text-gray-500">{trip.title}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href={`/trips/${tripId}`}>
              <Button variant="outline" leftIcon={<Eye className="h-4 w-4" />}>
                Preview
              </Button>
            </Link>
            {trip.status === 'DRAFT' && (
              <Button
                variant="outline"
                onClick={handlePublish}
                isLoading={publishTrip.isPending}
              >
                Publish
              </Button>
            )}
            <Button
              variant="outline"
              onClick={handleDelete}
              isLoading={deleteTrip.isPending}
              className="text-red-600 hover:bg-red-50"
              leftIcon={<Trash2 className="h-4 w-4" />}
            >
              Delete
            </Button>
            <Button
              onClick={handleSubmit(onSubmit)}
              isLoading={updateTrip.isPending}
              disabled={!isDirty}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Changes
            </Button>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Status:</span>
          <Badge variant={trip.status === 'PUBLISHED' ? 'success' : 'warning'}>
            {trip.status}
          </Badge>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                        categories.includes(category)
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Languages *</label>
                <div className="flex flex-wrap gap-2">
                  {SUPPORTED_LANGUAGES.map((language) => (
                    <button
                      key={language}
                      type="button"
                      onClick={() => toggleLanguage(language)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                        languages.includes(language)
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {language}
                    </button>
                  ))}
                </div>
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
                    placeholder="e.g., Transportation, Lunch"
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
                      <button type="button" onClick={() => removeIncluded(index)} className="ml-2">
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
                    placeholder="e.g., Personal expenses"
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
                      <button type="button" onClick={() => removeExcluded(index)} className="ml-2">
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
                <Input placeholder="Full address" {...register('meetingPoint.address')} />
              </div>

              <div className="form-group">
                <label className="form-label">Instructions (Optional)</label>
                <textarea
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 min-h-[80px]"
                  placeholder="e.g., Meet at the main entrance"
                  {...register('meetingPoint.instructions')}
                />
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </DashboardLayout>
  );
}

