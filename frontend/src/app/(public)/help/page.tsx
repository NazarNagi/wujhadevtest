import Link from 'next/link';
import {
  HelpCircle,
  Book,
  CreditCard,
  Calendar,
  Shield,
  MessageCircle,
  Phone,
  Mail,
  ArrowRight,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const helpCategories = [
  {
    icon: Book,
    title: 'Getting Started',
    description: 'New to Wujha? Learn the basics of booking your first trip.',
    link: '/how-it-works',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: Calendar,
    title: 'Booking & Reservations',
    description: 'How to book, modify, or cancel your reservations.',
    link: '/faqs#booking',
    color: 'bg-green-100 text-green-600',
  },
  {
    icon: CreditCard,
    title: 'Payments & Refunds',
    description: 'Payment methods, billing issues, and refund policies.',
    link: '/faqs#payments',
    color: 'bg-purple-100 text-purple-600',
  },
  {
    icon: Shield,
    title: 'Safety & Trust',
    description: 'Our safety measures and trust & safety guidelines.',
    link: '/guidelines',
    color: 'bg-orange-100 text-orange-600',
  },
];

const quickLinks = [
  { name: 'How to book a trip', href: '/how-it-works' },
  { name: 'Cancellation policy', href: '/cancellation' },
  { name: 'Payment methods', href: '/faqs#payments' },
  { name: 'Become a guide', href: '/become-guide' },
  { name: 'Contact support', href: '/contact' },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            How Can We Help?
          </h1>
          <p className="mt-4 text-xl text-primary-200">
            Find answers, guides, and support resources
          </p>
        </div>
      </section>

      {/* Help Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {helpCategories.map((category) => (
              <Link key={category.title} href={category.link}>
                <Card hover className="p-6 h-full">
                  <div className={`w-12 h-12 rounded-xl ${category.color} flex items-center justify-center`}>
                    <category.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-gray-600 text-sm">
                    {category.description}
                  </p>
                  <div className="mt-4 flex items-center text-primary-600 text-sm font-medium">
                    Learn more
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-gray-900 text-center mb-8">
            Quick Links
          </h2>
          <Card className="divide-y divide-gray-100">
            {quickLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
              >
                <span className="text-gray-900">{link.name}</span>
                <ArrowRight className="h-5 w-5 text-gray-400" />
              </Link>
            ))}
          </Card>
        </div>
      </section>

      {/* FAQs Link */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <HelpCircle className="h-12 w-12 mx-auto text-primary-600" />
          <h2 className="mt-6 text-2xl font-display font-bold text-gray-900">
            Browse All FAQs
          </h2>
          <p className="mt-4 text-gray-600">
            Find detailed answers to frequently asked questions
          </p>
          <Link href="/faqs">
            <Button className="mt-6">View All FAQs</Button>
          </Link>
        </div>
      </section>

      {/* Contact Support */}
      <section className="py-16 bg-primary-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-display font-bold text-gray-900">
              Need More Help?
            </h2>
            <p className="mt-4 text-gray-600">
              Our support team is available to assist you
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="p-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
                <MessageCircle className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">Live Chat</h3>
              <p className="mt-2 text-sm text-gray-600">Chat with our team</p>
              <Button variant="outline" className="mt-4">Start Chat</Button>
            </Card>

            <Card className="p-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
                <Mail className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">Email Us</h3>
              <p className="mt-2 text-sm text-gray-600">support@wujha.com</p>
              <Link href="/contact">
                <Button variant="outline" className="mt-4">Send Email</Button>
              </Link>
            </Card>

            <Card className="p-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
                <Phone className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">Call Us</h3>
              <p className="mt-2 text-sm text-gray-600">+966 11 000 0000</p>
              <Button variant="outline" className="mt-4">Call Now</Button>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

