import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin,
  Star,
  Shield,
  Clock,
  Users,
  ArrowRight,
  Play,
  ChevronRight,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { KSA_DESTINATIONS, TRIP_CATEGORIES } from '@/types';

// Hero destinations for showcase
const featuredDestinations = [
  {
    name: 'AlUla',
    image: '/images/destinations/alula.jpg',
    tripCount: 24,
  },
  {
    name: 'Riyadh',
    image: '/images/destinations/riyadh.jpg',
    tripCount: 45,
  },
  {
    name: 'Jeddah',
    image: '/images/destinations/jeddah.jpg',
    tripCount: 38,
  },
  {
    name: 'Neom',
    image: '/images/destinations/neom.jpg',
    tripCount: 12,
  },
];

// Stats
const stats = [
  { value: '500+', label: 'Local Guides' },
  { value: '50K+', label: 'Happy Travelers' },
  { value: '1000+', label: 'Unique Trips' },
  { value: '4.9', label: 'Average Rating' },
];

// How it works steps
const howItWorks = [
  {
    step: 1,
    title: 'Discover',
    description: 'Browse unique tours and experiences across Saudi Arabia',
    icon: MapPin,
  },
  {
    step: 2,
    title: 'Book',
    description: 'Choose your date, group size, and confirm your booking',
    icon: Clock,
  },
  {
    step: 3,
    title: 'Experience',
    description: 'Meet your local guide and create unforgettable memories',
    icon: Star,
  },
];

// Testimonials
const testimonials = [
  {
    name: 'Sarah Johnson',
    location: 'London, UK',
    avatar: '/images/avatars/sarah.jpg',
    rating: 5,
    text: 'The AlUla tour was absolutely breathtaking! Our guide Mohammed was incredibly knowledgeable about the ancient Nabataean history.',
  },
  {
    name: 'Michael Chen',
    location: 'Singapore',
    avatar: '/images/avatars/michael.jpg',
    rating: 5,
    text: 'Best travel decision we made. The local guides know hidden gems that you would never find on your own.',
  },
  {
    name: 'Ahmed Hassan',
    location: 'Cairo, Egypt',
    avatar: '/images/avatars/ahmed.jpg',
    rating: 5,
    text: 'Professional, friendly, and authentic experiences. Wujha made our family trip to Riyadh truly special.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center hero-gradient overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <pattern id="pattern" width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="currentColor" className="text-white" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#pattern)" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-white animate-fade-in">
              <Badge variant="sand" className="mb-6">
                ✨ Trusted by 50,000+ travelers
              </Badge>
              
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold leading-tight">
                Discover{' '}
                <span className="text-secondary-400">Saudi Arabia</span>
                <br />
                Like Never Before
              </h1>
              
              <p className="mt-6 text-lg sm:text-xl text-primary-100 max-w-xl">
                Connect with certified local guides for authentic tours, hidden gems, 
                and unforgettable experiences across the Kingdom.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/trips">
                  <Button size="xl" className="bg-white text-primary-700 hover:bg-gray-100">
                    Explore Trips
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/become-guide">
                  <Button
                    size="xl"
                    variant="outline"
                    className="border-white text-white hover:bg-white/10"
                  >
                    Become a Guide
                  </Button>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="mt-12 flex items-center gap-8">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-secondary-400" />
                  <span className="text-sm text-primary-100">Verified Guides</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-secondary-400" />
                  <span className="text-sm text-primary-100">4.9 Rating</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-secondary-400" />
                  <span className="text-sm text-primary-100">24/7 Support</span>
                </div>
              </div>
            </div>

            {/* Right Content - Featured Trip Card */}
            <div className="hidden lg:block animate-slide-up">
              <Card className="relative p-6 bg-white/95 backdrop-blur">
                <div className="flex items-start justify-between mb-4">
                  <Badge variant="success">Popular</Badge>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-secondary-500 text-secondary-500" />
                    <span className="font-medium">4.9</span>
                    <span className="text-gray-500">(128)</span>
                  </div>
                </div>
                
                <div className="aspect-video rounded-xl overflow-hidden bg-gray-100 relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center hover:scale-110 transition-transform">
                      <Play className="h-6 w-6 text-primary-600 ml-1" />
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <h3 className="text-xl font-semibold text-gray-900">
                    AlUla Desert Heritage Tour
                  </h3>
                  <div className="mt-2 flex items-center gap-2 text-gray-500 text-sm">
                    <MapPin className="h-4 w-4" />
                    <span>AlUla, Saudi Arabia</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-primary-600">SAR 750</span>
                    <span className="text-gray-500">/person</span>
                  </div>
                  <Link href="/trips/featured">
                    <Button>Book Now</Button>
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-white/50 rounded-full" />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="text-center animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <p className="text-4xl font-bold text-primary-600">{stat.value}</p>
                <p className="mt-1 text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="section-padding">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-gray-900">
                Popular Destinations
              </h2>
              <p className="mt-3 text-lg text-gray-600">
                Explore the most sought-after places in Saudi Arabia
              </p>
            </div>
            <Link href="/destinations" className="hidden sm:flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium">
              View all
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDestinations.map((dest, index) => (
              <Link
                key={dest.name}
                href={`/trips?destination=${dest.name}`}
                className="group animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <Card hover className="relative h-64 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/70" />
                  <div className="absolute inset-0 bg-primary-900/20 group-hover:bg-primary-900/30 transition-colors" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-xl font-semibold">{dest.name}</h3>
                    <p className="text-sm text-white/80">{dest.tripCount} trips available</p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section-padding bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-gray-900">
              How Wujha Works
            </h2>
            <p className="mt-3 text-lg text-gray-600 max-w-2xl mx-auto">
              Book your perfect trip in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => (
              <div
                key={step.step}
                className="relative text-center animate-fade-in"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Connector Line */}
                {index < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-16 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary-200 to-primary-100" />
                )}

                {/* Step Circle */}
                <div className="relative inline-flex items-center justify-center w-32 h-32 rounded-full bg-white shadow-lg mb-6">
                  <div className="w-20 h-20 rounded-full bg-primary-50 flex items-center justify-center">
                    <step.icon className="h-10 w-10 text-primary-600" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-secondary-500 text-white font-bold flex items-center justify-center">
                    {step.step}
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-gray-600 max-w-xs mx-auto">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-padding">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-gray-900">
              Find Your Perfect Experience
            </h2>
            <p className="mt-3 text-lg text-gray-600">
              Browse by category to discover trips that match your interests
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {TRIP_CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/trips?category=${category}`}
                className="px-6 py-3 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-primary-500 hover:text-primary-600 hover:shadow-md transition-all"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-padding bg-primary-950 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold">
              What Travelers Say
            </h2>
            <p className="mt-3 text-lg text-primary-200">
              Join thousands of happy travelers who discovered Saudi Arabia with Wujha
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card
                key={testimonial.name}
                className="p-6 bg-white/5 backdrop-blur border-white/10 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` } as React.CSSProperties}
              >
                <Rating value={testimonial.rating} showValue={false} />
                <p className="mt-4 text-primary-100">"{testimonial.text}"</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-700" />
                  <div>
                    <p className="font-medium">{testimonial.name}</p>
                    <p className="text-sm text-primary-300">{testimonial.location}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-secondary-500">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white">
            Ready to Explore Saudi Arabia?
          </h2>
          <p className="mt-4 text-lg text-white/90 max-w-2xl mx-auto">
            Start your journey today. Browse hundreds of unique experiences
            led by local expert guides.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/trips">
              <Button
                size="xl"
                className="bg-white text-secondary-700 hover:bg-gray-100"
              >
                Browse All Trips
              </Button>
            </Link>
            <Link href="/register">
              <Button
                size="xl"
                variant="outline"
                className="border-white text-white hover:bg-white/10"
              >
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

