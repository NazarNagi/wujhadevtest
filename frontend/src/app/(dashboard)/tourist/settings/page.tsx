'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Phone, Globe, Bell, Lock, Save, Camera } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/auth';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { SUPPORTED_LANGUAGES } from '@/types';

const profileSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  phone: z.string().min(9, 'Valid phone number required'),
  nationality: z.string().optional(),
  preferredLanguage: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function TouristSettingsPage() {
  const { user, updateUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('profile');

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: '',
      nationality: '',
      preferredLanguage: 'en',
    },
  });

  const updateProfile = useMutation({
    mutationFn: (data: ProfileForm) => apiClient.put('/tourist/profile', data),
    onSuccess: (_, variables) => {
      updateUser({
        firstName: variables.firstName,
        lastName: variables.lastName,
      });
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });

  const onSubmit = async (data: ProfileForm) => {
    await updateProfile.mutateAsync(data);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="mt-1 text-gray-500">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <Card className="p-2">
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <tab.icon className="h-5 w-5" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </Card>
          </div>

          {/* Content */}
          <div className="flex-1 space-y-6">
            {activeTab === 'profile' && (
              <>
                {/* Avatar Section */}
                <Card className="p-6">
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <Avatar
                        firstName={user?.firstName}
                        lastName={user?.lastName}
                        size="xl"
                        className="w-24 h-24"
                      />
                      <button className="absolute bottom-0 right-0 p-2 rounded-full bg-primary-600 text-white hover:bg-primary-700">
                        <Camera className="h-4 w-4" />
                      </button>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {user?.firstName} {user?.lastName}
                      </h3>
                      <p className="text-gray-500">{user?.email}</p>
                      <p className="text-sm text-gray-400 mt-1">Tourist Account</p>
                    </div>
                  </div>
                </Card>

                {/* Profile Form */}
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="form-group">
                          <label className="form-label">First Name</label>
                          <Input
                            leftIcon={<User className="h-5 w-5" />}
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
                        <label className="form-label">Email</label>
                        <Input
                          leftIcon={<Mail className="h-5 w-5" />}
                          value={user?.email || ''}
                          disabled
                          className="bg-gray-50"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                          Contact support to change your email
                        </p>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Phone Number</label>
                        <Input
                          leftIcon={<Phone className="h-5 w-5" />}
                          placeholder="+966 5X XXX XXXX"
                          error={errors.phone?.message}
                          {...register('phone')}
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="form-group">
                          <label className="form-label">Nationality</label>
                          <Input
                            placeholder="e.g., Saudi Arabia"
                            {...register('nationality')}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Preferred Language</label>
                          <select
                            className="w-full rounded-lg border border-gray-200 px-4 py-2.5"
                            {...register('preferredLanguage')}
                          >
                            {SUPPORTED_LANGUAGES.map((lang) => (
                              <option key={lang} value={lang.toLowerCase()}>
                                {lang}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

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
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'notifications' && (
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {[
                      { id: 'email_bookings', label: 'Booking confirmations', desc: 'Receive email for booking updates' },
                      { id: 'email_marketing', label: 'Marketing emails', desc: 'Receive promotional offers and news' },
                      { id: 'email_reviews', label: 'Review reminders', desc: 'Reminders to review completed trips' },
                      { id: 'push_updates', label: 'Push notifications', desc: 'Get notified on your device' },
                    ].map((item) => (
                      <div key={item.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{item.label}</p>
                          <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'security' && (
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Change Password</p>
                          <p className="text-sm text-gray-500">Update your password regularly</p>
                        </div>
                        <Button variant="outline">Change</Button>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                          <p className="text-sm text-gray-500">Add extra security to your account</p>
                        </div>
                        <Button variant="outline">Enable</Button>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg border border-red-200 bg-red-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-red-800">Delete Account</p>
                          <p className="text-sm text-red-600">Permanently delete your account and data</p>
                        </div>
                        <Button variant="outline" className="text-red-600 border-red-300 hover:bg-red-100">
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

