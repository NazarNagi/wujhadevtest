import Link from 'next/link';
import { 
  MapPin, 
  Users, 
  Shield, 
  Heart, 
  Globe, 
  Star,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const stats = [
  { value: '500+', label: 'Local Guides' },
  { value: '50K+', label: 'Happy Travelers' },
  { value: '1000+', label: 'Unique Experiences' },
  { value: '4.9', label: 'Average Rating' },
];

const values = [
  {
    icon: Heart,
    title: 'Authenticity',
    description: 'We connect travelers with genuine local experiences, not tourist traps.',
  },
  {
    icon: Shield,
    title: 'Trust & Safety',
    description: 'All guides are verified and trained. Your safety is our priority.',
  },
  {
    icon: Globe,
    title: 'Cultural Bridge',
    description: 'We foster understanding between cultures through meaningful connections.',
  },
  {
    icon: Users,
    title: 'Community First',
    description: 'We empower local guides and support sustainable tourism.',
  },
];

const team = [
  { name: 'Ahmed Al-Rashid', role: 'CEO & Founder', image: '/images/team/ahmed.jpg' },
  { name: 'Sarah Johnson', role: 'Head of Operations', image: '/images/team/sarah.jpg' },
  { name: 'Mohammed Ali', role: 'Head of Guide Relations', image: '/images/team/mohammed.jpg' },
  { name: 'Fatima Hassan', role: 'Customer Experience', image: '/images/team/fatima.jpg' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Connecting Travelers with
            <span className="text-secondary-400"> Authentic Saudi Arabia</span>
          </h1>
          <p className="mt-6 text-xl text-primary-200">
            Wujha was born from a simple idea: the best way to experience a place
            is through the eyes of someone who calls it home.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-4xl font-bold text-primary-600">{stat.value}</p>
                <p className="mt-1 text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-display font-bold text-gray-900">
                Our Story
              </h2>
              <div className="mt-6 space-y-4 text-gray-600">
                <p>
                  Wujha (وجهة - meaning "destination" in Arabic) started in 2023 when 
                  our founders noticed a gap in how tourists experience Saudi Arabia.
                </p>
                <p>
                  With the Kingdom opening its doors to the world, we saw an opportunity 
                  to showcase the real Saudi Arabia - not just the landmarks, but the 
                  stories, traditions, and warm hospitality that locals are eager to share.
                </p>
                <p>
                  Today, we're proud to have connected thousands of travelers with 
                  passionate local guides across the Kingdom, from the ancient ruins of 
                  AlUla to the bustling souks of Jeddah.
                </p>
              </div>
              <div className="mt-8">
                <Link href="/trips">
                  <Button size="lg" rightIcon={<ArrowRight className="h-5 w-5" />}>
                    Explore Our Trips
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-32 h-32 mx-auto rounded-full bg-primary-600 flex items-center justify-center">
                    <span className="text-white font-bold text-6xl">و</span>
                  </div>
                  <p className="mt-4 text-2xl font-display font-bold text-gray-900">
                    Wujha
                  </p>
                  <p className="text-gray-600">Your Destination Awaits</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-gray-900">
              Our Values
            </h2>
            <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">
              Everything we do is guided by these core principles
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => (
              <Card key={value.title} className="p-6 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
                  <value.icon className="h-8 w-8 text-primary-600" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  {value.title}
                </h3>
                <p className="mt-2 text-gray-600 text-sm">
                  {value.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-4">
                {[
                  'Verified local guides',
                  'Authentic experiences',
                  'Secure payments',
                  '24/7 support',
                  'Flexible cancellation',
                  'Best price guarantee',
                  'Small group sizes',
                  'Personalized service',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-primary-600 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-3xl font-display font-bold text-gray-900">
                Why Choose Wujha?
              </h2>
              <p className="mt-6 text-gray-600">
                We're not just another tour booking platform. We're a community of 
                passionate locals who want to share the best of Saudi Arabia with 
                the world.
              </p>
              <p className="mt-4 text-gray-600">
                Every guide is personally verified, every experience is curated, 
                and every traveler becomes part of our growing family.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Join Us CTA */}
      <section className="py-20 bg-secondary-500">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-display font-bold text-white">
            Ready to Explore?
          </h2>
          <p className="mt-4 text-xl text-white/90">
            Start your journey with Wujha today
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/trips">
              <Button size="lg" className="bg-white text-secondary-700 hover:bg-gray-100">
                Browse Trips
              </Button>
            </Link>
            <Link href="/register?type=guide">
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white text-white hover:bg-white/10"
              >
                Become a Guide
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

