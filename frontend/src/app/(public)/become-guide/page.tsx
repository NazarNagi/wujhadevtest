import Link from 'next/link';
import {
    DollarSign,
    Clock,
    Users,
    Star,
    Shield,
    CheckCircle,
    ArrowRight,
    Globe,
    Calendar,
    Wallet,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const benefits = [
    {
        icon: DollarSign,
        title: 'Earn on Your Terms',
        description: 'Set your own rates and work as much or as little as you want. Keep 85% of every booking.',
    },
    {
        icon: Clock,
        title: 'Flexible Schedule',
        description: 'You decide when you work. Accept bookings that fit your lifestyle.',
    },
    {
        icon: Users,
        title: 'Meet Travelers',
        description: 'Connect with people from around the world and share your culture.',
    },
    {
        icon: Star,
        title: 'Build Your Reputation',
        description: 'Grow your profile with reviews and become a top-rated guide.',
    },
];

const requirements = [
    'Be at least 18 years old',
    'Valid Saudi ID or residency',
    'Fluent in Arabic and at least one other language',
    'Deep knowledge of local culture and history',
    'Excellent communication skills',
    'Smartphone with internet access',
];

const stats = [
    { value: 'SAR 5,000+', label: 'Average monthly earnings' },
    { value: '85%', label: 'Your share of bookings' },
    { value: '24/7', label: 'Support available' },
    { value: '500+', label: 'Active guides' },
];

export default function BecomeGuidePage() {
    return (
        <div className="min-h-screen">
            <Header />

            {/* Hero */}
            <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 pt-24 pb-20">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="text-white">
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold">
                                Share Your Passion,
                                <span className="text-secondary-400"> Earn Money</span>
                            </h1>
                            <p className="mt-6 text-xl text-primary-200">
                                Join 500+ local guides showcasing the best of Saudi Arabia.
                                Turn your knowledge into a rewarding career.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-4">
                                <Link href="/register?type=guide">
                                    <Button size="xl" className="bg-secondary-500 hover:bg-secondary-600">
                                        Apply Now
                                        <ArrowRight className="ml-2 h-5 w-5" />
                                    </Button>
                                </Link>
                                <Link href="#requirements">
                                    <Button size="xl" variant="outline" className="border-white text-white hover:bg-white/10">
                                        Learn More
                                    </Button>
                                </Link>
                            </div>
                        </div>
                        <div className="hidden lg:block">
                            <Card className="p-8 bg-white/10 backdrop-blur border-white/20">
                                <div className="grid grid-cols-2 gap-6">
                                    {stats.map((stat) => (
                                        <div key={stat.label} className="text-center">
                                            <p className="text-3xl font-bold text-secondary-400">{stat.value}</p>
                                            <p className="text-sm text-primary-200 mt-1">{stat.label}</p>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>

            {/* Benefits */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900">
                            Why Become a Wujha Guide?
                        </h2>
                        <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">
                            More than just a job - it's an opportunity to share what you love
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {benefits.map((benefit) => (
                            <Card key={benefit.title} className="p-6 text-center">
                                <div className="w-16 h-16 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
                                    <benefit.icon className="h-8 w-8 text-primary-600" />
                                </div>
                                <h3 className="mt-4 text-lg font-semibold text-gray-900">{benefit.title}</h3>
                                <p className="mt-2 text-gray-600">{benefit.description}</p>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900">
                            How to Get Started
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { step: 1, title: 'Apply', desc: 'Fill out our application form with your details and experience' },
                            { step: 2, title: 'Get Verified', desc: 'Submit your documents and complete our verification process' },
                            { step: 3, title: 'Start Earning', desc: 'Create tours, accept bookings, and start earning money' },
                        ].map((item) => (
                            <div key={item.step} className="text-center">
                                <div className="w-16 h-16 mx-auto rounded-full bg-primary-600 text-white text-2xl font-bold flex items-center justify-center">
                                    {item.step}
                                </div>
                                <h3 className="mt-6 text-xl font-semibold text-gray-900">{item.title}</h3>
                                <p className="mt-2 text-gray-600">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Requirements */}
            <section id="requirements" className="py-20">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900">
                            Requirements
                        </h2>
                        <p className="mt-4 text-gray-600">
                            Here's what you need to become a Wujha guide
                        </p>
                    </div>

                    <Card className="p-8">
                        <div className="grid md:grid-cols-2 gap-4">
                            {requirements.map((req) => (
                                <div key={req} className="flex items-start gap-3">
                                    <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                                    <span className="text-gray-700">{req}</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 bg-secondary-500">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-white">
                        Ready to Start Your Journey?
                    </h2>
                    <p className="mt-4 text-xl text-white/90">
                        Join our community of local guides and start earning today
                    </p>
                    <Link href="/register?type=guide">
                        <Button size="xl" className="mt-8 bg-white text-secondary-700 hover:bg-gray-100">
                            Apply to Become a Guide
                        </Button>
                    </Link>
                </div>
            </section>

            <Footer />
        </div>
    );
}

