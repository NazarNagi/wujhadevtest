# UI to API Mapping

This document maps every UI action to its corresponding backend API endpoint.

---

## Authentication Actions

| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| Register Tourist | `/register/tourist` | `/api/auth/tourist/register` | POST |
| Register Guide | `/register/guide` | `/api/auth/guide/register` | POST |
| Login Tourist | `/login` | `/api/auth/tourist/login` | POST |
| Login Guide | `/login` | `/api/auth/guide/login` | POST |
| Login Admin | `/login` | `/api/auth/admin/login` | POST |
| Logout | Any (authenticated) | `/api/auth/logout` | POST |
| Get Current User | Any (authenticated) | `/api/auth/me` | GET |
| Request Password Reset | `/forgot-password` | `/api/auth/password-reset/request` | POST |
| Confirm Password Reset | `/reset-password` | `/api/auth/password-reset/confirm` | POST |
| Verify Email | Link/CTA | `/api/auth/verify-email` | POST |
| Resend Verification | `/verify-email` | `/api/auth/resend-verification` | POST |

---

## Public/Guest Actions

| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| Search Trips | `/trips` | `/api/trips` | GET |
| Filter Trips | `/trips` | `/api/trips?params` | GET |
| View Featured Trips | `/` | `/api/trips/featured` | GET |
| Get Destinations | `/`, `/trips` | `/api/trips/destinations` | GET |
| View Trip Details | `/trips/:id` | `/api/trips/:id` | GET |
| View Trip Reviews | `/trips/:id` | `/api/reviews/trip/:tripId` | GET |
| View Guide Reviews | `/guides/:id` | `/api/reviews/guide/:guideId` | GET |
| Lookup Booking | `/booking/lookup` | `/api/bookings/reference/:ref?email=` | GET |

---

## Tourist Actions

| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| View Profile | `/tourist/profile` | `/api/auth/me` | GET |
| Update Profile | `/tourist/profile` | `/api/tourist/profile` | PUT |
| View My Bookings | `/tourist/bookings` | `/api/tourist/bookings` | GET |
| View Booking Details | `/tourist/bookings/:id` | `/api/bookings/:id` | GET |
| Create Booking | `/trips/:id` | `/api/bookings` | POST |
| Cancel Booking | `/tourist/bookings/:id` | `/api/bookings/:id/cancel` | PUT |
| View Ticket | `/tourist/bookings/:id` | `/api/bookings/:id/ticket` | GET |
| View Wishlist | `/tourist/wishlist` | `/api/tourist/wishlist` | GET |
| Add to Wishlist | `/trips/:id` | `/api/tourist/wishlist/:tripId` | POST |
| Remove from Wishlist | `/tourist/wishlist` | `/api/tourist/wishlist/:tripId` | DELETE |
| View My Reviews | `/tourist/reviews` | `/api/tourist/reviews` | GET |
| Create Review | `/tourist/bookings/:id` | `/api/reviews` | POST |
| Report Review | `/trips/:id` | `/api/reviews/:id/report` | POST |

---

## Guide Actions

### Profile & Dashboard
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| View Dashboard | `/guide/dashboard` | `/api/guide/dashboard` | GET |
| View Profile | `/guide/profile` | `/api/auth/me` | GET |
| Update Profile | `/guide/profile` | `/api/guide/profile` | PUT |

### Trip Management
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| View My Trips | `/guide/trips` | `/api/guide/trips` | GET |
| Create Trip | `/guide/trips/new` | `/api/guide/trips` | POST |
| View Trip Details | `/guide/trips/:id` | `/api/trips/:id` | GET |
| Update Trip | `/guide/trips/:id/edit` | `/api/guide/trips/:id` | PUT |
| Delete Trip | `/guide/trips/:id` | `/api/guide/trips/:id` | DELETE |
| Publish Trip | `/guide/trips/:id` | `/api/guide/trips/:id/publish` | POST |
| Unpublish Trip | `/guide/trips/:id` | `/api/guide/trips/:id/unpublish` | POST |

### Booking Management
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| View Bookings | `/guide/bookings` | `/api/guide/bookings` | GET |
| Confirm Booking | `/guide/bookings/:id` | `/api/guide/bookings/:id/confirm` | PUT |
| Reject Booking | `/guide/bookings/:id` | `/api/guide/bookings/:id/reject` | PUT |
| Complete Booking | `/guide/bookings/:id` | `/api/guide/bookings/:id/complete` | PUT |

### Earnings & Withdrawals
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| View Earnings Summary | `/guide/earnings` | `/api/guide/earnings/summary` | GET |
| View Earnings History | `/guide/earnings` | `/api/guide/earnings` | GET |
| View Withdrawals | `/guide/withdrawals` | `/api/guide/withdrawals` | GET |
| Request Withdrawal | `/guide/withdrawals/new` | `/api/guide/withdrawals` | POST |

### Availability
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| View Availability | `/guide/availability` | `/api/guide/availability` | GET |
| Update Availability | `/guide/availability` | `/api/guide/availability` | PUT |

### Reviews & Notifications
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| View My Reviews | `/guide/reviews` | `/api/guide/reviews` | GET |
| View Notifications | `/guide/notifications` | `/api/guide/notifications` | GET |
| Mark Notification Read | `/guide/notifications` | `/api/guide/notifications/:id/read` | PUT |

---

## Admin Actions

### Dashboard
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| View Dashboard | `/admin/dashboard` | `/api/admin/dashboard` | GET |
| View Dashboard Summary | `/admin/dashboard` | `/api/admin/dashboard/summary` | GET |

### Guide Management
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| List All Guides | `/admin/guides` | `/api/admin/guides` | GET |
| List Pending Guides | `/admin/guides/pending` | `/api/admin/guides/pending` | GET |
| View Guide Details | `/admin/guides/:id` | `/api/admin/guides/:id` | GET |
| Approve Guide | `/admin/guides/:id` | `/api/admin/guides/:id/approve` | POST |
| Reject Guide | `/admin/guides/:id` | `/api/admin/guides/:id/reject` | POST |
| Suspend Guide | `/admin/guides/:id` | `/api/admin/guides/:id/suspend` | PUT |
| Reactivate Guide | `/admin/guides/:id` | `/api/admin/guides/:id/activate` | PUT |
| Delete Guide | `/admin/guides/:id` | `/api/admin/guides/:id` | DELETE |

### Tourist Management
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| List All Tourists | `/admin/tourists` | `/api/admin/tourists` | GET |
| View Tourist Details | `/admin/tourists/:id` | `/api/admin/tourists/:id` | GET |
| Suspend Tourist | `/admin/tourists/:id` | `/api/admin/tourists/:id/suspend` | PUT |
| Reactivate Tourist | `/admin/tourists/:id` | `/api/admin/tourists/:id/activate` | PUT |
| Delete Tourist | `/admin/tourists/:id` | `/api/admin/tourists/:id` | DELETE |

### Trip Management
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| List All Trips | `/admin/trips` | `/api/admin/trips` | GET |
| View Trip Details | `/admin/trips/:id` | `/api/admin/trips/:id` | GET |
| Suspend Trip | `/admin/trips/:id` | `/api/admin/trips/:id/suspend` | PUT |
| Reactivate Trip | `/admin/trips/:id` | `/api/admin/trips/:id/activate` | PUT |
| Feature Trip | `/admin/trips/:id` | `/api/admin/trips/:id/feature` | PUT |
| Delete Trip | `/admin/trips/:id` | `/api/admin/trips/:id` | DELETE |

### Booking Management
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| List All Bookings | `/admin/bookings` | `/api/admin/bookings` | GET |
| View Booking Details | `/admin/bookings/:id` | `/api/admin/bookings/:id` | GET |
| Cancel Booking | `/admin/bookings/:id` | `/api/admin/bookings/:id/cancel` | PUT |
| Process Refund | `/admin/bookings/:id` | `/api/admin/bookings/:id/refund` | POST |

### Withdrawal Management
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| List Pending Withdrawals | `/admin/withdrawals` | `/api/admin/withdrawals/pending` | GET |
| View Withdrawal Details | `/admin/withdrawals/:id` | `/api/admin/withdrawals/:id` | GET |
| Approve Withdrawal | `/admin/withdrawals/:id` | `/api/admin/withdrawals/:id/approve` | POST |
| Reject Withdrawal | `/admin/withdrawals/:id` | `/api/admin/withdrawals/:id/reject` | POST |

### Review Moderation
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| List All Reviews | `/admin/reviews` | `/api/admin/reviews` | GET |
| List Reported Reviews | `/admin/reviews/reported` | `/api/admin/reviews/reported` | GET |
| Hide Review | `/admin/reviews` | `/api/admin/reviews/:id/hide` | PUT |
| Unhide Review | `/admin/reviews` | `/api/admin/reviews/:id/unhide` | PUT |
| Delete Review | `/admin/reviews` | `/api/admin/reviews/:id` | DELETE |

### Analytics
| UI Action | Screen | API Endpoint | Method |
|-----------|--------|--------------|--------|
| View Revenue Analytics | `/admin/analytics` | `/api/admin/analytics/revenue` | GET |
| View Booking Analytics | `/admin/analytics` | `/api/admin/analytics/bookings` | GET |
| View User Analytics | `/admin/analytics` | `/api/admin/analytics/users` | GET |
| View Guide Analytics | `/admin/analytics` | `/api/admin/analytics/guides` | GET |
| View Trip Analytics | `/admin/analytics` | `/api/admin/analytics/trips` | GET |

---

## Component-Level API Integration

### TripCard Component
```typescript
// Props
interface TripCardProps {
  trip: Trip;
  showWishlist?: boolean;
  onWishlistToggle?: (tripId: string) => void;
}

// API Integration
- Display: Uses trip data from parent (no API call)
- Wishlist toggle: POST/DELETE /api/tourist/wishlist/:tripId
```

### BookingCard Component
```typescript
// Props
interface BookingCardProps {
  booking: Booking;
  userRole: 'tourist' | 'guide' | 'admin';
  onAction: (action: string, bookingId: string) => void;
}

// API Integration (actions vary by role)
// Tourist:
- Cancel: PUT /api/bookings/:id/cancel
- View Ticket: GET /api/bookings/:id/ticket

// Guide:
- Confirm: PUT /api/guide/bookings/:id/confirm
- Reject: PUT /api/guide/bookings/:id/reject
- Complete: PUT /api/guide/bookings/:id/complete

// Admin:
- Cancel: PUT /api/admin/bookings/:id/cancel
- Refund: POST /api/admin/bookings/:id/refund
```

### ReviewCard Component
```typescript
// Props
interface ReviewCardProps {
  review: Review;
  showActions?: boolean;
  onReport?: (reviewId: string) => void;
  onModerate?: (reviewId: string, action: string) => void;
}

// API Integration
- Report: POST /api/reviews/:id/report
- Hide (admin): PUT /api/admin/reviews/:id/hide
- Delete (admin): DELETE /api/admin/reviews/:id
```

### DataTable Component
```typescript
// Props
interface DataTableProps<T> {
  endpoint: string;
  columns: Column[];
  filters?: Filter[];
  onRowAction?: (action: string, row: T) => void;
}

// API Integration
- Fetch: GET {endpoint}?page=&limit=&sort=&filters...
- Pagination: Automatic from meta response
- Sorting: Query param to endpoint
- Filtering: Query params to endpoint
```

---

## Form Submission Mapping

### TouristRegistrationForm
```typescript
// Submit Handler
async function onSubmit(data: TouristRegisterData) {
  const response = await api.post('/auth/tourist/register', data);
  // Store token, redirect to dashboard
}

// Validation: Frontend matches backend
- email: required, valid email format
- password: required, min 8 chars
- firstName: required
- lastName: required
- phone: required
```

### CreateTripForm
```typescript
// Submit Handler
async function onSubmit(data: CreateTripData, isDraft: boolean) {
  const tripData = {
    ...data,
    status: isDraft ? 'DRAFT' : 'PUBLISHED'
  };
  const response = await api.post('/trips', tripData);
  // Redirect to trip details
}

// Validation: Frontend matches backend
- title: required, 5-200 chars
- description: required, min 50 chars
- destination: required, from KSA_DESTINATIONS
- durationHours: required, min 1
- maxParticipants: required, 1-20
- price: required, positive number
```

### CreateBookingForm
```typescript
// Submit Handler
async function onSubmit(data: CreateBookingData) {
  const response = await api.post('/bookings', {
    tripId: data.tripId,
    tripDate: data.tripDate,
    numberOfPeople: data.numberOfPeople,
    specialRequests: data.specialRequests
  });
  // Show success, redirect to booking details
}

// Validation
- tripDate: required, from available dates
- numberOfPeople: required, 1-20, <= available capacity
```

### WithdrawalRequestForm
```typescript
// Submit Handler
async function onSubmit(data: WithdrawalData) {
  const response = await api.post('/guide/withdrawals', {
    amount: data.amount
  });
  // Show success, redirect to withdrawals list
}

// Validation
- amount: required, 100-50000 SAR, <= availableBalance
```

---

## Real-time UI Updates

### Notification Bell
```typescript
// Polling for new notifications
useEffect(() => {
  const interval = setInterval(async () => {
    const notifications = await api.get('/guide/notifications?isRead=false');
    setUnreadCount(notifications.length);
  }, 30000); // Every 30 seconds
  
  return () => clearInterval(interval);
}, []);
```

### Booking Status Updates
```typescript
// After booking action, refetch booking list
async function handleConfirmBooking(bookingId: string) {
  await api.put(`/guide/bookings/${bookingId}/confirm`);
  await refetchBookings(); // Invalidate and refetch query
  showToast('Booking confirmed successfully');
}
```

---

## Error Handling Mapping

| API Error Code | UI Action |
|----------------|-----------|
| `UNAUTHORIZED` | Redirect to login, clear auth state |
| `FORBIDDEN` | Show access denied message |
| `NOT_FOUND` | Show 404 page or "not found" state |
| `VALIDATION_ERROR` | Show field-level errors on form |
| `INVALID_CREDENTIALS` | Show login error message |
| `ALREADY_EXISTS` | Show "already registered" message |
| `INSUFFICIENT_BALANCE` | Show balance error on withdrawal form |
| `BOOKING_NOT_CANCELLABLE` | Disable cancel button, show message |

---

## Loading States

| Action | Loading State |
|--------|---------------|
| Page load | Full page skeleton |
| Table fetch | Table skeleton rows |
| Form submit | Button spinner + disable |
| Card action | Action button spinner |
| Modal confirm | Confirm button spinner |
| Search | Debounced input + results skeleton |

---

## Total Action Count

| Category | Actions |
|----------|---------|
| Authentication | 7 |
| Public/Guest | 8 |
| Tourist | 14 |
| Guide | 20 |
| Admin | 28 |
| **Total** | **77** |

Every UI action maps directly to a backend API endpoint. No invented functionality.

