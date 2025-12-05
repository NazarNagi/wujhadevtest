'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MapPin, ArrowRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { KSA_DESTINATIONS } from '@/types';

// Destination data with descriptions
const destinationData = [
  {
    name: 'AlUla',
    description: 'Ancient Nabataean tombs and stunning desert landscapes',
    image: '/images/destinations/alula.jpg',
    tripCount: 24,
    highlight: 'UNESCO Heritage Site',
  },
  {
    name: 'Riyadh',
    description: 'The modern capital with rich history and vibrant culture',
    image: '/images/destinations/riyadh.jpg',
    tripCount: 45,
    highlight: 'Capital City',
  },
  {
    name: 'Jeddah',
    description: 'Gateway to Makkah with historic Al-Balad district',
    image: '/images/destinations/jeddah.jpg',
    tripCount: 38,
    highlight: 'Red Sea Coast',
  },
  {
    name: 'Neom',
    description: 'Futuristic mega-city project on the Red Sea',
    image: '/images/destinations/neom.jpg',
    tripCount: 12,
    highlight: 'Future Vision',
  },
  {
    name: 'Abha',
    description: 'Cool mountain retreat with stunning views',
    image: '/images/destinations/abha.jpg',
    tripCount: 18,
    highlight: 'Mountain City',
  },
  {
    name: 'Taif',
    description: 'City of roses with pleasant climate',
    image: '/images/destinations/taif.jpg',
    tripCount: 15,
    highlight: 'Rose Gardens',
  },
  {
    name: 'Dammam',
    description: 'Eastern Province hub on the Arabian Gulf',
    image: '/images/destinations/dammam.jpg',
    tripCount: 22,
    highlight: 'Gulf Coast',
  },
  {
    name: 'Tabuk',
    description: 'Gateway to NEOM with ancient ruins',
    image: '/images/destinations/tabuk.jpg',
    tripCount: 10,
    highlight: 'Historic Region',
  },
  {
    name: 'Red Sea',
    description: 'Pristine beaches and world-class diving',
    image: '/images/destinations/redsea.jpg',
    tripCount: 28,
    highlight: 'Beach Paradise',
  },
  {
    name: 'Empty Quarter',
    description: 'The largest sand desert in the world',
    image: '/images/destinations/emptyquarter.jpg',
    tripCount: 8,
    highlight: 'Desert Adventure',
  },
];

export default function DestinationsPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Explore Saudi Arabia
          </h1>
          <p className="mt-4 text-xl text-primary-200 max-w-2xl mx-auto">
            From ancient heritage sites to futuristic cities, discover the diverse 
            landscapes and rich culture of the Kingdom.
          </p>
        </div>
      </section>

      {/* Destinations Grid */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinationData.map((destination) => (
              <Link
                key={destination.name}
                href={`/trips?destination=${encodeURIComponent(destination.name)}`}
              >
                <Card hover className="h-full overflow-hidden group">
                  <div className="relative h-48">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10" />
                    <div className="absolute inset-0 bg-primary-900/20 group-hover:bg-primary-900/30 transition-colors z-10" />
                    <div className="absolute bottom-4 left-4 z-20">
                      <span className="inline-block px-2 py-1 bg-secondary-500 text-white text-xs font-medium rounded">
                        {destination.highlight}
                      </span>
                    </div>
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <MapPin className="h-12 w-12 text-gray-400" />
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                          {destination.name}
                        </h3>
                        <p className="mt-2 text-gray-600 text-sm line-clamp-2">
                          {destination.description}
                        </p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <span className="text-sm text-gray-500">
                        {destination.tripCount} trips available
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* All Destinations List */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-8">
            All Destinations
          </h2>
          <div className="flex flex-wrap gap-3">
            {KSA_DESTINATIONS.map((destination) => (
              <Link
                key={destination}
                href={`/trips?destination=${encodeURIComponent(destination)}`}
                className="px-4 py-2 rounded-full border border-gray-200 bg-white text-gray-700 hover:border-primary-500 hover:text-primary-600 hover:bg-primary-50 transition-all"
              >
                {destination}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

