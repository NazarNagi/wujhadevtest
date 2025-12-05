import Link from 'next/link';
import { Clock, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const cancellationTiers = [
  {
    timeframe: '24+ hours before',
    refund: '100%',
    description: 'Full refund, no questions asked',
    icon: CheckCircle,
    color: 'text-green-600 bg-green-100',
  },
  {
    timeframe: '12-24 hours before',
    refund: '50%',
    description: 'Half refund as a service fee applies',
    icon: Clock,
    color: 'text-yellow-600 bg-yellow-100',
  },
  {
    timeframe: 'Less than 12 hours',
    refund: '0%',
    description: 'No refund for late cancellations',
    icon: XCircle,
    color: 'text-red-600 bg-red-100',
  },
];

export default function CancellationPolicyPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Cancellation Policy
          </h1>
          <p className="mt-4 text-xl text-primary-200">
            Our fair and transparent cancellation policy
          </p>
        </div>
      </section>

      {/* Cancellation Tiers */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-8 text-center">
            Refund Schedule
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {cancellationTiers.map((tier) => (
              <Card key={tier.timeframe} className="p-6 text-center">
                <div className={`w-16 h-16 mx-auto rounded-full ${tier.color} flex items-center justify-center`}>
                  <tier.icon className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{tier.timeframe}</h3>
                <p className="text-3xl font-bold text-primary-600 mt-2">{tier.refund}</p>
                <p className="text-sm text-gray-600 mt-2">{tier.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-8">
            Policy Details
          </h2>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                How to Cancel
              </h3>
              <ol className="space-y-3 text-gray-600">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-sm font-medium">1</span>
                  <span>Log in to your Wujha account</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-sm font-medium">2</span>
                  <span>Go to "My Bookings" in your dashboard</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-sm font-medium">3</span>
                  <span>Select the booking you wish to cancel</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-sm font-medium">4</span>
                  <span>Click "Cancel Booking" and confirm</span>
                </li>
              </ol>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Refund Processing
              </h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Refunds are processed within 24 hours of cancellation</li>
                <li>• Funds typically appear in your account within 5-7 business days</li>
                <li>• Refunds are issued to the original payment method</li>
                <li>• You'll receive an email confirmation when your refund is processed</li>
              </ul>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Special Circumstances
              </h3>
              <ul className="space-y-2 text-gray-600">
                <li>• <strong>Weather:</strong> Full refund if trip is cancelled due to severe weather</li>
                <li>• <strong>Guide cancellation:</strong> Full refund if guide cancels</li>
                <li>• <strong>Medical emergency:</strong> Contact support for case-by-case review</li>
                <li>• <strong>Natural disasters:</strong> Full refund for force majeure events</li>
              </ul>
            </Card>

            <Card className="p-6 border-yellow-200 bg-yellow-50">
              <div className="flex gap-4">
                <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Important Note</h3>
                  <p className="mt-2 text-gray-600">
                    Some experiences may have special cancellation policies due to their nature
                    (e.g., multi-day trips, special events). Always check the specific cancellation
                    terms on the booking page before confirming your reservation.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-display font-bold text-gray-900">
            Have Questions?
          </h2>
          <p className="mt-4 text-gray-600">
            Our support team is here to help with any cancellation inquiries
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

