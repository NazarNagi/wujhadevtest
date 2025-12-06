'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, Eye, EyeOff, User, Phone, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useTouristRegister, useGuideRegister } from '@/hooks/api/useAuth';

const baseSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  phone: z.string().min(9, 'Please enter a valid phone number'),
});

const touristSchema = baseSchema.refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

const guideSchema = baseSchema.extend({
  bio: z.string().min(50, 'Bio must be at least 50 characters').optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type TouristForm = z.infer<typeof baseSchema>;
type GuideForm = z.infer<typeof baseSchema> & { bio?: string };

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [registerType, setRegisterType] = useState<'tourist' | 'guide'>('tourist');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const touristRegister = useTouristRegister();
  const guideRegister = useGuideRegister();

  const schema = registerType === 'tourist' ? touristSchema : guideSchema;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    watch,
  } = useForm<GuideForm>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: GuideForm) => {
    if (!agreedToTerms) {
      setError('root', { message: 'Please agree to the terms and conditions' });
      return;
    }

    const { confirmPassword, ...submitData } = data;

    try {
      if (registerType === 'tourist') {
        await touristRegister.mutateAsync(submitData);
        router.push('/tourist/dashboard');
      } else {
        await guideRegister.mutateAsync(submitData);
        router.push('/guide/dashboard');
      }
    } catch (error: any) {
      setError('root', {
        message: error.response?.data?.error?.message || 'Registration failed',
      });
    }
  };

  const isLoading = touristRegister.isPending || guideRegister.isPending;

  const benefits = {
    tourist: [
      'Book verified local guides',
      'Access exclusive experiences',
      'Secure payments',
      '24/7 customer support',
    ],
    guide: [
      'Reach thousands of travelers',
      'Set your own prices',
      'Flexible schedule',
      'Quick payouts',
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      {/* Background */}
      <div className="absolute inset-0 opacity-30">
        <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" className="text-primary-200" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="relative min-h-screen flex">
        {/* Left Panel - Benefits */}
        <div className="hidden lg:flex lg:w-1/2 bg-primary-900 text-white p-12 flex-col justify-center">
          <div className="max-w-md mx-auto">
            <Link href="/" className="inline-flex items-center gap-2 mb-12">
              <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center">
                <span className="text-secondary-400 font-bold text-xl">و</span>
              </div>
              <span className="text-2xl font-display font-bold">Wujha</span>
            </Link>

            <h2 className="text-3xl font-display font-bold">
              {registerType === 'tourist'
                ? 'Start Your Journey'
                : 'Become a Guide'}
            </h2>
            <p className="mt-4 text-lg text-primary-200">
              {registerType === 'tourist'
                ? 'Join thousands of travelers discovering Saudi Arabia with local experts.'
                : 'Share your passion for Saudi Arabia and earn money doing what you love.'}
            </p>

            <ul className="mt-8 space-y-4">
              {benefits[registerType].map((benefit) => (
                <li key={benefit} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-secondary-500 flex items-center justify-center flex-shrink-0">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-primary-100">{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="mt-12 p-6 rounded-xl bg-white/5 border border-white/10">
              <p className="text-primary-100 italic">
                "Wujha helped me share my love for AlUla with travelers from around the world.
                Best decision I ever made!"
              </p>
              <p className="mt-4 text-sm text-primary-300">— Ahmed, Guide since 2023</p>
            </div>
          </div>
        </div>

        {/* Right Panel - Form */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-8">
              <Link href="/" className="inline-flex items-center gap-2">
                <div className="h-10 w-10 rounded-xl bg-primary-600 flex items-center justify-center">
                  <span className="text-white font-bold text-xl">و</span>
                </div>
                <span className="text-2xl font-display font-bold text-gray-900">Wujha</span>
              </Link>
            </div>

            <Card className="p-8 shadow-xl">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
                <p className="mt-2 text-gray-600">Join Wujha today</p>
              </div>

              {/* Register Type Toggle */}
              <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
                <button
                  type="button"
                  onClick={() => setRegisterType('tourist')}
                  className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${registerType === 'tourist'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  As Tourist
                </button>
                <button
                  type="button"
                  onClick={() => setRegisterType('guide')}
                  className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${registerType === 'guide'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  As Guide
                </button>
              </div>

              {/* Error Message */}
              {errors.root && (
                <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200">
                  <p className="text-sm text-red-600">{errors.root.message}</p>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label htmlFor="firstName" className="form-label">
                      First name
                    </label>
                    <Input
                      id="firstName"
                      placeholder="John"
                      error={errors.firstName?.message}
                      {...register('firstName')}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="lastName" className="form-label">
                      Last name
                    </label>
                    <Input
                      id="lastName"
                      placeholder="Doe"
                      error={errors.lastName?.message}
                      {...register('lastName')}
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    Email address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    leftIcon={<Mail className="h-5 w-5" />}
                    error={errors.email?.message}
                    {...register('email')}
                  />
                </div>

                {/* Phone */}
                <div className="form-group">
                  <label htmlFor="phone" className="form-label">
                    Phone number
                  </label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+966 5X XXX XXXX"
                    leftIcon={<Phone className="h-5 w-5" />}
                    error={errors.phone?.message}
                    {...register('phone')}
                  />
                </div>

                {/* Password */}
                <div className="form-group">
                  <label htmlFor="password" className="form-label">
                    Password
                  </label>
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    leftIcon={<Lock className="h-5 w-5" />}
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="focus:outline-none"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    }
                    error={errors.password?.message}
                    {...register('password')}
                  />
                </div>

                {/* Confirm Password */}
                <div className="form-group">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm password
                  </label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    leftIcon={<Lock className="h-5 w-5" />}
                    error={errors.confirmPassword?.message}
                    {...register('confirmPassword')}
                  />
                </div>

                {/* Terms Checkbox */}
                <div className="flex items-start gap-3">
                  <input
                    id="terms"
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-600">
                    I agree to the{' '}
                    <Link href="/terms" className="text-primary-600 hover:underline">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="text-primary-600 hover:underline">
                      Privacy Policy
                    </Link>
                  </label>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  isLoading={isLoading}
                  disabled={!agreedToTerms}
                  rightIcon={<ArrowRight className="h-5 w-5" />}
                >
                  Create account
                </Button>
              </form>

              {/* Sign In Link */}
              <p className="mt-6 text-center text-sm text-gray-600">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-medium text-primary-600 hover:text-primary-700"
                >
                  Sign in
                </Link>
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

