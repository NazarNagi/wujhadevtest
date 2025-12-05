# Wujha Tourism Platform - API Contract

## Overview

This document provides the complete API contract extracted from the backend controllers, routes, and DTOs.

**Base URL:** `/api`  
**Authentication:** JWT Bearer Token  
**Content-Type:** `application/json`

---

## Response Format

All API responses follow this structure:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}
```

### Error Codes

| Code | Description |
|------|-------------|
| `UNAUTHORIZED` | Not authenticated |
| `FORBIDDEN` | Not authorized for this action |
| `NOT_FOUND` | Resource not found |
| `VALIDATION_ERROR` | Request validation failed |
| `INVALID_CREDENTIALS` | Login credentials invalid |
| `ALREADY_EXISTS` | Resource already exists |
| `INSUFFICIENT_BALANCE` | Not enough balance |
| `BOOKING_NOT_CANCELLABLE` | Booking cannot be cancelled |

---

## Authentication Endpoints

### POST `/api/auth/tourist/register`

Register a new tourist account.

**Auth Required:** No

**Request Body:**
```typescript
{
  email: string;           // Required, valid email
  password: string;        // Required, min 8 characters
  firstName: string;       // Required
  lastName: string;        // Required
  phone: string;           // Required
  nationality?: string;    // Optional
  preferredLanguage?: string; // Optional, default "en"
}
```

**Response:** `201 Created`
```typescript
{
  success: true,
  data: {
    token: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: "tourist";
    }
  }
}
```

---

### POST `/api/auth/tourist/login`

Login as a tourist.

**Auth Required:** No

**Request Body:**
```typescript
{
  email: string;     // Required
  password: string;  // Required
}
```

**Response:** `200 OK`
```typescript
{
  success: true,
  data: {
    token: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: "tourist";
    }
  }
}
```

---

### POST `/api/auth/guide/register`

Register a new guide account.

**Auth Required:** No

**Request Body:**
```typescript
{
  email: string;           // Required
  password: string;        // Required, min 8 characters
  firstName: string;       // Required
  lastName: string;        // Required
  phone: string;           // Required
  bio?: string;            // Optional, 50-2000 chars
  languages?: string[];    // Optional
  specialties?: string[];  // Optional
  hourlyRate?: number;     // Optional, 50-2000 SAR
}
```

**Response:** `201 Created`
```typescript
{
  success: true,
  data: {
    token: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: "guide";
    }
  }
}
```

---

### POST `/api/auth/guide/login`

Login as a guide.

**Auth Required:** No

**Request Body:**
```typescript
{
  email: string;
  password: string;
}
```

**Response:** `200 OK` (Same as tourist login with `role: "guide"`)

---

### POST `/api/auth/admin/login`

Login as an admin.

**Auth Required:** No

**Request Body:**
```typescript
{
  email: string;
  password: string;
}
```

**Response:** `200 OK` (Same format with `role: "admin"`)

---

### POST `/api/auth/logout`

Logout current user.

**Auth Required:** Yes (Any role)

**Response:** `200 OK`
```typescript
{
  success: true,
  data: { message: "Logged out successfully" }
}
```

---

### GET `/api/auth/me`

Get current authenticated user.

**Auth Required:** Yes (Any role)

---

### POST `/api/auth/password-reset/request`

Request a password reset email.

**Auth Required:** No

**Request Body:**
```typescript
{
  email: string; // Required
}
```

**Response:** `200 OK` (always succeeds to avoid email enumeration)
```typescript
{
  success: true,
  data: { message: "If the email exists, a reset link has been sent" }
}
```

---

### POST `/api/auth/password-reset/confirm`

Reset password using a token.

**Auth Required:** No

**Request Body:**
```typescript
{
  token: string;    // Required
  password: string; // Required, min 8 characters
}
```

**Response:** `200 OK`
```typescript
{
  success: true,
  data: { message: "Password reset successfully" }
}
```

---

### POST `/api/auth/verify-email`

Verify email using a token (tourist or guide).

**Auth Required:** No

**Request Body:**
```typescript
{
  token: string; // Required
}
```

**Response:** `200 OK`
```typescript
{
  success: true,
  data: { message: "Email verified successfully" }
}
```

---

### POST `/api/auth/resend-verification`

Resend email verification (tourist or guide).

**Auth Required:** No

**Request Body:**
```typescript
{
  email: string; // Required
}
```

**Response:** `200 OK`
```typescript
{
  success: true,
  data: { message: "Verification email sent" }
}
```

**Response:** `200 OK`
```typescript
{
  success: true,
  data: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: "tourist" | "guide" | "admin";
    // Additional fields based on role
  }
}
```

---

## Trip Endpoints

### GET `/api/trips`

Search and filter trips.

**Auth Required:** No (Public)

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `query` | string | Search in title, description |
| `destination` | string | Filter by destination |
| `priceMin` | number | Minimum price |
| `priceMax` | number | Maximum price |
| `duration` | string | Duration filter |
| `rating` | number | Minimum rating |
| `dateFrom` | ISO date | Start date filter |
| `dateTo` | ISO date | End date filter |
| `language` | string | Language filter |
| `guideId` | UUID | Filter by guide |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10) |

**Response:** `200 OK`
```typescript
{
  success: true,
  data: Trip[],
  meta: {
    page: number;
    limit: number;
    total: number;
  }
}
```

---

### GET `/api/trips/featured`

Get featured/popular trips.

**Auth Required:** No

**Query Parameters:**
| Parameter | Type | Default |
|-----------|------|---------|
| `limit` | number | 10 |

**Response:** `200 OK`
```typescript
{
  success: true,
  data: Trip[]
}
```

---

### GET `/api/trips/destinations`

Get available destinations.

**Auth Required:** No

**Response:** `200 OK`
```typescript
{
  success: true,
  data: string[] // ["Riyadh", "Jeddah", "AlUla", ...]
}
```

---

### GET `/api/trips/:id`

Get trip details by ID.

**Auth Required:** No

**Response:** `200 OK`
```typescript
{
  success: true,
  data: {
    id: string;
    guideId: string;
    title: string;
    description: string;
    destination: string;
    images: string[];
    durationHours: number;
    durationDays?: number;
    maxParticipants: number;
    currentParticipants: number;
    price: number;
    currency: "SAR" | "USD";
    includedServices: string[];
    excludedServices: string[];
    meetingPoint: {
      name: string;
      address: string;
      latitude?: number;
      longitude?: number;
      instructions?: string;
    };
    itinerary: {
      order: number;
      time: string;
      title: string;
      description: string;
      duration: number;
      location?: string;
    }[];
    startDates: Date[];
    status: "DRAFT" | "PUBLISHED" | "CANCELLED";
    rating: number;
    reviewCount: number;
    categories: string[];
    languages: string[];
    guide: {
      id: string;
      firstName: string;
      lastName: string;
      rating: number;
      reviewCount: number;
      profileImage?: string;
      languages: string[];
    };
    recentReviews?: Review[];
  }
}
```

---

### POST `/api/trips`

Create a new trip. (Guide only)

**Auth Required:** Yes (Guide)

**Request Body:**
```typescript
{
  title: string;                // Required, 5-200 chars
  description: string;          // Required, min 50 chars
  destination: string;          // Required
  durationHours: number;        // Required
  durationDays?: number;
  maxParticipants: number;      // Required, min 1
  price: number;                // Required
  currency?: "SAR" | "USD";     // Default: "SAR"
  includedServices: string[];   // Required
  excludedServices: string[];   // Required
  meetingPoint: {
    name: string;
    address: string;
    latitude?: number;
    longitude?: number;
    instructions?: string;
  };
  itinerary?: {
    order: number;
    time: string;
    title: string;
    description: string;
    duration: number;
    location?: string;
  }[];
  startDates?: Date[];
  categories?: string[];
  languages?: string[];
  images?: string[];
}
```

**Response:** `201 Created`
```typescript
{
  success: true,
  data: Trip
}
```

---

### PUT `/api/trips/:id`

Update a trip. (Guide only, own trips)

**Auth Required:** Yes (Guide)

**Request Body:** Partial `CreateTripDTO`

**Response:** `200 OK`

---

### DELETE `/api/trips/:id`

Delete a trip. (Guide only, own trips)

**Auth Required:** Yes (Guide)

**Response:** `200 OK`
```typescript
{
  success: true,
  data: { message: "Trip deleted successfully" }
}
```

---

### GET `/api/guides/:id/trips`

List published trips for a specific guide (public).

**Auth Required:** No

**Response:** `200 OK`
```typescript
{
  success: true,
  data: Trip[]
}
```

---

### Guide Trip Management (`/api/guide/trips`)

Authenticated guide-only endpoints for managing own trips.

**Auth Required:** Yes (Guide)

- `GET /api/guide/trips` — List own trips (supports `status`, `destination`, `page`, `limit`)
- `POST /api/guide/trips` — Create trip (same body as `POST /api/trips`)
- `PUT /api/guide/trips/:id` — Update trip
- `DELETE /api/guide/trips/:id` — Delete trip (blocked if active bookings)
- `POST /api/guide/trips/:id/publish` — Publish a draft trip
- `POST /api/guide/trips/:id/unpublish` — Unpublish (set to draft; blocked if upcoming bookings)

## Booking Endpoints

### POST `/api/bookings`

Create a new booking. (Tourist only)

**Auth Required:** Yes (Tourist)

**Request Body:**
```typescript
{
  tripId: string;           // Required
  numberOfPeople: number;   // Required, 1-20
  tripDate: string;         // Required, ISO date
  specialRequests?: string;
}
```

**Response:** `201 Created`
```typescript
{
  success: true,
  data: {
    id: string;
    bookingReference: string;
    tripId: string;
    touristId: string;
    status: "PENDING";
    numberOfPeople: number;
    totalPrice: number;
    currency: string;
    tripDate: Date;
    // ...full booking details
  }
}
```

---

### GET `/api/bookings/:id`

Get booking details. (Tourist only, own bookings)

**Auth Required:** Yes (Tourist)

**Response:** `200 OK` with full `BookingDetails`

---

### GET `/api/bookings/reference/:ref`

Lookup booking by reference (for guests).

**Auth Required:** No

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `email` | string | Guest email for verification |

**Response:** `200 OK`
```typescript
{
  success: true,
  data: {
    found: boolean;
    booking?: {
      reference: string;
      status: string;
      tripTitle: string;
      tripDestination: string;
      tripDate: Date;
      numberOfPeople: number;
      totalPrice: number;
      currency: string;
      guestName: string;
      meetingPoint: string;
      guideName: string;
      guidePhone: string;
      canCancel: boolean;
      cancellationDeadline?: Date;
      hasTicket: boolean;
      hasInvoice: boolean;
    };
    error?: string;
  }
}
```

---

### PUT `/api/bookings/:id/cancel`

Cancel a booking. (Tourist only)

**Auth Required:** Yes (Tourist)

**Request Body:**
```typescript
{
  reason?: string;
}
```

**Response:** `200 OK`
```typescript
{
  success: true,
  data: {
    bookingId: string;
    status: "CANCELLED";
    refundAmount?: number;
    message: string;
  }
}
```

---

### GET `/api/bookings/:id/ticket`

Get ticket for a booking.

**Auth Required:** Yes (Tourist)

**Response:** `200 OK`
```typescript
{
  success: true,
  data: {
    id: string;
    ticketNumber: string;
    qrCode: string;
    touristName: string;
    tripDetails: {
      tripId: string;
      title: string;
      destination: string;
      duration: string;
    };
    tripDate: Date;
    meetingPoint: {
      name: string;
      address: string;
      time: string;
    };
    status: "VALID" | "USED" | "CANCELLED";
  }
}
```

---

## Tourist Endpoints

All tourist endpoints require authentication with tourist role.

### GET `/api/tourist/profile`

Get tourist profile.

**Response:** `200 OK` with tourist profile data

---

### PUT `/api/tourist/profile`

Update tourist profile.

**Request Body:**
```typescript
{
  firstName?: string;
  lastName?: string;
  phone?: string;
  nationality?: string;
  passportNumber?: string;
  preferredLanguage?: string;
}
```

---

### GET `/api/tourist/bookings`

Get tourist's bookings.

**Query Parameters:**
| Parameter | Type |
|-----------|------|
| `status` | string |
| `dateFrom` | ISO date |
| `dateTo` | ISO date |
| `page` | number |
| `limit` | number |

---

### GET `/api/tourist/reviews`

Get tourist's reviews.

---

### GET `/api/tourist/wishlist`

Get tourist's wishlist.

---

### POST `/api/tourist/wishlist/:tripId`

Add trip to wishlist.

**Response:** `201 Created`

---

### DELETE `/api/tourist/wishlist/:tripId`

Remove trip from wishlist.

---

## Guide Endpoints

All guide endpoints require authentication with guide role.

### GET `/api/guide/profile`

Get guide profile.

---

### PUT `/api/guide/profile`

Update guide profile.

**Request Body:**
```typescript
{
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  languages?: string[];
  specialties?: string[];
  hourlyRate?: number;
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
    linkedin?: string;
    website?: string;
  };
}
```

---

### GET `/api/guide/trips`

Get guide's own trips.

**Query Parameters:**
| Parameter | Type |
|-----------|------|
| `status` | "DRAFT" \| "PUBLISHED" \| "CANCELLED" |
| `destination` | string |
| `page` | number |
| `limit` | number |

---

### GET `/api/guide/bookings`

Get bookings for guide's trips.

**Query Parameters:**
| Parameter | Type |
|-----------|------|
| `status` | string |
| `dateFrom` | ISO date |
| `dateTo` | ISO date |
| `page` | number |
| `limit` | number |

---

### PUT `/api/guide/bookings/:id/confirm`

Confirm a pending booking.

**Response:** `200 OK` with updated booking

---

### PUT `/api/guide/bookings/:id/reject`

Reject a pending booking.

**Request Body:**
```typescript
{
  reason?: string;
}
```

---

### PUT `/api/guide/bookings/:id/complete`

Mark a booking as completed.

---

### GET `/api/guide/earnings`

Get earnings transactions.

**Query Parameters:**
| Parameter | Type |
|-----------|------|
| `dateFrom` | ISO date |
| `dateTo` | ISO date |

**Response:** `200 OK`
```typescript
{
  success: true,
  data: Transaction[]
}
```

---

### GET `/api/guide/earnings/summary`

Get earnings summary.

**Response:** `200 OK`
```typescript
{
  success: true,
  data: {
    totalEarnings: number;
    pendingEarnings: number;
    availableBalance: number;
    totalWithdrawn: number;
    currency: string;
  }
}
```

---

### POST `/api/guide/withdrawals`

Request a withdrawal.

**Request Body:**
```typescript
{
  amount: number;  // Min 100 SAR, max 50000 SAR
}
```

**Response:** `201 Created`
```typescript
{
  success: true,
  data: WithdrawalRequest
}
```

---

### GET `/api/guide/withdrawals`

Get withdrawal history.

---

### GET `/api/guide/availability`

Get availability schedule.

---

### PUT `/api/guide/availability`

Update availability schedule.

**Request Body:**
```typescript
{
  weeklySchedule: {
    [day: string]: {
      isAvailable: boolean;
      slots: { startTime: string; endTime: string; }[];
    };
  };
  blockedDates?: { date: Date; reason?: string; }[];
}
```

---

### GET `/api/guide/reviews`

Get reviews received.

---

### GET `/api/guide/dashboard`

Get dashboard statistics.

**Response:** `200 OK`
```typescript
{
  success: true,
  data: {
    totalTrips: number;
    publishedTrips: number;
    draftTrips: number;
    totalBookings: number;
    pendingBookings: number;
    upcomingBookings: number;
    completedBookings: number;
    totalEarnings: number;
    pendingEarnings: number;
    availableBalance: number;
    averageRating: number;
    totalReviews: number;
    unreadNotifications: number;
  }
}
```

---

### GET `/api/guide/notifications`

Get notifications.

---

### PUT `/api/guide/notifications/:id/read`

Mark notification as read.

---

## Review Endpoints

### POST `/api/reviews`

Create a review. (Tourist only)

**Auth Required:** Yes (Tourist)

**Request Body:**
```typescript
{
  tripId?: string;     // Either tripId or guideId required
  guideId?: string;
  rating: number;      // Required, 1-5
  title: string;       // Required
  comment: string;     // Required
  images?: string[];   // Max 5
}
```

**Response:** `201 Created`

---

### GET `/api/reviews/trip/:tripId`

Get reviews for a trip. (Public)

**Query Parameters:**
| Parameter | Type | Default |
|-----------|------|---------|
| `page` | number | 1 |
| `limit` | number | 10 |

**Response:** `200 OK` with paginated reviews

---

### GET `/api/reviews/guide/:guideId`

Get reviews for a guide. (Public)

---

### POST `/api/reviews/:id/report`

Report a review.

**Auth Required:** Yes

**Request Body:**
```typescript
{
  reason: string;  // Required
}
```

---

## Admin Endpoints

All admin endpoints require authentication with admin role.

### Guide Approval

#### GET `/api/admin/guides/pending`
Get pending guide applications.

#### GET `/api/admin/guides/:id`
Get guide details.

#### POST `/api/admin/guides/:id/approve`
Approve a guide.
```typescript
{ notes?: string }
```

#### POST `/api/admin/guides/:id/reject`
Reject a guide.
```typescript
{ reason?: string }
```

### Guide Management

#### GET `/api/admin/guides`
Get all guides with filters.

**Query Parameters:** `status`, `search`, `page`, `limit`

#### PUT `/api/admin/guides/:id/suspend`
Suspend a guide.
```typescript
{ reason?: string }
```

#### PUT `/api/admin/guides/:id/activate`
Reactivate a guide.

#### DELETE `/api/admin/guides/:id`
Delete a guide.
```typescript
{ reason?: string }
```

### Tourist Management

#### GET `/api/admin/tourists`
Get all tourists.

**Query Parameters:** `search`, `page`, `limit`

#### GET `/api/admin/tourists/:id`
Get tourist details.

#### PUT `/api/admin/tourists/:id/suspend`
Suspend a tourist.

#### PUT `/api/admin/tourists/:id/activate`
Reactivate a tourist.

#### DELETE `/api/admin/tourists/:id`
Delete a tourist.

### Trip Management

#### GET `/api/admin/trips`
Get all trips.

**Query Parameters:** `status`, `guideId`, `destination`, `page`, `limit`

#### GET `/api/admin/trips/:id`
Get trip details.

#### PUT `/api/admin/trips/:id/suspend`
Suspend a trip.

#### PUT `/api/admin/trips/:id/activate`
Reactivate a trip.

#### PUT `/api/admin/trips/:id/feature`
Feature/unfeature a trip.
```typescript
{ featured?: boolean }
```

#### DELETE `/api/admin/trips/:id`
Delete a trip.

### Booking Management

#### GET `/api/admin/bookings`
Get all bookings.

**Query Parameters:** `status`, `dateFrom`, `dateTo`, `page`, `limit`

#### GET `/api/admin/bookings/:id`
Get booking details.

#### PUT `/api/admin/bookings/:id/cancel`
Cancel a booking.
```typescript
{ reason?: string }
```

#### POST `/api/admin/bookings/:id/refund`
Process refund.
```typescript
{ amount?: number; reason?: string }
```

### Withdrawal Management

#### GET `/api/admin/withdrawals/pending`
Get pending withdrawals.

#### GET `/api/admin/withdrawals/:id`
Get withdrawal details.

#### POST `/api/admin/withdrawals/:id/approve`
Approve withdrawal.
```typescript
{ notes?: string }
```

#### POST `/api/admin/withdrawals/:id/reject`
Reject withdrawal.
```typescript
{ reason?: string }
```

### Review Moderation

#### GET `/api/admin/reviews`
Get all reviews.

#### GET `/api/admin/reviews/reported`
Get reported reviews.

#### PUT `/api/admin/reviews/:id/hide`
Hide a review.
```typescript
{ reason?: string }
```

#### PUT `/api/admin/reviews/:id/unhide`
Unhide a review.

#### DELETE `/api/admin/reviews/:id`
Delete a review.
```typescript
{ reason?: string }
```

### Dashboard & Analytics

#### GET `/api/admin/dashboard`
Get admin dashboard overview.

**Response:** `200 OK`
```typescript
{
  success: true,
  data: {
    totalTourists: number;
    totalGuides: number;
    pendingGuides: number;
    totalTrips: number;
    totalBookings: number;
    pendingWithdrawals: number;
    reportedReviews: number;
    totalRevenue: number;
    // ...more metrics
  }
}
```

#### GET `/api/admin/dashboard/summary`
Get dashboard summary.

#### GET `/api/admin/analytics/revenue`
Get revenue analytics.

**Query Parameters:** `period` (week | month | year)

#### GET `/api/admin/analytics/bookings`
Get booking analytics.

#### GET `/api/admin/analytics/users`
Get user growth analytics.

#### GET `/api/admin/analytics/guides`
Get top performing guides.

#### GET `/api/admin/analytics/trips`
Get top performing trips.

---

## Complete Endpoint Summary

| Category | Endpoints |
|----------|-----------|
| **Authentication** | 7 |
| **Trips** | 6 |
| **Bookings** | 5 |
| **Tourist** | 7 |
| **Guide** | 16 |
| **Reviews** | 4 |
| **Admin** | 30+ |
| **Total** | **75+** |

---

## Authentication Headers

```http
Authorization: Bearer <JWT_TOKEN>
```

## Rate Limits

| Actor | Limit |
|-------|-------|
| Guest | 100 requests/hour |
| Tourist/Guide | 500 requests/hour |
| Admin | 1000 requests/hour |
| Payment endpoints | 10 requests/minute |

---

## Pagination

All list endpoints support pagination:

```typescript
// Query
?page=1&limit=10

// Response meta
{
  meta: {
    page: 1,
    limit: 10,
    total: 100
  }
}
```

---

## Version

- **API Version:** v1
- **Generated from:** Backend controllers (Phase 3)
- **Date:** Generated automatically

