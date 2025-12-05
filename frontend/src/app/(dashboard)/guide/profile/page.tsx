'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User,
  Camera,
  Save,
  Globe,
  Star,
  Shield,
  Upload,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { useGuideProfile, useUpdateGuideProfile } from '@/hooks/api/useGuide';
import { SUPPORTED_LANGUAGES, GUIDE_SPECIALTIES, GUIDE_CONSTRAINTS } from '@/types';

const profileSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().min(9),
  bio: z.string().min(GUIDE_CONSTRAINTS.MIN_BIO_LENGTH).max(GUIDE_CONSTRAINTS.MAX_BIO_LENGTH),
  hourlyRate: z.number().min(GUIDE_CONSTRAINTS.MIN_HOURLY_RATE).max(GUIDE_CONSTRAINTS.MAX_HOURLY_RATE),
  languages: z.array(z.string()).min(1),
  specialties: z.array(z.string()),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function GuideProfilePage() {
  const { data: profile, isLoading } = useGuideProfile();
  const updateProfile = useUpdateGuideProfile();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    watch,
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: profile ? {
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone,
      bio: profile.bio,
      hourlyRate: profile.hourlyRate,
      languages: profile.languages || [],
      specialties: profile.specialties || [],
    } : undefined,
  });

  const languages = watch('languages') || [];
  const specialties = watch('specialties') || [];

  const toggleLanguage = (lang: string) => {
    if (languages.includes(lang)) {
      setValue('languages', languages.filter((l) => l !== lang), { shouldDirty: true });
    } else if (languages.length < GUIDE_CONSTRAINTS.MAX_LANGUAGES) {
      setValue('languages', [...languages, lang], { shouldDirty: true });
    }
  };

  const toggleSpecialty = (spec: string) => {
    if (specialties.includes(spec)) {
      setValue('specialties', specialties.filter((s) => s !== spec), { shouldDirty: true });
    } else if (specialties.length < GUIDE_CONSTRAINTS.MAX_SPECIALTIES) {
      setValue('specialties', [...specialties, spec], { shouldDirty: true });
    }
  };

  const onSubmit = async (data: ProfileForm) => {
    await updateProfile.mutateAsync(data);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  const verificationStatus = profile?.verificationStatus || 'pending';

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Guide Profile</h1>
          <p className="mt-1 text-gray-500">
            Update your public profile and verification status
          </p>
        </div>

        {/* Verification Status */}
        <Card className={`p-6 ${
          verificationStatus === 'verified' 
            ? 'bg-green-50 border-green-200' 
            : 'bg-yellow-50 border-yellow-200'
        }`}>
          <div className="flex items-start gap-4">
            {verificationStatus === 'verified' ? (
              <CheckCircle className="h-6 w-6 text-green-600" />
            ) : (
              <AlertCircle className="h-6 w-6 text-yellow-600" />
            )}
            <div className="flex-1">
              <h3 className={`font-medium ${
                verificationStatus === 'verified' ? 'text-green-800' : 'text-yellow-800'
              }`}>
                {verificationStatus === 'verified' 
                  ? 'Verified Guide'
                  : verificationStatus === 'submitted'
                  ? 'Verification Under Review'
                  : 'Verification Required'}
              </h3>
              <p className={`mt-1 text-sm ${
                verificationStatus === 'verified' ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {verificationStatus === 'verified' 
                  ? 'Your account is verified. You can accept bookings.'
                  : verificationStatus === 'submitted'
                  ? 'Your documents are being reviewed. This usually takes 2-3 business days.'
                  : 'Submit your documents to become a verified guide and start accepting bookings.'}
              </p>
              {verificationStatus === 'pending' && (
                <Button size="sm" className="mt-4">
                  <Upload className="h-4 w-4 mr-2" />
                  Submit Documents
                </Button>
              )}
            </div>
          </div>
        </Card>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Profile Photo */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Photo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <div className="relative">
                  <Avatar
                    src={profile?.profileImage}
                    firstName={profile?.firstName}
                    lastName={profile?.lastName}
                    size="xl"
                    className="w-32 h-32"
                  />
                  <button 
                    type="button"
                    className="absolute bottom-0 right-0 p-3 rounded-full bg-primary-600 text-white hover:bg-primary-700"
                  >
                    <Camera className="h-5 w-5" />
                  </button>
                </div>
                <div>
                  <p className="text-gray-600">
                    Upload a professional photo that shows your face clearly.
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    JPG or PNG, max 5MB
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <Input
                    error={errors.firstName?.message}
                    {...register('firstName')}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <Input
                    error={errors.lastName?.message}
                    {...register('lastName')}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <Input
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Hourly Rate (SAR)</label>
                <Input
                  type="number"
                  error={errors.hourlyRate?.message}
                  {...register('hourlyRate', { valueAsNumber: true })}
                />
                <p className="mt-1 text-xs text-gray-500">
                  Between {GUIDE_CONSTRAINTS.MIN_HOURLY_RATE} and {GUIDE_CONSTRAINTS.MAX_HOURLY_RATE} SAR
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 min-h-[150px]"
                  placeholder="Tell travelers about yourself, your experience, and what makes your tours special..."
                  {...register('bio')}
                />
                {errors.bio && (
                  <p className="mt-1 text-sm text-red-500">{errors.bio.message}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  {GUIDE_CONSTRAINTS.MIN_BIO_LENGTH}-{GUIDE_CONSTRAINTS.MAX_BIO_LENGTH} characters
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Languages */}
          <Card>
            <CardHeader>
              <CardTitle>Languages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      languages.includes(lang)
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              {errors.languages && (
                <p className="mt-2 text-sm text-red-500">{errors.languages.message}</p>
              )}
            </CardContent>
          </Card>

          {/* Specialties */}
          <Card>
            <CardHeader>
              <CardTitle>Specialties</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {GUIDE_SPECIALTIES.map((spec) => (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => toggleSpecialty(spec)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      specialties.includes(spec)
                        ? 'bg-secondary-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {spec}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button
              type="submit"
              isLoading={updateProfile.isPending}
              disabled={!isDirty}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

