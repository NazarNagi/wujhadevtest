'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Search, HelpCircle } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

const faqCategories = [
  {
    name: 'Booking',
    faqs: [
      {
        q: 'How do I book a trip?',
        a: 'Simply browse our trips, select your preferred date and number of guests, and complete the payment. You\'ll receive an instant confirmation email with all the details.',
      },
      {
        q: 'Can I book for a group?',
        a: 'Yes! When booking, you can select the number of people in your group up to the maximum capacity set by the guide. Group discounts may apply for larger bookings.',
      },
      {
        q: 'How far in advance should I book?',
        a: 'We recommend booking at least 24-48 hours in advance. Popular experiences can fill up quickly, especially during peak seasons.',
      },
      {
        q: 'Can I book a private tour?',
        a: 'Many of our guides offer private tour options. Look for the "Private Tour" badge on trip listings or contact the guide directly.',
      },
    ],
  },
  {
    name: 'Payments',
    faqs: [
      {
        q: 'What payment methods do you accept?',
        a: 'We accept Visa, Mastercard, Mada, Apple Pay, and STC Pay. All payments are processed securely.',
      },
      {
        q: 'When will I be charged?',
        a: 'You\'ll be charged immediately upon booking. This secures your spot and ensures availability.',
      },
      {
        q: 'Is my payment information secure?',
        a: 'Absolutely. We use industry-standard encryption and never store your full card details on our servers.',
      },
    ],
  },
  {
    name: 'Cancellation',
    faqs: [
      {
        q: 'What is the cancellation policy?',
        a: 'Free cancellation is available up to 24 hours before the trip start time. Cancellations within 24 hours may be subject to a fee.',
      },
      {
        q: 'How do I cancel a booking?',
        a: 'Go to "My Bookings" in your account, find the booking you want to cancel, and click "Cancel Booking". You\'ll receive a confirmation email.',
      },
      {
        q: 'How long does it take to receive a refund?',
        a: 'Refunds are typically processed within 5-7 business days. The actual time to appear in your account depends on your payment provider.',
      },
    ],
  },
  {
    name: 'Guides',
    faqs: [
      {
        q: 'Are guides verified?',
        a: 'Yes, all Wujha guides go through a thorough verification process including identity verification, background checks, and training.',
      },
      {
        q: 'How are guides rated?',
        a: 'Travelers can rate and review guides after completing a trip. Ratings are based on knowledge, communication, and overall experience.',
      },
      {
        q: 'Can I request a specific guide?',
        a: 'Yes, you can book directly from a guide\'s profile page or request a guide by name through our contact form.',
      },
    ],
  },
  {
    name: 'During the Trip',
    faqs: [
      {
        q: 'What should I bring?',
        a: 'Check the trip details for specific requirements. Generally, bring comfortable shoes, sun protection, water, and a camera. Your guide will provide any special equipment needed.',
      },
      {
        q: 'What if I\'m running late?',
        a: 'Contact your guide directly using the phone number in your booking confirmation. Guides will wait up to 15 minutes, but significant delays may affect the experience.',
      },
      {
        q: 'What if the weather is bad?',
        a: 'In case of severe weather, your guide will contact you about rescheduling. If the trip can\'t proceed, you\'ll receive a full refund.',
      },
    ],
  },
];

export default function FAQsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const toggleItem = (key: string) => {
    setOpenItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredCategories = faqCategories.map((cat) => ({
    ...cat,
    faqs: cat.faqs.filter(
      (faq) =>
        faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.a.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((cat) => cat.faqs.length > 0);

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Frequently Asked Questions
          </h1>
          <p className="mt-4 text-xl text-primary-200">
            Find answers to common questions about booking and using Wujha
          </p>
          <div className="mt-8 max-w-xl mx-auto">
            <Input
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-5 w-5" />}
              className="bg-white"
            />
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4">
          {filteredCategories.length === 0 ? (
            <div className="text-center py-12">
              <HelpCircle className="h-12 w-12 mx-auto text-gray-300" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No results found</h3>
              <p className="mt-2 text-gray-600">Try a different search term</p>
            </div>
          ) : (
            <div className="space-y-8">
              {filteredCategories.map((category) => (
                <div key={category.name}>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    {category.name}
                  </h2>
                  <Card className="divide-y divide-gray-100">
                    {category.faqs.map((faq, index) => {
                      const key = `${category.name}-${index}`;
                      const isOpen = openItems[key];
                      return (
                        <div key={index}>
                          <button
                            onClick={() => toggleItem(key)}
                            className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                          >
                            <span className="font-medium text-gray-900 pr-4">{faq.q}</span>
                            <ChevronDown
                              className={cn(
                                'h-5 w-5 text-gray-500 transition-transform flex-shrink-0',
                                isOpen && 'rotate-180'
                              )}
                            />
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-4">
                              <p className="text-gray-600">{faq.a}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Still have questions */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-display font-bold text-gray-900">
            Still have questions?
          </h2>
          <p className="mt-4 text-gray-600">
            Can't find what you're looking for? Our support team is here to help.
          </p>
          <Link href="/contact">
            <Button className="mt-6">Contact Support</Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

