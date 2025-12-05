'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Send,
  CheckCircle,
  Clock,
  Instagram,
  Twitter,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  subject: z.string().min(5, 'Subject is required'),
  message: z.string().min(20, 'Message must be at least 20 characters'),
});

type ContactForm = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactForm) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSubmitted(true);
    reset();
  };

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Get in Touch
          </h1>
          <p className="mt-4 text-xl text-primary-200">
            Have questions? We'd love to hear from you.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <div className="lg:col-span-1 space-y-8">
              {/* Contact Cards */}
              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary-100">
                    <Mail className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Email Us</h3>
                    <p className="text-gray-600 mt-1">support@wujha.com</p>
                    <p className="text-gray-600">partners@wujha.com</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary-100">
                    <Phone className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Call Us</h3>
                    <p className="text-gray-600 mt-1">+966 11 000 0000</p>
                    <p className="text-sm text-gray-500">Sun-Thu, 9am-6pm (AST)</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary-100">
                    <MapPin className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Visit Us</h3>
                    <p className="text-gray-600 mt-1">
                      King Fahd Road<br />
                      Riyadh, Saudi Arabia
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary-100">
                    <Clock className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Response Time</h3>
                    <p className="text-gray-600 mt-1">
                      We typically respond within 24 hours
                    </p>
                  </div>
                </div>
              </Card>

              {/* Social Links */}
              <div className="pt-6">
                <h3 className="font-semibold text-gray-900 mb-4">Follow Us</h3>
                <div className="flex gap-4">
                  <a
                    href="#"
                    className="p-3 rounded-lg bg-gray-100 text-gray-600 hover:bg-primary-100 hover:text-primary-600 transition-colors"
                  >
                    <Instagram className="h-5 w-5" />
                  </a>
                  <a
                    href="#"
                    className="p-3 rounded-lg bg-gray-100 text-gray-600 hover:bg-primary-100 hover:text-primary-600 transition-colors"
                  >
                    <Twitter className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card className="p-8">
                {submitted ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <h2 className="mt-6 text-2xl font-bold text-gray-900">
                      Message Sent!
                    </h2>
                    <p className="mt-4 text-gray-600">
                      Thank you for reaching out. We'll get back to you within 24 hours.
                    </p>
                    <Button
                      variant="outline"
                      className="mt-6"
                      onClick={() => setSubmitted(false)}
                    >
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900">
                        Send Us a Message
                      </h2>
                      <p className="mt-2 text-gray-600">
                        Fill out the form below and we'll get back to you as soon as possible.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="form-group">
                          <label className="form-label">Your Name *</label>
                          <Input
                            placeholder="John Doe"
                            error={errors.name?.message}
                            {...register('name')}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Email Address *</label>
                          <Input
                            type="email"
                            placeholder="you@example.com"
                            error={errors.email?.message}
                            {...register('email')}
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Subject *</label>
                        <Input
                          placeholder="How can we help?"
                          error={errors.subject?.message}
                          {...register('subject')}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Message *</label>
                        <textarea
                          className="w-full rounded-lg border border-gray-200 px-4 py-3 min-h-[150px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Tell us more about your inquiry..."
                          {...register('message')}
                        />
                        {errors.message && (
                          <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        isLoading={isSubmitting}
                        leftIcon={<Send className="h-5 w-5" />}
                      >
                        Send Message
                      </Button>
                    </form>
                  </>
                )}
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ CTA */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <MessageCircle className="h-12 w-12 mx-auto text-primary-600" />
          <h2 className="mt-6 text-2xl font-display font-bold text-gray-900">
            Looking for Quick Answers?
          </h2>
          <p className="mt-4 text-gray-600">
            Check out our frequently asked questions for instant answers to common queries.
          </p>
          <Button variant="outline" className="mt-6">
            View FAQs
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}

