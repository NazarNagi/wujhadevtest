import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-primary-900 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
            Terms of Service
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
                Welcome to Wujha. By accessing or using our platform, you agree to be bound 
                by these Terms of Service. Please read them carefully.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              1. Acceptance of Terms
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                By creating an account or using Wujha, you agree to these Terms of Service, 
                our Privacy Policy, and any additional guidelines or rules posted on the platform. 
                If you do not agree, please do not use our services.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              2. Eligibility
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                You must be at least 18 years old to use Wujha. By using our platform, you 
                represent that you meet this requirement and have the legal capacity to enter 
                into these Terms.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              3. Account Registration
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600 mb-4">When creating an account, you agree to:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Provide accurate and complete information</li>
                <li>Maintain and promptly update your information</li>
                <li>Keep your password secure and confidential</li>
                <li>Accept responsibility for all activities under your account</li>
                <li>Notify us immediately of any unauthorized access</li>
              </ul>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              4. Platform Services
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600 mb-4">
                Wujha provides a platform connecting travelers with local guides. We are not 
                a tour operator and do not:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Provide the tours or experiences directly</li>
                <li>Employ the guides listed on our platform</li>
                <li>Guarantee the quality or safety of any experience</li>
              </ul>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              5. Booking and Payments
            </h2>
            <Card className="p-6 mb-6">
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>All bookings are subject to guide availability and confirmation</li>
                <li>Prices are displayed in Saudi Riyals (SAR) unless otherwise stated</li>
                <li>Payment is required at the time of booking</li>
                <li>We may use third-party payment processors</li>
                <li>Cancellations are subject to our Cancellation Policy</li>
              </ul>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              6. User Conduct
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600 mb-4">You agree not to:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Violate any laws or regulations</li>
                <li>Infringe on the rights of others</li>
                <li>Post false, misleading, or fraudulent content</li>
                <li>Harass, threaten, or discriminate against other users</li>
                <li>Attempt to circumvent our platform for direct bookings</li>
                <li>Use the platform for any illegal purpose</li>
                <li>Interfere with the proper functioning of the platform</li>
              </ul>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              7. Guide Responsibilities
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600 mb-4">If you are a Guide, you additionally agree to:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Maintain all required licenses and permits</li>
                <li>Provide accurate descriptions of your services</li>
                <li>Honor all confirmed bookings</li>
                <li>Comply with local laws and regulations</li>
                <li>Maintain appropriate insurance coverage</li>
                <li>Report any incidents or safety concerns</li>
              </ul>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              8. Intellectual Property
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                All content on Wujha, including text, graphics, logos, and software, is our 
                property or licensed to us. You may not copy, modify, or distribute our content 
                without permission. By posting content, you grant us a non-exclusive license 
                to use it on our platform.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              9. Limitation of Liability
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                To the maximum extent permitted by law, Wujha shall not be liable for any 
                indirect, incidental, special, consequential, or punitive damages arising 
                from your use of our platform. Our total liability shall not exceed the 
                amount you paid for the booking in question.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              10. Indemnification
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                You agree to indemnify and hold harmless Wujha and its affiliates from any 
                claims, damages, or expenses arising from your use of the platform, your 
                violation of these Terms, or your violation of any rights of another.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              11. Dispute Resolution
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                Any disputes arising from these Terms shall be resolved through binding 
                arbitration in Riyadh, Saudi Arabia, in accordance with Saudi law. You 
                waive any right to participate in a class action lawsuit.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              12. Termination
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                We may suspend or terminate your account at any time for any reason, including 
                violation of these Terms. Upon termination, your right to use the platform 
                ceases immediately.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              13. Changes to Terms
            </h2>
            <Card className="p-6 mb-6">
              <p className="text-gray-600">
                We reserve the right to modify these Terms at any time. We will notify you 
                of significant changes via email or through the platform. Continued use of 
                Wujha after changes constitutes acceptance of the new Terms.
              </p>
            </Card>

            <h2 className="text-2xl font-display font-bold text-gray-900 mt-8 mb-4">
              14. Contact Information
            </h2>
            <Card className="p-6">
              <p className="text-gray-600 mb-4">
                For questions about these Terms, please contact us:
              </p>
              <ul className="text-gray-600 space-y-2">
                <li><strong>Email:</strong> legal@wujha.com</li>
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

