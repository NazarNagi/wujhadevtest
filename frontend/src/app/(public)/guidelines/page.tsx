import Link from 'next/link';
import {
  Shield,
  Heart,
  AlertCircle,
  CheckCircle,
  XCircle,
  Users,
  MessageCircle,
  Star,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const principles = [
  {
    icon: Shield,
    title: 'Safety First',
    description: 'Your safety is our top priority. All guides are verified and we have 24/7 support.',
  },
  {
    icon: Heart,
    title: 'Respect & Inclusion',
    description: 'We welcome everyone regardless of background, identity, or ability.',
  },
  {
    icon: Star,
    title: 'Authenticity',
    description: 'We promote genuine, honest experiences and transparent communication.',
  },
  {
    icon: Users,
    title: 'Community',
    description: 'We build trust through accountability and mutual respect.',
  },
];

const dos = [
  'Communicate clearly and promptly',
  'Respect local customs and cultures',
  'Arrive on time for all bookings',
  'Provide accurate descriptions of experiences',
  'Report any safety concerns immediately',
  'Leave honest, constructive reviews',
];

const donts = [
  'Discriminate against any individual or group',
  'Share personal contact info outside the platform',
  'Misrepresent yourself or your qualifications',
  'Cancel bookings without valid reason',
  'Engage in any illegal activities',
  'Harass or threaten other users',
];

export default function GuidelinesPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Community Guidelines
          </h1>
          <p className="mt-4 text-xl text-primary-200">
            Standards that keep our community safe and welcoming
          </p>
        </div>
      </section>

      {/* Principles */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 text-center mb-12">
            Our Core Principles
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {principles.map((principle) => (
              <Card key={principle.title} className="p-6 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
                  <principle.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="mt-4 font-semibold text-gray-900">{principle.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{principle.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Do's and Don'ts */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 text-center mb-12">
            Community Standards
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Do's */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-6">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <h3 className="text-xl font-semibold text-gray-900">Do</h3>
              </div>
              <ul className="space-y-3">
                {dos.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Don'ts */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-6">
                <XCircle className="h-6 w-6 text-red-600" />
                <h3 className="text-xl font-semibold text-gray-900">Don't</h3>
              </div>
              <ul className="space-y-3">
                {donts.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Enforcement */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-8">
            Enforcement
          </h2>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Violations
              </h3>
              <p className="text-gray-600">
                Violations of these guidelines may result in warnings, temporary suspension,
                or permanent removal from the platform, depending on severity. We review
                all reported incidents carefully and fairly.
              </p>
            </Card>

            <Card className="p-6 border-yellow-200 bg-yellow-50">
              <div className="flex gap-4">
                <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Report a Concern</h3>
                  <p className="mt-2 text-gray-600">
                    If you witness or experience a violation of these guidelines, please
                    report it immediately. You can report through the app, your booking
                    details page, or by contacting our support team directly.
                  </p>
                  <Link href="/contact">
                    <Button className="mt-4" size="sm">Report an Issue</Button>
                  </Link>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Feedback */}
      <section className="py-16 bg-primary-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <MessageCircle className="h-12 w-12 mx-auto text-primary-600" />
          <h2 className="mt-4 text-2xl font-display font-bold text-gray-900">
            Help Us Improve
          </h2>
          <p className="mt-4 text-gray-600">
            These guidelines evolve based on community feedback. If you have suggestions
            for how we can make our community better, we'd love to hear from you.
          </p>
          <Link href="/contact">
            <Button variant="outline" className="mt-6">Share Feedback</Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

