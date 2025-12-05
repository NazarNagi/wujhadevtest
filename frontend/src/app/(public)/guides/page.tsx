'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Star, MapPin, Globe, ChevronRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { PageSpinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/Empty';
import { useFeaturedGuides } from '@/hooks/api/useGuide';
import { SUPPORTED_LANGUAGES, KSA_DESTINATIONS } from '@/types';

export default function GuidesPage() {
  const { data: guides, isLoading } = useFeaturedGuides();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  // Filter guides based on search and filters
  const filteredGuides = guides?.filter((guide) => {
    const matchesSearch =
      !searchQuery ||
      `${guide.firstName} ${guide.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.specialties?.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesLanguage = !selectedLanguage || guide.languages?.includes(selectedLanguage);
    
    return matchesSearch && matchesLanguage;
  });

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Meet Our Local Guides
          </h1>
          <p className="mt-4 text-xl text-primary-200 max-w-2xl mx-auto">
            Passionate locals ready to share the authentic Saudi Arabia with you.
            All guides are verified and professionally trained.
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search guides by name or specialty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="h-5 w-5" />}
              />
            </div>
            <select
              value={selectedLanguage || ''}
              onChange={(e) => setSelectedLanguage(e.target.value || null)}
              className="rounded-lg border border-gray-200 px-4 py-2.5 bg-white"
            >
              <option value="">All Languages</option>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
            <select
              value={selectedLocation || ''}
              onChange={(e) => setSelectedLocation(e.target.value || null)}
              className="rounded-lg border border-gray-200 px-4 py-2.5 bg-white"
            >
              <option value="">All Locations</option>
              {KSA_DESTINATIONS.map((dest) => (
                <option key={dest} value={dest}>{dest}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Guides Grid */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          {isLoading ? (
            <PageSpinner />
          ) : !filteredGuides || filteredGuides.length === 0 ? (
            <EmptyState
              title="No guides found"
              description="Try adjusting your search or filters."
              action={{
                label: 'Clear filters',
                onClick: () => {
                  setSearchQuery('');
                  setSelectedLanguage(null);
                  setSelectedLocation(null);
                },
              }}
            />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGuides.map((guide) => (
                <Link key={guide.id} href={`/guides/${guide.id}`}>
                  <Card hover className="h-full">
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        <Avatar
                          src={guide.profileImage}
                          firstName={guide.firstName}
                          lastName={guide.lastName}
                          size="xl"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {guide.firstName} {guide.lastName}
                            </h3>
                            {guide.isVerified && (
                              <Badge variant="success" className="text-xs">Verified</Badge>
                            )}
                          </div>
                          <Rating 
                            value={guide.rating} 
                            reviewCount={guide.reviewCount} 
                            size="sm"
                          />
                          <p className="mt-1 text-sm text-gray-500">
                            {guide.completedTours} tours completed
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-gray-600 text-sm line-clamp-2">
                        {guide.bio}
                      </p>

                      {/* Languages */}
                      <div className="mt-4 flex items-center gap-2">
                        <Globe className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-500">
                          {guide.languages?.slice(0, 3).join(', ')}
                          {guide.languages && guide.languages.length > 3 && ` +${guide.languages.length - 3}`}
                        </span>
                      </div>

                      {/* Specialties */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {guide.specialties?.slice(0, 3).map((specialty) => (
                          <Badge key={specialty} variant="outline" className="text-xs">
                            {specialty}
                          </Badge>
                        ))}
                      </div>

                      {/* Price */}
                      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                        <div>
                          <span className="text-sm text-gray-500">From</span>
                          <span className="ml-2 text-lg font-semibold text-primary-600">
                            SAR {guide.hourlyRate}/hr
                          </span>
                        </div>
                        <ChevronRight className="h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Become a Guide CTA */}
      <section className="py-16 bg-secondary-500">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-display font-bold text-white">
            Become a Wujha Guide
          </h2>
          <p className="mt-4 text-lg text-white/90">
            Share your passion for Saudi Arabia and earn money doing what you love.
            Join our community of local experts.
          </p>
          <Link href="/register?type=guide">
            <Button size="lg" className="mt-8 bg-white text-secondary-700 hover:bg-gray-100">
              Apply Now
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

