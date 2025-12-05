import Link from 'next/link';
import {
  Book,
  Video,
  FileText,
  Download,
  MessageCircle,
  Award,
  TrendingUp,
  Camera,
  ArrowRight,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const resources = [
  {
    icon: Book,
    title: 'Guide Handbook',
    description: 'Everything you need to know about being a successful Wujha guide.',
    type: 'PDF',
    action: 'Download',
  },
  {
    icon: Video,
    title: 'Training Videos',
    description: 'Video tutorials on providing excellent guest experiences.',
    type: 'Video Series',
    action: 'Watch Now',
  },
  {
    icon: FileText,
    title: 'Trip Templates',
    description: 'Ready-to-use templates for creating compelling trip descriptions.',
    type: 'Templates',
    action: 'Download',
  },
  {
    icon: Camera,
    title: 'Photography Tips',
    description: 'Learn how to take great photos for your trip listings.',
    type: 'Guide',
    action: 'Read More',
  },
];

const tips = [
  {
    title: 'Respond Quickly',
    description: 'Respond to booking requests within 2 hours to improve your acceptance rate.',
  },
  {
    title: 'Update Your Calendar',
    description: 'Keep your availability calendar up to date to avoid conflicts.',
  },
  {
    title: 'Get Great Reviews',
    description: 'Exceed expectations and politely ask happy guests to leave a review.',
  },
  {
    title: 'Use Quality Photos',
    description: 'High-quality photos can increase your booking rate by up to 40%.',
  },
];

export default function GuideResourcesPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Badge className="bg-secondary-500 text-white mb-4">For Guides</Badge>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Guide Resources
          </h1>
          <p className="mt-4 text-xl text-primary-200">
            Tools, guides, and tips to help you succeed as a Wujha guide
          </p>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-8">
            Essential Resources
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {resources.map((resource) => (
              <Card key={resource.title} className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary-100">
                    <resource.icon className="h-6 w-6 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-gray-900">{resource.title}</h3>
                      <Badge variant="outline">{resource.type}</Badge>
                    </div>
                    <p className="mt-2 text-gray-600">{resource.description}</p>
                    <Button variant="outline" size="sm" className="mt-4">
                      {resource.action}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Success Tips */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <TrendingUp className="h-12 w-12 mx-auto text-primary-600" />
            <h2 className="mt-4 text-2xl font-display font-bold text-gray-900">
              Tips for Success
            </h2>
            <p className="mt-2 text-gray-600">
              Best practices from our top-performing guides
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tips.map((tip, index) => (
              <Card key={tip.title} className="p-6">
                <div className="w-8 h-8 rounded-full bg-secondary-100 text-secondary-600 flex items-center justify-center font-bold text-sm mb-4">
                  {index + 1}
                </div>
                <h3 className="font-semibold text-gray-900">{tip.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{tip.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Community */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4">
          <Card className="p-8 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="p-4 rounded-full bg-white/20">
                <MessageCircle className="h-8 w-8" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold">Join the Guide Community</h2>
                <p className="mt-2 text-primary-100">
                  Connect with fellow guides, share tips, and learn from each other
                </p>
              </div>
              <Button className="bg-white text-primary-700 hover:bg-gray-100">
                Join Community
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Awards Program */}
      <section className="py-16 bg-secondary-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Award className="h-12 w-12 mx-auto text-secondary-600" />
          <h2 className="mt-4 text-2xl font-display font-bold text-gray-900">
            Guide Recognition Program
          </h2>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
            Top-performing guides earn special badges, priority placement in search results,
            and access to exclusive opportunities. Maintain high ratings and complete
            10+ trips to qualify.
          </p>
          <Button variant="outline" className="mt-6">Learn More</Button>
        </div>
      </section>

      {/* Support */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-display font-bold text-gray-900">
            Need Help?
          </h2>
          <p className="mt-4 text-gray-600">
            Our guide support team is available to assist you
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link href="/contact">
              <Button>Contact Support</Button>
            </Link>
            <Link href="/faqs">
              <Button variant="outline">View FAQs</Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

