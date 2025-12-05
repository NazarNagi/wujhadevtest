import Link from 'next/link';
import {
  Search,
  Calendar,
  CreditCard,
  MapPin,
  Star,
  Shield,
  Clock,
  Users,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const steps = [
  {
    number: 1,
    title: 'Discover Experiences',
    description: 'Browse hundreds of unique tours and experiences across Saudi Arabia. Filter by destination, category, price, and more.',
    icon: Search,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    number: 2,
    title: 'Choose Your Date',
    description: 'Select a date that works for you. See available time slots and check your guide\'s schedule in real-time.',
    icon: Calendar,
    color: 'bg-green-100 text-green-600',
  },
  {
    number: 3,
    title: 'Book Securely',
    description: 'Complete your booking with our secure payment system. Pay with card, Mada, or Apple Pay.',
    icon: CreditCard,
    color: 'bg-purple-100 text-purple-600',
  },
  {
    number: 4,
    title: 'Meet Your Guide',
    description: 'Arrive at the meeting point and meet your local guide. Get ready for an authentic experience!',
    icon: MapPin,
    color: 'bg-orange-100 text-orange-600',
  },
  {
    number: 5,
    title: 'Enjoy & Review',
    description: 'Have an amazing time exploring. After your trip, share your experience with a review.',
    icon: Star,
    color: 'bg-yellow-100 text-yellow-600',
  },
];

const guarantees = [
  { icon: Shield, title: 'Verified Guides', desc: 'All guides are verified and trained' },
  { icon: Clock, title: 'Free Cancellation', desc: 'Cancel up to 24 hours before for free' },
  { icon: Users, title: '24/7 Support', desc: 'Our team is always here to help' },
  { icon: CreditCard, title: 'Secure Payment', desc: 'Your payment information is protected' },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            How Wujha Works
          </h1>
          <p className="mt-4 text-xl text-primary-200">
            From discovery to adventure - here's how to book your perfect experience
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="space-y-12">
            {steps.map((step, index) => (
              <div key={step.number} className="flex gap-8 items-start">
                {/* Step Number */}
                <div className="flex-shrink-0">
                  <div className={`w-16 h-16 rounded-2xl ${step.color} flex items-center justify-center`}>
                    <step.icon className="h-8 w-8" />
                  </div>
                </div>
                
                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-medium text-primary-600">Step {step.number}</span>
                  </div>
                  <h3 className="text-2xl font-semibold text-gray-900">{step.title}</h3>
                  <p className="mt-2 text-lg text-gray-600">{step.description}</p>
                </div>

                {/* Connector */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute left-8 mt-16 h-12 w-0.5 bg-gray-200" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Guarantees */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-gray-900">
              Our Guarantees
            </h2>
            <p className="mt-4 text-gray-600">
              Book with confidence knowing you're protected
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {guarantees.map((item) => (
              <Card key={item.title} className="p-6 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
                  <item.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="mt-4 font-semibold text-gray-900">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-display font-bold text-gray-900">
            Have Questions?
          </h2>
          <p className="mt-4 text-gray-600">
            Check out our FAQ for answers to common questions
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/faqs">
              <Button variant="outline">View FAQs</Button>
            </Link>
            <Link href="/contact">
              <Button>Contact Us</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-secondary-500">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-display font-bold text-white">
            Ready to Explore?
          </h2>
          <p className="mt-4 text-xl text-white/90">
            Start browsing unique experiences across Saudi Arabia
          </p>
          <Link href="/trips">
            <Button size="xl" className="mt-8 bg-white text-secondary-700 hover:bg-gray-100">
              Browse Trips
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

