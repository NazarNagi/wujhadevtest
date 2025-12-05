import Link from 'next/link';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        {/* 404 Illustration */}
        <div className="relative mb-8">
          <div className="text-[180px] font-display font-bold text-primary-100 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full bg-primary-600 flex items-center justify-center">
              <span className="text-white font-bold text-5xl">و</span>
            </div>
          </div>
        </div>

        <h1 className="text-3xl font-display font-bold text-gray-900 mb-4">
          Page Not Found
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Oops! The page you're looking for doesn't exist or has been moved. 
          Let's get you back on track to discover Saudi Arabia.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button size="lg" leftIcon={<Home className="h-5 w-5" />}>
              Go Home
            </Button>
          </Link>
          <Link href="/trips">
            <Button 
              size="lg" 
              variant="outline" 
              leftIcon={<Search className="h-5 w-5" />}
            >
              Browse Trips
            </Button>
          </Link>
        </div>

        <p className="mt-8 text-sm text-gray-500">
          Need help?{' '}
          <Link href="/contact" className="text-primary-600 hover:text-primary-700">
            Contact Support
          </Link>
        </p>
      </div>
    </div>
  );
}

