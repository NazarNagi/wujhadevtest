import Link from 'next/link';
import {
  Briefcase,
  MapPin,
  Heart,
  Zap,
  Users,
  Globe,
  Coffee,
  ArrowRight,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const values = [
  { icon: Heart, title: 'Passion First', desc: 'We love what we do and it shows' },
  { icon: Zap, title: 'Move Fast', desc: 'We ship early and iterate quickly' },
  { icon: Users, title: 'Team Spirit', desc: 'We win together, learn together' },
  { icon: Globe, title: 'Think Global', desc: 'We build for travelers worldwide' },
];

const perks = [
  'Competitive salary & equity',
  'Remote-friendly workplace',
  'Health insurance',
  'Annual learning budget',
  'Travel credits for Wujha trips',
  'Flexible working hours',
];

const openings = [
  {
    title: 'Senior Full Stack Engineer',
    department: 'Engineering',
    location: 'Riyadh / Remote',
    type: 'Full-time',
  },
  {
    title: 'Product Designer',
    department: 'Design',
    location: 'Riyadh',
    type: 'Full-time',
  },
  {
    title: 'Marketing Manager',
    department: 'Marketing',
    location: 'Riyadh',
    type: 'Full-time',
  },
  {
    title: 'Customer Success Lead',
    department: 'Operations',
    location: 'Riyadh',
    type: 'Full-time',
  },
  {
    title: 'Content Writer (Arabic)',
    department: 'Content',
    location: 'Remote',
    type: 'Part-time',
  },
];

export default function CareersPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 pt-24 pb-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Badge className="bg-secondary-500 text-white mb-4">We're Hiring!</Badge>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Join the Journey
          </h1>
          <p className="mt-6 text-xl text-primary-200 max-w-2xl mx-auto">
            Help us revolutionize travel in Saudi Arabia. We're building something special
            and we want you to be part of it.
          </p>
          <a href="#openings">
            <Button size="xl" className="mt-8 bg-secondary-500 hover:bg-secondary-600">
              View Open Positions
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </a>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-display font-bold text-gray-900">Our Mission</h2>
          <p className="mt-6 text-xl text-gray-600 leading-relaxed">
            We believe the best way to experience a place is through the people who call it home.
            At Wujha, we're connecting travelers with local guides to create authentic, 
            meaningful experiences that go beyond typical tourism.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-gray-900 text-center mb-12">
            Our Values
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => (
              <Card key={value.title} className="p-6 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
                  <value.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="mt-4 font-semibold text-gray-900">{value.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{value.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-gray-900 text-center mb-12">
            Perks & Benefits
          </h2>
          <Card className="p-8">
            <div className="grid md:grid-cols-2 gap-4">
              {perks.map((perk) => (
                <div key={perk} className="flex items-center gap-3">
                  <Coffee className="h-5 w-5 text-secondary-500" />
                  <span className="text-gray-700">{perk}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* Open Positions */}
      <section id="openings" className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-gray-900 text-center mb-4">
            Open Positions
          </h2>
          <p className="text-center text-gray-600 mb-12">
            Find a role that fits your skills and interests
          </p>

          <div className="space-y-4">
            {openings.map((job) => (
              <Card key={job.title} hover className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4" />
                        {job.department}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {job.location}
                      </span>
                      <Badge variant="outline">{job.type}</Badge>
                    </div>
                  </div>
                  <Button>Apply Now</Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* No Fit */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-display font-bold text-gray-900">
            Don't see a fit?
          </h2>
          <p className="mt-4 text-gray-600">
            We're always looking for talented people. Send us your resume and we'll 
            keep you in mind for future opportunities.
          </p>
          <Link href="/contact">
            <Button variant="outline" className="mt-6">Get in Touch</Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

