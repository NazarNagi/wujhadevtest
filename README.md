# Wujha Trip - Tourism App for KSA

A tourism application supporting tourists and guides in Saudi Arabia. This phase implements the foundational architecture and complete Tourist actor functionality.

## Tech Stack

- **Backend**: Node.js + TypeScript
- **Framework**: Express.js (ready for API layer)
- **Mock Data**: In-memory store + Faker.js patterns
- **Testing**: Jest

## Project Structure

```
wujhadevtest/
├── src/
│   ├── models/              # Domain models/entities
│   │   ├── User.ts
│   │   ├── Tourist.ts
│   │   ├── Guide.ts
│   │   ├── Trip.ts
│   │   ├── Booking.ts
│   │   ├── CustomGuideBooking.ts
│   │   ├── Payment.ts
│   │   ├── Invoice.ts
│   │   ├── Ticket.ts
│   │   ├── Review.ts
│   │   ├── PaymentMethod.ts
│   │   ├── Notification.ts
│   │   └── index.ts
│   ├── services/            # Business logic functions
│   │   ├── tourist/
│   │   │   ├── authService.ts
│   │   │   ├── profileService.ts
│   │   │   ├── tripDiscoveryService.ts
│   │   │   ├── bookingService.ts
│   │   │   ├── guestBookingService.ts
│   │   │   ├── customGuideBookingService.ts
│   │   │   ├── paymentService.ts
│   │   │   ├── invoiceService.ts
│   │   │   ├── ticketService.ts
│   │   │   ├── reviewService.ts
│   │   │   ├── wishlistService.ts
│   │   │   ├── notificationService.ts
│   │   │   └── index.ts
│   │   └── shared/
│   │       ├── emailService.ts
│   │       ├── qrCodeService.ts
│   │       ├── pdfService.ts
│   │       ├── validationService.ts
│   │       └── index.ts
│   ├── repositories/        # Data access layer (mock)
│   │   └── mockData/
│   │       ├── tourists.ts
│   │       ├── trips.ts
│   │       ├── guides.ts
│   │       ├── bookings.ts
│   │       ├── stores.ts
│   │       └── index.ts
│   ├── types/               # TypeScript interfaces and types
│   │   ├── dto/
│   │   ├── enums/
│   │   └── index.ts
│   ├── utils/               # Helper functions
│   │   ├── generators.ts
│   │   ├── validators.ts
│   │   ├── formatters.ts
│   │   └── index.ts
│   ├── config/
│   │   └── constants.ts
│   └── index.ts
├── tests/
│   ├── services/
│   └── utils/
├── package.json
├── tsconfig.json
└── jest.config.js
```

## Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Type checking
npm run lint
```

## Features

### Phase 1: Domain Models

All core domain models are implemented:

- **User** - Base entity for Tourist & Guide
- **Tourist** - Extended user with tourist-specific fields
- **Guide** - Extended user with guide-specific fields (prepared for Phase 3)
- **Trip** - Trip listings with itineraries, pricing, and availability
- **Booking** - Trip bookings for both guests and registered tourists
- **CustomGuideBooking** - Hourly guide bookings (registered only)
- **Payment** - Payment records with multiple payment methods
- **Invoice** - Generated invoices for completed payments
- **Ticket** - E-tickets with QR codes
- **Review** - Tourist reviews for trips and guides
- **PaymentMethod** - Saved payment methods for registered tourists
- **Notification** - User notifications

### Phase 2: Tourist Services

#### Authentication & Profile (Registered Only)

```typescript
// Auth Functions
registerTourist(data: RegisterDTO): Promise<Tourist>
loginTourist(email: string, password: string): Promise<AuthResult>
logoutTourist(touristId: string): Promise<void>
forgotPassword(email: string): Promise<void>
resetPassword(token: string, newPassword: string): Promise<void>
verifyEmail(token: string): Promise<void>

// Profile Functions
getTouristProfile(touristId: string): Promise<Tourist>
updateTouristProfile(touristId: string, data: UpdateProfileDTO): Promise<Tourist>
changePassword(touristId: string, oldPassword: string, newPassword: string): Promise<void>
deleteAccount(touristId: string): Promise<void>
```

#### Trip Discovery (Guest + Registered)

```typescript
searchTrips(filters: TripSearchFilters): Promise<PaginatedResult<Trip>>
getTripDetails(tripId: string): Promise<TripDetails>
getTripsByDestination(destination: string): Promise<Trip[]>
getTripsByGuide(guideId: string): Promise<Trip[]>
getPopularTrips(limit: number): Promise<Trip[]>
getUpcomingTrips(limit: number): Promise<Trip[]>
filterTrips(filters: TripFilters): Promise<Trip[]>
```

#### Guest Booking (No Account Required)

```typescript
createGuestBooking(data: CreateGuestBookingDTO): Promise<{ booking: Booking, paymentIntent: PaymentIntent }>
processGuestPayment(bookingId: string, paymentData: PaymentDTO): Promise<PaymentResult>
getBookingByReference(reference: string, email: string): Promise<BookingDetails>
```

#### Registered Tourist Booking

```typescript
createBooking(touristId: string, data: CreateBookingDTO): Promise<Booking>
getMyBookings(touristId: string, filters?: BookingFilters): Promise<Booking[]>
getBookingDetails(touristId: string, bookingId: string): Promise<BookingDetails>
cancelBooking(touristId: string, bookingId: string, reason?: string): Promise<CancellationResult>
rescheduleBooking(touristId: string, bookingId: string, newDate: Date): Promise<Booking>
```

#### Custom Guide Booking (Registered Only)

```typescript
getGuideAvailability(guideId: string, date: Date): Promise<AvailableSlots>
createCustomGuideBooking(touristId: string, data: CreateCustomGuideBookingDTO): Promise<CustomGuideBooking>
calculateCustomBookingPrice(guideId: string, hours: number): Promise<PriceBreakdown>
```

#### Payment Processing

```typescript
processPayment(bookingId: string, paymentData: PaymentDTO): Promise<PaymentResult>
addPaymentMethod(touristId: string, data: PaymentMethodDTO): Promise<PaymentMethod>
getPaymentMethods(touristId: string): Promise<PaymentMethod[]>
removePaymentMethod(touristId: string, paymentMethodId: string): Promise<void>
setDefaultPaymentMethod(touristId: string, paymentMethodId: string): Promise<void>
payWithSavedMethod(touristId: string, bookingId: string, paymentMethodId: string): Promise<PaymentResult>
requestRefund(bookingId: string, reason: string): Promise<RefundRequest>
```

#### Invoice & Ticket Management

```typescript
generateInvoice(paymentId: string): Promise<Invoice>
getInvoice(invoiceNumber: string): Promise<Invoice>
downloadInvoicePDF(invoiceNumber: string): Promise<Buffer>
emailInvoice(invoiceNumber: string, email: string): Promise<void>

generateTicket(bookingId: string): Promise<Ticket>
getTicket(ticketNumber: string): Promise<Ticket>
downloadTicketPDF(ticketNumber: string): Promise<Buffer>
emailTicket(ticketNumber: string, email: string): Promise<void>
validateTicketQR(qrCode: string): Promise<TicketValidation>
getMyTickets(touristId: string): Promise<Ticket[]>
```

#### Review System (Registered Only)

```typescript
createReview(touristId: string, data: CreateReviewDTO): Promise<Review>
updateReview(touristId: string, reviewId: string, data: UpdateReviewDTO): Promise<Review>
deleteReview(touristId: string, reviewId: string): Promise<void>
getMyReviews(touristId: string): Promise<Review[]>
getTripReviews(tripId: string): Promise<PaginatedResult<Review>>
getGuideReviews(guideId: string): Promise<PaginatedResult<Review>>
```

#### Wishlist (Registered Only)

```typescript
addToWishlist(touristId: string, tripId: string): Promise<void>
removeFromWishlist(touristId: string, tripId: string): Promise<void>
getWishlist(touristId: string): Promise<Trip[]>
isInWishlist(touristId: string, tripId: string): Promise<boolean>
```

#### Notifications (Registered Only)

```typescript
getNotifications(touristId: string, filters?: NotificationFilters): Promise<Notification[]>
markAsRead(touristId: string, notificationId: string): Promise<void>
markAllAsRead(touristId: string): Promise<void>
getUnreadCount(touristId: string): Promise<number>
updateNotificationPreferences(touristId: string, preferences: NotificationPreferences): Promise<void>
```

## Mock Data

The application includes comprehensive mock data:

- **11 Trips** across various KSA destinations:
  - AlUla Heritage Discovery
  - Jeddah Food Safari
  - Empty Quarter Desert Adventure
  - Diriyah: Birthplace of Saudi Arabia
  - Family Fun in Riyadh
  - Luxury Red Sea Yacht Experience
  - Abha Mountain Hiking
  - Taif Rose Festival Tour
  - Dammam Corniche & Markets
  - NEOM Preview Experience
  - Medina Historical Walk

- **5 Guides** with different specialties
- **4 Sample Tourists** with various profiles
- **Sample Bookings** in various states (pending, confirmed, cancelled, completed)
- **Sample Reviews and Ratings**
- **Sample Notifications**

## Business Rules

### Tourist Access Levels

1. **Guest Tourist (No Account)**:
   - Browse/search trips
   - View trip details
   - Book trips (like flight tickets)
   - Pay for bookings
   - Receive invoice and ticket after payment

2. **Registered Tourist (With Account)**:
   - All guest abilities PLUS:
   - Profile management
   - Book guides for custom trips (hourly rate)
   - Manage bookings (view history, cancel, reschedule)
   - Save payment methods
   - Write and manage reviews
   - Wishlist/favorites
   - View all tickets and booking history
   - Notifications

### Booking Rules

- Maximum 20 people per booking
- Free cancellation up to 24 hours before trip
- 20% cancellation fee after free cancellation window
- Cannot book more than 365 days in advance

### Custom Guide Booking

- Minimum 2 hours required
- Maximum 12 hours per booking
- 10% service fee
- 15% tax

## Currency

The primary currency is SAR (Saudi Riyal), with support for USD.

## License

ISC