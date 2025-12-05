import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Privacy Policy
          </h1>
          <p className="mt-4 text-xl text-primary-200">
            Last updated: December 1, 2024
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4">
          <div className="prose prose-lg max-w-none">
            <Card className="p-8 mb-8">
              <p className="text-gray-600">
                At Wujha, we take your privacy seriously. This Privacy Policy explains how we collect, 
                use, disclose, and safeguard your information when you use our platform.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              1. Information We Collect
            </h2>
            <Card className="p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Personal Information</h3>
              <p className="text-gray-600 mb-4">
                We collect information you provide directly to us, including:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Name, email address, and phone number</li>
                <li>Profile information (bio, photo, languages spoken)</li>
                <li>Payment information (processed securely by our payment providers)</li>
                <li>Communication preferences</li>
                <li>Any other information you choose to provide</li>
              </ul>
            </Card>

            <Card className="p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Automatically Collected Information</h3>
              <p className="text-gray-600 mb-4">
                When you use our platform, we automatically collect:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Device information (type, operating system, browser)</li>
                <li>Usage data (pages visited, features used, time spent)</li>
                <li>Location data (with your consent)</li>
                <li>Cookies and similar tracking technologies</li>
              </ul>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              2. How We Use Your Information
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600 mb-4">We use the information we collect to:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Provide, maintain, and improve our services</li>
                <li>Process transactions and send related information</li>
                <li>Send promotional communications (with your consent)</li>
                <li>Respond to your comments and questions</li>
                <li>Monitor and analyze usage patterns and trends</li>
                <li>Detect, prevent, and address fraud and security issues</li>
                <li>Comply with legal obligations</li>
              </ul>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              3. Information Sharing
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600 mb-4">
                We may share your information in the following circumstances:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li><strong>With Guides/Travelers:</strong> To facilitate bookings and communication</li>
                <li><strong>Service Providers:</strong> Third parties who perform services on our behalf</li>
                <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
                <li><strong>Business Transfers:</strong> In connection with a merger or acquisition</li>
              </ul>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              4. Data Security
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                We implement appropriate technical and organizational measures to protect your 
                personal information against unauthorized access, alteration, disclosure, or 
                destruction. However, no method of transmission over the Internet is 100% secure.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              5. Your Rights
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600 mb-4">You have the right to:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Access your personal information</li>
                <li>Correct inaccurate or incomplete data</li>
                <li>Request deletion of your data</li>
                <li>Opt out of marketing communications</li>
                <li>Export your data in a portable format</li>
                <li>Withdraw consent where applicable</li>
              </ul>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              6. Cookies
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                We use cookies and similar technologies to enhance your experience, analyze usage, 
                and deliver personalized content. You can manage your cookie preferences through 
                your browser settings.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              7. Children's Privacy
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                Our services are not intended for users under 18 years of age. We do not knowingly 
                collect personal information from children.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              8. International Data Transfers
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                Your information may be transferred to and processed in countries other than Saudi 
                Arabia. We ensure appropriate safeguards are in place to protect your data.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              9. Changes to This Policy
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                We may update this Privacy Policy from time to time. We will notify you of any 
                changes by posting the new policy on this page and updating the "Last updated" date.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              10. Contact Us
            </h2>
            <Card className="p-6">
              <p className="text-gray-600 mb-4">
                If you have questions about this Privacy Policy, please contact us:
              </p>
              <ul className="text-gray-600 space-y-2">
                <li><strong>Email:</strong> privacy@wujha.com</li>
                <li><strong>Address:</strong> King Fahd Road, Riyadh, Saudi Arabia</li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

