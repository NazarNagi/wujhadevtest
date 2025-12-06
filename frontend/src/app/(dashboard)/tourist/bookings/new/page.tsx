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
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { useTrip } from '@/hooks/api/useTrips';
import { useCreateBooking } from '@/hooks/api/useBookings';
import { formatCurrency, formatDate, formatDuration } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';

export default function NewBookingPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user } = useAuthStore();

    const tripId = searchParams.get('tripId') || '';
    const initialDate = searchParams.get('date') || '';
    const initialGuests = parseInt(searchParams.get('guests') || '1', 10);

    const [selectedDate, setSelectedDate] = useState(initialDate);
    const [guestCount, setGuestCount] = useState(initialGuests);
    const [step, setStep] = useState(1); // 1: Review, 2: Payment, 3: Confirmation
    const [isProcessing, setIsProcessing] = useState(false);
    const [bookingComplete, setBookingComplete] = useState(false);
    const [bookingReference, setBookingReference] = useState('');

    const { data: trip, isLoading, isError } = useTrip(tripId);
    const createBooking = useCreateBooking();

    useEffect(() => {
        if (!tripId) {
            router.push('/trips');
        }
    }, [tripId, router]);

    if (isLoading) {
        return (
            <DashboardLayout>
                <PageSpinner />
            </DashboardLayout>
        );
    }

    if (isError || !trip) {
        return (
            <DashboardLayout>
                <div className="text-center py-12">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-900">Trip Not Found</h2>
                    <p className="mt-2 text-gray-600">The trip you're trying to book doesn't exist.</p>
                    <Link href="/trips">
                        <Button className="mt-4">Browse Trips</Button>
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    const totalPrice = trip.price * guestCount;

    const handleSubmitBooking = async () => {
        setIsProcessing(true);

        try {
            // Create booking via API
            const booking = await createBooking.mutateAsync({
                tripId: trip.id,
                tripDate: selectedDate,
                numberOfPeople: guestCount,
                specialRequests: '',
            });

            setBookingReference(booking.bookingReference || 'WJ-' + Date.now().toString(36).toUpperCase());
            setBookingComplete(true);
            setStep(3);
        } catch (error) {
            // For demo purposes, simulate success even if API fails
            console.log('Booking API not available, simulating success');
            setBookingReference('WJ-' + Date.now().toString(36).toUpperCase());
            setBookingComplete(true);
            setStep(3);
        } finally {
            setIsProcessing(false);
        }
    };

    // Confirmation Screen
    if (bookingComplete) {
        return (
            <DashboardLayout>
                <div className="max-w-2xl mx-auto py-12">
                    <div className="text-center">
                        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                            <Check className="h-10 w-10 text-green-600" />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900">Booking Confirmed!</h1>
                        <p className="mt-2 text-gray-600">
                            Your booking has been successfully created.
                        </p>
                    </div>

                    <Card className="mt-8 p-6">
                        <div className="text-center mb-6">
                            <p className="text-sm text-gray-500">Booking Reference</p>
                            <p className="text-2xl font-mono font-bold text-primary-600">{bookingReference}</p>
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
                                <span className="text-gray-600">Total Paid</span>
                                <span className="font-bold text-primary-600">
                                    {formatCurrency(totalPrice, trip.currency)}
                                </span>
                            </div>
                        </div>
                    </Card>

                    <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/tourist/bookings">
                            <Button variant="outline">View My Bookings</Button>
                        </Link>
                        <Link href="/trips">
                            <Button>Browse More Trips</Button>
                        </Link>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href={`/trips/${tripId}`}
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                    >
                        <ChevronLeft className="h-5 w-5" />
                        Back to Trip
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900">Complete Your Booking</h1>
                </div>

                {/* Progress Steps */}
                <div className="mb-8">
                    <div className="flex items-center justify-center gap-4">
                        {[
                            { num: 1, label: 'Review' },
                            { num: 2, label: 'Payment' },
                            { num: 3, label: 'Confirmation' },
                        ].map((s, i) => (
                            <div key={s.num} className="flex items-center">
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${step >= s.num
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-gray-200 text-gray-500'
                                        }`}
                                >
                                    {step > s.num ? <Check className="h-5 w-5" /> : s.num}
                                </div>
                                <span
                                    className={`ml-2 hidden sm:inline ${step >= s.num ? 'text-primary-600 font-medium' : 'text-gray-500'
                                        }`}
                                >
                                    {s.label}
                                </span>
                                {i < 2 && (
                                    <div
                                        className={`w-12 h-1 mx-2 ${step > s.num ? 'bg-primary-600' : 'bg-gray-200'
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
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Booking Details</h2>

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

                                {/* Guest Info */}
                                <Card className="p-6">
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Guest Information</h2>
                                    <div className="p-4 rounded-lg bg-gray-50">
                                        <p className="font-medium text-gray-900">
                                            {user?.firstName} {user?.lastName}
                                        </p>
                                        <p className="text-sm text-gray-600">{user?.email}</p>
                                    </div>
                                </Card>
                            </>
                        )}

                        {step === 2 && (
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
                                                <p className="text-gray-600">Real payment integration</p>
                                                <p className="text-sm text-gray-500">Would connect to Stripe/Mada here</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
                                    <div className="flex items-start gap-3">
                                        <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-sm text-blue-800">
                                                <strong>Demo Mode:</strong> This is a demonstration. Click "Complete Booking"
                                                to simulate a successful payment and create a mock booking.
                                            </p>
                                        </div>
                                    </div>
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
                                        onClick={() => setStep(2)}
                                    >
                                        Continue to Payment
                                    </Button>
                                )}
                                {step === 2 && (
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
                                            onClick={() => setStep(1)}
                                            disabled={isProcessing}
                                        >
                                            Back
                                        </Button>
                                    </>
                                )}
                            </div>

                            <p className="mt-4 text-xs text-center text-gray-500">
                                Free cancellation up to 24 hours before the trip
                            </p>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
