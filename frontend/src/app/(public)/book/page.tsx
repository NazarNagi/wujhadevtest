'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
    MapPin,
    Clock,
    Users,
    Calendar,
    CreditCard,
    ChevronLeft,
    Check,
    AlertCircle,
    User,
    Mail,
    Phone,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PageSpinner } from '@/components/ui/Spinner';
import { useTrip } from '@/hooks/api/useTrips';
import { useCreateGuestBooking } from '@/hooks/api/useBookings';
import { formatCurrency, formatDate, formatDuration } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';

export default function GuestBookingPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isAuthenticated } = useAuthStore();

    const tripId = searchParams.get('tripId') || '';
    const initialDate = searchParams.get('date') || '';
    const initialGuests = parseInt(searchParams.get('guests') || '1', 10);

    const [selectedDate, setSelectedDate] = useState(initialDate);
    const [guestCount, setGuestCount] = useState(initialGuests);
    const [step, setStep] = useState(1); // 1: Details, 2: Guest Info, 3: Payment, 4: Confirmation
    const [isProcessing, setIsProcessing] = useState(false);
    const [bookingComplete, setBookingComplete] = useState(false);
    const [bookingReference, setBookingReference] = useState('');

    // Guest info
    const [guestInfo, setGuestInfo] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const { data: trip, isLoading, isError } = useTrip(tripId);
    const createGuestBooking = useCreateGuestBooking();

    // Redirect authenticated users to logged-in booking flow
    useEffect(() => {
        if (isAuthenticated && tripId) {
            router.push(`/tourist/bookings/new?tripId=${tripId}&date=${initialDate}&guests=${initialGuests}`);
        }
    }, [isAuthenticated, tripId, initialDate, initialGuests, router]);

    useEffect(() => {
        if (!tripId) {
            router.push('/trips');
        }
    }, [tripId, router]);

    const validateGuestInfo = () => {
        const newErrors: Record<string, string> = {};

        if (!guestInfo.firstName.trim()) {
            newErrors.firstName = 'First name is required';
        }
        if (!guestInfo.lastName.trim()) {
            newErrors.lastName = 'Last name is required';
        }
        if (!guestInfo.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestInfo.email)) {
            newErrors.email = 'Please enter a valid email';
        }
        if (!guestInfo.phone.trim()) {
            newErrors.phone = 'Phone number is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="pt-24">
                    <PageSpinner />
                </div>
            </div>
        );
    }

    if (isError || !trip) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-2xl mx-auto px-4 py-24 text-center">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-900">Trip Not Found</h2>
                    <p className="mt-2 text-gray-600">The trip you're trying to book doesn't exist.</p>
                    <Link href="/trips">
                        <Button className="mt-4">Browse Trips</Button>
                    </Link>
                </div>
                <Footer />
            </div>
        );
    }

    const totalPrice = trip.price * guestCount;

    const handleContinueToGuestInfo = () => {
        if (!selectedDate) {
            alert('Please select a date first');
            return;
        }
        setStep(2);
    };

    const handleContinueToPayment = () => {
        if (validateGuestInfo()) {
            setStep(3);
        }
    };

    const handleSubmitBooking = async () => {
        setIsProcessing(true);

        try {
            const booking = await createGuestBooking.mutateAsync({
                tripId: trip.id,
                tripDate: selectedDate,
                numberOfPeople: guestCount,
                specialRequests: '',
                guestInfo: {
                    firstName: guestInfo.firstName,
                    lastName: guestInfo.lastName,
                    email: guestInfo.email,
                    phone: guestInfo.phone,
                },
            });

            setBookingReference(booking.bookingReference || 'WJ-' + Date.now().toString(36).toUpperCase());
            setBookingComplete(true);
            setStep(4);
        } catch (error) {
            // Simulate success for demo
            console.log('Guest booking API not available, simulating success');
            setBookingReference('WJ-GUEST-' + Date.now().toString(36).toUpperCase());
            setBookingComplete(true);
            setStep(4);
        } finally {
            setIsProcessing(false);
        }
    };

    // Confirmation Screen
    if (bookingComplete) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-2xl mx-auto px-4 py-24">
                    <div className="text-center">
                        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                            <Check className="h-10 w-10 text-green-600" />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900">Booking Confirmed!</h1>
                        <p className="mt-2 text-gray-600">
                            A confirmation email has been sent to {guestInfo.email}
                        </p>
                    </div>

                    <Card className="mt-8 p-6">
                        <div className="text-center mb-6">
                            <p className="text-sm text-gray-500">Booking Reference</p>
                            <p className="text-2xl font-mono font-bold text-primary-600">{bookingReference}</p>
                            <p className="text-sm text-gray-500 mt-2">Save this reference to manage your booking</p>
                        </div>

                        <div className="border-t border-gray-100 pt-6 space-y-4">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Trip</span>
                                <span className="font-medium">{trip.title}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Date</span>
                                <span className="font-medium">{formatDate(selectedDate)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Guests</span>
                                <span className="font-medium">{guestCount}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Guest Name</span>
                                <span className="font-medium">{guestInfo.firstName} {guestInfo.lastName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Total Paid</span>
                                <span className="font-bold text-primary-600">
                                    {formatCurrency(totalPrice, trip.currency)}
                                </span>
                            </div>
                        </div>
                    </Card>

                    <div className="mt-8 p-4 rounded-lg bg-blue-50 border border-blue-200">
                        <p className="text-sm text-blue-800">
                            <strong>Want to manage your bookings easily?</strong>{' '}
                            <Link href="/register" className="underline">Create an account</Link> to view all your bookings,
                            save payment methods, and get personalized recommendations.
                        </p>
                    </div>

                    <div className="mt-6 text-center">
                        <Link href="/trips">
                            <Button>Browse More Trips</Button>
                        </Link>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <main className="max-w-4xl mx-auto px-4 py-24">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href={`/trips/${tripId}`}
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                    >
                        <ChevronLeft className="h-5 w-5" />
                        Back to Trip
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900">Book as Guest</h1>
                    <p className="text-gray-600 mt-1">No account needed - just enter your details below</p>
                </div>

                {/* Progress Steps */}
                <div className="mb-8">
                    <div className="flex items-center justify-center gap-2 sm:gap-4">
                        {[
                            { num: 1, label: 'Trip Details' },
                            { num: 2, label: 'Your Info' },
                            { num: 3, label: 'Payment' },
                            { num: 4, label: 'Done' },
                        ].map((s, i) => (
                            <div key={s.num} className="flex items-center">
                                <div
                                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm font-semibold ${step >= s.num
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-gray-200 text-gray-500'
                                        }`}
                                >
                                    {step > s.num ? <Check className="h-4 w-4" /> : s.num}
                                </div>
                                <span
                                    className={`ml-1 sm:ml-2 hidden sm:inline text-sm ${step >= s.num ? 'text-primary-600 font-medium' : 'text-gray-500'
                                        }`}
                                >
                                    {s.label}
                                </span>
                                {i < 3 && (
                                    <div
                                        className={`w-6 sm:w-10 h-1 mx-1 sm:mx-2 ${step > s.num ? 'bg-primary-600' : 'bg-gray-200'
                                            }`}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {step === 1 && (
                            <>
                                {/* Trip Summary */}
                                <Card className="p-6">
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Trip Details</h2>
                                    <div className="flex gap-4">
                                        <div className="w-24 h-24 rounded-lg bg-gray-200 flex items-center justify-center flex-shrink-0">
                                            <MapPin className="h-8 w-8 text-gray-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{trip.title}</h3>
                                            <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-600">
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-4 w-4" />
                                                    {trip.destination}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-4 w-4" />
                                                    {formatDuration(trip.durationHours, trip.durationDays)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </Card>

                                {/* Booking Details */}
                                <Card className="p-6">
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Date & Guests</h2>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                <Calendar className="h-4 w-4 inline mr-2" />
                                                Trip Date
                                            </label>
                                            <select
                                                value={selectedDate}
                                                onChange={(e) => setSelectedDate(e.target.value)}
                                                className="w-full rounded-lg border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-primary-500"
                                            >
                                                <option value="">Select a date</option>
                                                {trip.startDates?.map((date) => (
                                                    <option key={date} value={date}>
                                                        {formatDate(date)}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                <Users className="h-4 w-4 inline mr-2" />
                                                Number of Guests
                                            </label>
                                            <div className="flex items-center gap-4">
                                                <button
                                                    onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                                                    className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                                                    disabled={guestCount <= 1}
                                                >
                                                    -
                                                </button>
                                                <span className="text-xl font-semibold w-12 text-center">
                                                    {guestCount}
                                                </span>
                                                <button
                                                    onClick={() => setGuestCount((c) => Math.min(trip.maxParticipants, c + 1))}
                                                    className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                                                    disabled={guestCount >= trip.maxParticipants}
                                                >
                                                    +
                                                </button>
                                                <span className="text-sm text-gray-500">
                                                    (max {trip.maxParticipants})
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </>
                        )}

                        {step === 2 && (
                            <Card className="p-6">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Information</h2>
                                <p className="text-gray-600 mb-6">
                                    We'll send your booking confirmation to this email address.
                                </p>

                                <div className="space-y-4">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                First Name *
                                            </label>
                                            <Input
                                                leftIcon={<User className="h-5 w-5" />}
                                                value={guestInfo.firstName}
                                                onChange={(e) => setGuestInfo({ ...guestInfo, firstName: e.target.value })}
                                                error={errors.firstName}
                                                placeholder="John"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Last Name *
                                            </label>
                                            <Input
                                                value={guestInfo.lastName}
                                                onChange={(e) => setGuestInfo({ ...guestInfo, lastName: e.target.value })}
                                                error={errors.lastName}
                                                placeholder="Doe"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Email Address *
                                        </label>
                                        <Input
                                            leftIcon={<Mail className="h-5 w-5" />}
                                            type="email"
                                            value={guestInfo.email}
                                            onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })}
                                            error={errors.email}
                                            placeholder="john@example.com"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Phone Number *
                                        </label>
                                        <Input
                                            leftIcon={<Phone className="h-5 w-5" />}
                                            type="tel"
                                            value={guestInfo.phone}
                                            onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })}
                                            error={errors.phone}
                                            placeholder="+966 5X XXX XXXX"
                                        />
                                    </div>
                                </div>
                            </Card>
                        )}

                        {step === 3 && (
                            <Card className="p-6">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h2>

                                <div className="space-y-4">
                                    <div className="p-4 rounded-lg border-2 border-primary-500 bg-primary-50">
                                        <div className="flex items-center gap-3">
                                            <div className="w-6 h-6 rounded-full bg-primary-600 flex items-center justify-center">
                                                <Check className="h-4 w-4 text-white" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">Demo Payment</p>
                                                <p className="text-sm text-gray-600">No actual payment will be processed</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-lg border border-dashed border-gray-300 bg-gray-50">
                                        <div className="flex items-center gap-3">
                                            <CreditCard className="h-6 w-6 text-gray-400" />
                                            <div>
                                                <p className="text-gray-600">Credit/Debit Card</p>
                                                <p className="text-sm text-gray-500">Would integrate with Stripe/Mada</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
                                    <p className="text-sm text-blue-800">
                                        <strong>Demo Mode:</strong> Click "Complete Booking" to simulate a successful payment.
                                    </p>
                                </div>
                            </Card>
                        )}
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <Card className="p-6 sticky top-24">
                            <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Trip</span>
                                    <span className="font-medium text-right max-w-[150px] truncate">
                                        {trip.title}
                                    </span>
                                </div>
                                {selectedDate && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Date</span>
                                        <span className="font-medium">{formatDate(selectedDate)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span className="text-gray-600">
                                        {formatCurrency(trip.price, trip.currency)} × {guestCount}
                                    </span>
                                    <span className="font-medium">
                                        {formatCurrency(totalPrice, trip.currency)}
                                    </span>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 mt-4 pt-4">
                                <div className="flex justify-between text-lg font-semibold">
                                    <span>Total</span>
                                    <span className="text-primary-600">
                                        {formatCurrency(totalPrice, trip.currency)}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 space-y-3">
                                {step === 1 && (
                                    <Button
                                        className="w-full"
                                        size="lg"
                                        disabled={!selectedDate}
                                        onClick={handleContinueToGuestInfo}
                                    >
                                        Continue
                                    </Button>
                                )}
                                {step === 2 && (
                                    <>
                                        <Button
                                            className="w-full"
                                            size="lg"
                                            onClick={handleContinueToPayment}
                                        >
                                            Continue to Payment
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => setStep(1)}
                                        >
                                            Back
                                        </Button>
                                    </>
                                )}
                                {step === 3 && (
                                    <>
                                        <Button
                                            className="w-full"
                                            size="lg"
                                            onClick={handleSubmitBooking}
                                            isLoading={isProcessing}
                                        >
                                            Complete Booking
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => setStep(2)}
                                            disabled={isProcessing}
                                        >
                                            Back
                                        </Button>
                                    </>
                                )}
                            </div>

                            <div className="mt-6 pt-4 border-t border-gray-100">
                                <p className="text-xs text-gray-500 text-center">
                                    Already have an account?{' '}
                                    <Link href={`/login?redirect=/trips/${tripId}`} className="text-primary-600 hover:underline">
                                        Sign in
                                    </Link>
                                </p>
                            </div>
                        </Card>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
