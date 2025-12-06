'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  Star,
  Globe,
  Calendar,
  MessageCircle,
  Share2,
  ChevronRight,
  Clock,
  Users,
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  ExternalLink,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Rating } from '@/components/ui/Rating';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/Empty';
import { TripCard } from '@/components/trips/TripCard';
import { usePublicGuide } from '@/hooks/api/useGuide';
import { useGuideTrips } from '@/hooks/api/useTrips';
import { useGuideReviews } from '@/hooks/api/useReviews';
import { formatDate } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';

export default function GuideProfilePage() {
  const params = useParams();
  const router = useRouter();
  const guideId = params.id as string;

  const { data: guide, isLoading, isError } = usePublicGuide(guideId);
  const { data: trips } = useGuideTrips(guideId);
  const { data: reviewsData } = useGuideReviews(guideId, { limit: 5 });

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <PageSpinner />
      </div>
    );
  }

  if (isError || !guide) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16">
          <ErrorState
            title="Guide not found"
            message="This guide profile may have been removed or doesn't exist."
            retry={() => router.back()}
          />
        </div>
      </div>
    );
  }

  const socialIcons = {
    instagram: Instagram,
    twitter: Twitter,
    facebook: Facebook,
    linkedin: Linkedin,
    website: ExternalLink,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Cover Image */}
      <div className="relative h-64 md:h-80 bg-gradient-to-r from-primary-600 to-primary-800">
        {guide.coverImage && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${guide.coverImage})` }}
          />
        )}
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Profile Section */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="relative -mt-24 mb-8">
          <Card className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <Avatar
                  src={guide.profileImage}
                  firstName={guide.firstName}
                  lastName={guide.lastName}
                  size="xl"
                  className="w-32 h-32 border-4 border-white shadow-lg"
                />
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-display font-bold text-gray-900">
                    {guide.firstName} {guide.lastName}
                  </h1>
                  {guide.isVerified && (
                    <Badge variant="success">Verified Guide</Badge>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-gray-600">
                  <Rating value={guide.rating} reviewCount={guide.reviewCount} />
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {guide.completedTours} tours completed
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    Member since {formatDate(guide.createdAt, { year: 'numeric', month: 'short' })}
                  </span>
                </div>

                {/* Languages */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Globe className="h-5 w-5 text-gray-400" />
                  {guide.languages?.map((lang) => (
                    <Badge key={lang} variant="outline">{lang}</Badge>
                  ))}
                </div>

                {/* Social Links */}
                {guide.socialLinks && Object.keys(guide.socialLinks).length > 0 && (
                  <div className="mt-4 flex gap-3">
                    {Object.entries(guide.socialLinks).map(([platform, url]) => {
                      if (!url) return null;
                      const Icon = socialIcons[platform as keyof typeof socialIcons];
                      return (
                        <a
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors"
                        >
                          <Icon className="h-5 w-5" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3">
                <Button size="lg">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Contact Guide
                </Button>
                <Button variant="outline" size="lg">
                  <Share2 className="h-5 w-5 mr-2" />
                  Share Profile
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 pb-16">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
              <p className="text-gray-600 whitespace-pre-line">{guide.bio}</p>
            </Card>

            {/* Specialties */}
            {guide.specialties && guide.specialties.length > 0 && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Specialties</h2>
                <div className="flex flex-wrap gap-2">
                  {guide.specialties.map((specialty) => (
                    <Badge key={specialty} variant="default" className="text-sm py-1.5 px-3">
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}

            {/* Trips */}
            {trips && trips.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Trips by {guide.firstName}
                  </h2>
                  <Link
                    href={`/trips?guideId=${guideId}`}
                    className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                  >
                    View all
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  {trips.slice(0, 4).map((trip) => (
                    <TripCard key={trip.id} trip={trip} />
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Reviews</h2>
                <span className="text-sm text-gray-500">
                  {guide.reviewCount} reviews
                </span>
              </div>

              {reviewsData?.data && reviewsData.data.length > 0 ? (
                <div className="space-y-6">
                  {reviewsData.data.map((review) => (
                    <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                      <div className="flex items-start gap-4">
                        <Avatar firstName="User" size="md" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Rating value={review.rating} showValue={false} size="sm" />
                            <span className="text-sm text-gray-500">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                          <h4 className="mt-1 font-medium text-gray-900">{review.title}</h4>
                          <p className="mt-2 text-gray-600">{review.comment}</p>

                          {review.guideResponse && (
                            <div className="mt-4 pl-4 border-l-2 border-primary-200 bg-primary-50 rounded-r-lg p-4">
                              <p className="text-sm font-medium text-primary-700">
                                Response from {guide.firstName}
                              </p>
                              <p className="mt-1 text-sm text-gray-600">
                                {review.guideResponse.comment}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No reviews yet</p>
              )}
            </Card>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Quick Stats */}
              <Card className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Quick Facts</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Rating</span>
                    <Rating value={guide.rating} showValue size="sm" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Tours Completed</span>
                    <span className="font-medium">{guide.completedTours}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Reviews</span>
                    <span className="font-medium">{guide.reviewCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Hourly Rate</span>
                    <span className="font-medium text-primary-600">
                      SAR {guide.hourlyRate}/hr
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Languages</span>
                    <span className="font-medium">{guide.languages?.length || 0}</span>
                  </div>
                </div>
              </Card>

              {/* Book Custom Tour */}
              <Card className="p-6 bg-primary-50 border-primary-200">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Want a Custom Tour?
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Contact {guide.firstName} to arrange a personalized experience
                  tailored to your interests.
                </p>
                <Button
                  className="w-full"
                  onClick={() => {
                    const { isAuthenticated } = useAuthStore.getState();
                    if (!isAuthenticated) {
                      router.push(`/register?redirect=/guides/${guideId}`);
                    } else {
                      // TODO: Open custom tour request form
                      alert('Custom tour request feature coming soon!');
                    }
                  }}
                >
                  Request Custom Tour
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

