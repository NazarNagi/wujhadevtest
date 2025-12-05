import Link from 'next/link';
import { Download, Mail, Calendar, ArrowRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const pressReleases = [
  {
    date: '2024-11-15',
    title: 'Wujha Raises $5M to Expand Local Guide Network Across Saudi Arabia',
    excerpt: 'The funding will be used to onboard 1,000 new guides and expand to new destinations.',
  },
  {
    date: '2024-09-20',
    title: 'Wujha Partners with Saudi Tourism Authority for Vision 2030 Initiative',
    excerpt: 'Strategic partnership to promote authentic cultural experiences to international visitors.',
  },
  {
    date: '2024-07-10',
    title: 'Wujha Launches Mobile App with Enhanced Booking Experience',
    excerpt: 'New iOS and Android apps make it easier than ever to discover and book local guides.',
  },
  {
    date: '2024-05-01',
    title: 'Wujha Reaches 50,000 Travelers Milestone',
    excerpt: 'Platform celebrates major milestone as demand for authentic Saudi experiences grows.',
  },
];

const mediaFeatures = [
  { name: 'Arab News', logo: '/images/press/arabnews.png' },
  { name: 'Saudi Gazette', logo: '/images/press/saudigazette.png' },
  { name: 'Bloomberg', logo: '/images/press/bloomberg.png' },
  { name: 'Forbes Middle East', logo: '/images/press/forbes.png' },
];

export default function PressPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Press & Media
          </h1>
          <p className="mt-4 text-xl text-primary-200">
            News, updates, and resources for journalists
          </p>
        </div>
      </section>

      {/* Press Contact */}
      <section className="py-16 bg-secondary-50">
        <div className="max-w-4xl mx-auto px-4">
          <Card className="p-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900">Press Inquiries</h2>
                <p className="mt-2 text-gray-600">
                  For media inquiries, interviews, or press materials, contact our communications team.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button leftIcon={<Mail className="h-4 w-4" />}>
                  press@wujha.com
                </Button>
                <Button variant="outline" leftIcon={<Download className="h-4 w-4" />}>
                  Press Kit
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Press Releases */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-8">
            Press Releases
          </h2>

          <div className="space-y-6">
            {pressReleases.map((release) => (
              <Card key={release.title} hover className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <Badge variant="outline">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(release.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Badge>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 hover:text-primary-600">
                      {release.title}
                    </h3>
                    <p className="mt-2 text-gray-600">{release.excerpt}</p>
                    <button className="mt-3 text-primary-600 font-medium text-sm flex items-center hover:text-primary-700">
                      Read more
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured In */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 text-center mb-12">
            Featured In
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {mediaFeatures.map((media) => (
              <div
                key={media.name}
                className="flex items-center justify-center h-20 bg-white rounded-lg border border-gray-100"
              >
                <span className="text-xl font-semibold text-gray-400">{media.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Assets */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-4">
            Brand Assets
          </h2>
          <p className="text-gray-600 mb-8">
            Download logos, images, and other brand materials for your publication.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900">Logo Package</h3>
              <p className="mt-2 text-sm text-gray-600">
                Wujha logos in various formats (PNG, SVG, EPS)
              </p>
              <Button variant="outline" className="mt-4" leftIcon={<Download className="h-4 w-4" />}>
                Download Logos
              </Button>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-gray-900">Brand Guidelines</h3>
              <p className="mt-2 text-sm text-gray-600">
                Colors, typography, and usage guidelines
              </p>
              <Button variant="outline" className="mt-4" leftIcon={<Download className="h-4 w-4" />}>
                Download Guidelines
              </Button>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

