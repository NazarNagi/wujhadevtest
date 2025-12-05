# Wujha Tourism Platform - UI Structure

## Overview

This document defines the complete UI structure derived from backend workflows, API contracts, and access control matrix.

**Design Principle:** Every UI element maps directly to a backend endpoint. No invented features.

---

## Table of Contents

1. [Application Architecture](#application-architecture)
2. [Route Structure](#route-structure)
3. [Guest/Public Screens](#guestpublic-screens)
4. [Tourist Screens](#tourist-screens)
5. [Guide Screens](#guide-screens)
6. [Admin Screens](#admin-screens)
7. [Shared Components](#shared-components)
8. [Forms Specification](#forms-specification)
9. [Tables Specification](#tables-specification)
10. [Navigation Structure](#navigation-structure)

---

## Application Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           WUJHA PLATFORM UI                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   PUBLIC    │  │   TOURIST   │  │    GUIDE    │  │    ADMIN    │        │
│  │   (Guest)   │  │   Portal    │  │   Portal    │  │   Portal    │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
│        │                │                │                │                 │
│        ▼                ▼                ▼                ▼                 │
│  ┌─────────────────────────────────────────────────────────────────┐       │
│  │                    SHARED COMPONENTS                             │       │
│  │  • Header/Navbar  • Footer  • Forms  • Tables  • Cards  • Modal │       │
│  └─────────────────────────────────────────────────────────────────┘       │
│                                │                                            │
│                                ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────┐       │
│  │                      API LAYER (Hooks)                          │       │
│  │  • useAuth  • useTrips  • useBookings  • useGuide  • useAdmin   │       │
│  └─────────────────────────────────────────────────────────────────┘       │
│                                │                                            │
│                                ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────┐       │
│  │                      BACKEND API                                 │       │
│  └─────────────────────────────────────────────────────────────────┘       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Route Structure

### Public Routes (No Auth)
```
/                           → Home (Landing Page)
/trips                      → Trip Discovery
/trips/:id                  → Trip Details
/guides/:id                 → Guide Public Profile
/booking/lookup             → Guest Booking Lookup
/login                      → Login Page (Tourist/Guide tabs)
/register                   → Registration Page (Tourist/Guide tabs)
/register/tourist           → Tourist Registration
/register/guide             → Guide Registration
```

### Tourist Routes (Auth Required)
```
/tourist/dashboard          → Tourist Dashboard
/tourist/profile            → Profile Settings
/tourist/bookings           → My Bookings
/tourist/bookings/:id       → Booking Details
/tourist/wishlist           → My Wishlist
/tourist/reviews            → My Reviews
/tourist/notifications      → Notifications
```

### Guide Routes (Auth Required)
```
/guide/dashboard            → Guide Dashboard
/guide/profile              → Profile Settings
/guide/trips                → My Trips
/guide/trips/new            → Create Trip
/guide/trips/:id/edit       → Edit Trip
/guide/bookings             → Booking Management
/guide/bookings/:id         → Booking Details
/guide/earnings             → Earnings & Transactions
/guide/withdrawals          → Withdrawal Requests
/guide/withdrawals/new      → Request Withdrawal
/guide/availability         → Availability Calendar
/guide/reviews              → My Reviews
/guide/notifications        → Notifications
```

### Admin Routes (Auth Required)
```
/admin/dashboard            → Admin Dashboard
/admin/guides               → Guide Management
/admin/guides/pending       → Pending Applications
/admin/guides/:id           → Guide Details
/admin/tourists             → Tourist Management
/admin/tourists/:id         → Tourist Details
/admin/trips                → Trip Management
/admin/trips/:id            → Trip Details
/admin/bookings             → Booking Management
/admin/bookings/:id         → Booking Details
/admin/withdrawals          → Withdrawal Queue
/admin/withdrawals/:id      → Withdrawal Details
/admin/reviews              → Review Moderation
/admin/reviews/reported     → Reported Reviews
/admin/analytics            → Analytics Dashboard
/admin/audit                → Audit Logs
```

---

## Guest/Public Screens

### 1. Home Page (`/`)

**Purpose:** Landing page showcasing platform features

**API Endpoints:**
- `GET /api/trips/featured` → Featured trips
- `GET /api/trips/destinations` → Destination list

**Components:**
```
HomePage
├── HeroSection
│   ├── SearchBar (destination, date, guests)
│   └── CTAButtons (Explore, Become Guide)
├── FeaturedTripsSection
│   └── TripCardGrid (horizontal scroll)
├── DestinationsSection
│   └── DestinationCardGrid
├── HowItWorksSection
│   └── StepCards (3 steps)
├── TestimonialsSection
│   └── ReviewCarousel
└── Footer
```

**User Actions:**
| Action | API | Navigation |
|--------|-----|------------|
| Search trips | `GET /api/trips?query=...` | → `/trips?query=...` |
| View featured trip | - | → `/trips/:id` |
| View destination | - | → `/trips?destination=...` |
| Register as tourist | - | → `/register/tourist` |
| Register as guide | - | → `/register/guide` |
| Login | - | → `/login` |

---

### 2. Trip Discovery Page (`/trips`)

**Purpose:** Search and filter trips

**API Endpoints:**
- `GET /api/trips` with query params

**Components:**
```
TripDiscoveryPage
├── SearchHeader
│   ├── SearchInput
│   ├── FilterDrawerToggle
│   └── SortDropdown
├── FilterSidebar
│   ├── DestinationFilter (checkbox list)
│   ├── PriceRangeSlider
│   ├── DurationFilter
│   ├── RatingFilter
│   ├── DateRangePicker
│   ├── LanguageFilter
│   └── ClearFiltersButton
├── TripGrid
│   └── TripCard[] (paginated)
├── Pagination
└── EmptyState (when no results)
```

**Filters (from API):**
| Filter | Type | API Param |
|--------|------|-----------|
| Search | text | `query` |
| Destination | select | `destination` |
| Min Price | number | `priceMin` |
| Max Price | number | `priceMax` |
| Duration | select | `duration` |
| Min Rating | number | `rating` |
| Date From | date | `dateFrom` |
| Date To | date | `dateTo` |
| Language | select | `language` |

**Sorting Options:**
- Price: Low to High
- Price: High to Low
- Rating: Highest
- Date: Upcoming

---

### 3. Trip Details Page (`/trips/:id`)

**Purpose:** View full trip information and book

**API Endpoints:**
- `GET /api/trips/:id` → Trip details with guide info
- `GET /api/reviews/trip/:id` → Trip reviews

**Components:**
```
TripDetailsPage
├── TripHeader
│   ├── ImageGallery (carousel)
│   ├── TripTitle
│   ├── TripMeta (destination, duration, rating)
│   └── PriceDisplay
├── TripContent
│   ├── TabNavigation
│   ├── OverviewTab
│   │   ├── Description
│   │   ├── IncludedServices
│   │   └── ExcludedServices
│   ├── ItineraryTab
│   │   └── ItineraryTimeline[]
│   ├── MeetingPointTab
│   │   ├── LocationMap
│   │   └── Instructions
│   └── ReviewsTab
│       ├── RatingSummary
│       └── ReviewList[]
├── BookingSidebar (sticky)
│   ├── DateSelector
│   ├── GuestCounter
│   ├── PriceBreakdown
│   └── BookNowButton
├── GuideCard
│   ├── GuideAvatar
│   ├── GuideName
│   ├── GuideRating
│   └── ViewProfileButton
└── RelatedTrips
    └── TripCardGrid
```

**User Actions:**
| Action | Auth Required | API | Result |
|--------|---------------|-----|--------|
| Book trip | Tourist | `POST /api/bookings` | → Booking confirmation |
| Add to wishlist | Tourist | `POST /api/tourist/wishlist/:id` | Toast notification |
| View guide | No | - | → `/guides/:id` |
| Write review | Tourist | - | → Review modal |

---

### 4. Booking Lookup Page (`/booking/lookup`)

**Purpose:** Guest booking lookup by reference

**API Endpoint:**
- `GET /api/bookings/reference/:ref?email=...`

**Components:**
```
BookingLookupPage
├── LookupForm
│   ├── BookingReferenceInput
│   ├── EmailInput
│   └── SearchButton
├── BookingResult (conditional)
│   ├── BookingStatusBadge
│   ├── TripSummary
│   ├── DateInfo
│   ├── GuestInfo
│   ├── MeetingPointInfo
│   ├── ActionButtons
│   │   ├── ViewTicketButton
│   │   ├── DownloadInvoiceButton
│   │   └── CancelButton (if eligible)
└── NotFoundState
```

---

### 5. Login Page (`/login`)

**Purpose:** Authentication for all user types

**API Endpoints:**
- `POST /api/auth/tourist/login`
- `POST /api/auth/guide/login`
- `POST /api/auth/admin/login`

**Components:**
```
LoginPage
├── LoginTabs (Tourist | Guide | Admin)
├── LoginForm
│   ├── EmailInput
│   ├── PasswordInput
│   ├── RememberMeCheckbox
│   └── LoginButton
├── ForgotPasswordLink
├── Divider
└── RegisterLink
```

---

### 6. Registration Pages

#### Tourist Registration (`/register/tourist`)

**API Endpoint:** `POST /api/auth/tourist/register`

**Components:**
```
TouristRegistrationPage
├── RegistrationForm
│   ├── FirstNameInput (required)
│   ├── LastNameInput (required)
│   ├── EmailInput (required)
│   ├── PhoneInput (required)
│   ├── PasswordInput (required, min 8)
│   ├── ConfirmPasswordInput
│   ├── NationalitySelect (optional)
│   ├── LanguageSelect (optional)
│   ├── TermsCheckbox
│   └── RegisterButton
└── LoginLink
```

#### Guide Registration (`/register/guide`)

**API Endpoint:** `POST /api/auth/guide/register`

**Components:**
```
GuideRegistrationPage
├── StepIndicator (3 steps)
├── Step1_BasicInfo
│   ├── FirstNameInput
│   ├── LastNameInput
│   ├── EmailInput
│   ├── PhoneInput
│   ├── PasswordInput
│   └── ConfirmPasswordInput
├── Step2_ProfessionalInfo
│   ├── BioTextarea (50-2000 chars)
│   ├── LanguagesMultiSelect
│   ├── SpecialtiesMultiSelect
│   └── HourlyRateInput (50-2000 SAR)
├── Step3_Documents (optional at registration)
│   ├── DocumentUploader[]
│   └── SkipButton
├── NavigationButtons (Back, Next, Submit)
└── LoginLink
```

---

## Tourist Screens

### 1. Tourist Dashboard (`/tourist/dashboard`)

**Purpose:** Overview of tourist activities

**API Endpoints:**
- `GET /api/auth/me` → Profile data
- `GET /api/tourist/bookings?status=upcoming&limit=5`
- `GET /api/tourist/wishlist?limit=5`

**Components:**
```
TouristDashboardPage
├── WelcomeHeader
│   ├── UserGreeting
│   └── QuickActions (Browse Trips, My Bookings)
├── StatsCards
│   ├── TotalBookings
│   ├── UpcomingTrips
│   ├── CompletedTrips
│   └── WishlistCount
├── UpcomingBookingsSection
│   ├── SectionHeader
│   └── BookingCard[] (max 5)
├── WishlistPreview
│   ├── SectionHeader
│   └── TripCard[] (max 5)
└── RecentActivity
    └── ActivityList
```

---

### 2. My Bookings (`/tourist/bookings`)

**API Endpoint:** `GET /api/tourist/bookings`

**Components:**
```
TouristBookingsPage
├── PageHeader
│   └── TabNavigation (All, Upcoming, Completed, Cancelled)
├── FilterBar
│   ├── DateRangePicker
│   └── SearchInput
├── BookingsList
│   └── BookingCard[]
│       ├── TripThumbnail
│       ├── TripTitle
│       ├── TripDate
│       ├── StatusBadge
│       ├── GuestCount
│       └── ActionButtons
├── Pagination
└── EmptyState
```

**Booking Card Actions (by status):**
| Status | Actions |
|--------|---------|
| PENDING | View Details |
| CONFIRMED | View Details, View Ticket, Cancel |
| COMPLETED | View Details, Write Review |
| CANCELLED | View Details |

---

### 3. Booking Details (`/tourist/bookings/:id`)

**API Endpoints:**
- `GET /api/bookings/:id`
- `GET /api/bookings/:id/ticket`

**Components:**
```
BookingDetailsPage
├── BackButton
├── BookingHeader
│   ├── BookingReference
│   ├── StatusBadge
│   └── BookingDate
├── TripSummary
│   ├── TripImage
│   ├── TripTitle
│   ├── Destination
│   └── TripDate
├── BookingInfo
│   ├── GuestCount
│   ├── SpecialRequests
│   └── GuideContact
├── MeetingPointSection
│   ├── LocationName
│   ├── Address
│   ├── MapEmbed
│   └── Instructions
├── PaymentSummary
│   ├── PriceBreakdown
│   └── TotalPaid
├── TicketSection (if CONFIRMED)
│   ├── QRCode
│   ├── TicketNumber
│   └── DownloadButton
├── ActionButtons
│   ├── ViewTicketButton
│   ├── DownloadInvoiceButton
│   ├── CancelButton
│   └── WriteReviewButton (if COMPLETED)
└── CancellationPolicy
```

---

### 4. My Wishlist (`/tourist/wishlist`)

**API Endpoints:**
- `GET /api/tourist/wishlist`
- `DELETE /api/tourist/wishlist/:tripId`

**Components:**
```
WishlistPage
├── PageHeader
├── TripGrid
│   └── TripCard[] (with remove button)
├── EmptyState
│   └── BrowseTripsLink
└── Pagination
```

---

### 5. Tourist Profile (`/tourist/profile`)

**API Endpoints:**
- `GET /api/auth/me`
- `PUT /api/tourist/profile`

**Components:**
```
TouristProfilePage
├── ProfileHeader
│   ├── Avatar
│   └── EditAvatarButton
├── ProfileForm
│   ├── FirstNameInput
│   ├── LastNameInput
│   ├── EmailInput (readonly)
│   ├── PhoneInput
│   ├── NationalitySelect
│   ├── PassportNumberInput
│   └── LanguageSelect
├── PasswordSection
│   └── ChangePasswordButton → Modal
├── SaveButton
└── DangerZone
    └── DeleteAccountButton
```

---

## Guide Screens

### 1. Guide Dashboard (`/guide/dashboard`)

**API Endpoint:** `GET /api/guide/dashboard`

**Components:**
```
GuideDashboardPage
├── WelcomeHeader
│   ├── GuideGreeting
│   ├── VerificationBadge
│   └── QuickActions
├── StatsGrid
│   ├── StatCard (Total Earnings)
│   ├── StatCard (Available Balance)
│   ├── StatCard (Pending Bookings)
│   ├── StatCard (Upcoming Trips)
│   ├── StatCard (Average Rating)
│   └── StatCard (Total Reviews)
├── EarningsChart
│   └── LineChart (monthly earnings)
├── PendingBookingsSection
│   ├── SectionHeader
│   └── BookingCard[] (action required)
├── UpcomingTripsSection
│   └── TripCard[]
├── RecentReviewsSection
│   └── ReviewCard[]
└── NotificationsBell
    └── UnreadCount
```

---

### 2. My Trips (`/guide/trips`)

**API Endpoint:** `GET /api/guide/trips`

**Components:**
```
GuideTripsPage
├── PageHeader
│   └── CreateTripButton
├── TabNavigation (All, Published, Draft, Cancelled)
├── FilterBar
│   ├── DestinationFilter
│   └── SearchInput
├── TripsGrid
│   └── GuideTripCard[]
│       ├── TripImage
│       ├── TripTitle
│       ├── StatusBadge
│       ├── BookingCount
│       ├── Rating
│       ├── Revenue
│       └── ActionMenu (Edit, Publish/Unpublish, Delete)
├── Pagination
└── EmptyState
```

---

### 3. Create/Edit Trip (`/guide/trips/new`, `/guide/trips/:id/edit`)

**API Endpoints:**
- `POST /api/trips`
- `PUT /api/trips/:id`

**Components:**
```
TripFormPage
├── StepIndicator (4 steps)
├── Step1_BasicInfo
│   ├── TitleInput
│   ├── DescriptionTextarea
│   ├── DestinationSelect
│   ├── CategoriesMultiSelect
│   └── LanguagesMultiSelect
├── Step2_Details
│   ├── DurationHoursInput
│   ├── DurationDaysInput (optional)
│   ├── MaxParticipantsInput
│   ├── PriceInput
│   ├── CurrencySelect
│   ├── IncludedServicesTagInput
│   └── ExcludedServicesTagInput
├── Step3_Location
│   ├── MeetingPointName
│   ├── MeetingPointAddress
│   ├── MapPicker
│   ├── InstructionsTextarea
│   └── StartDatesMultiPicker
├── Step4_Itinerary
│   ├── ItineraryBuilder
│   │   └── ItineraryItemForm[] (draggable)
│   └── ImageUploader (max 20)
├── PreviewSection
│   └── TripPreviewCard
├── NavigationButtons
│   ├── BackButton
│   ├── NextButton
│   ├── SaveDraftButton
│   └── PublishButton
└── DeleteTripButton (edit mode)
```

**Itinerary Item Form:**
```
ItineraryItemForm
├── OrderNumber
├── TimeInput (HH:mm)
├── TitleInput
├── DescriptionTextarea
├── DurationInput (minutes)
├── LocationInput (optional)
└── RemoveButton
```

---

### 4. Booking Management (`/guide/bookings`)

**API Endpoint:** `GET /api/guide/bookings`

**Components:**
```
GuideBookingsPage
├── PageHeader
├── TabNavigation (Pending, Confirmed, Completed, Cancelled)
├── FilterBar
│   ├── DateRangePicker
│   ├── TripFilter
│   └── SearchInput
├── BookingsTable
│   ├── TableHeader
│   └── BookingRow[]
│       ├── BookingRef
│       ├── TripTitle
│       ├── TouristName
│       ├── TripDate
│       ├── GuestCount
│       ├── TotalPrice
│       ├── Status
│       └── ActionButtons
├── Pagination
└── EmptyState
```

**Action Buttons by Status:**
| Status | Actions |
|--------|---------|
| PENDING | Confirm, Reject, View |
| CONFIRMED | Complete, Cancel, View |
| COMPLETED | View |
| CANCELLED | View |

---

### 5. Earnings & Withdrawals

#### Earnings Page (`/guide/earnings`)

**API Endpoints:**
- `GET /api/guide/earnings/summary`
- `GET /api/guide/earnings`

**Components:**
```
GuideEarningsPage
├── EarningsSummary
│   ├── TotalEarningsCard
│   ├── AvailableBalanceCard
│   ├── PendingEarningsCard
│   └── TotalWithdrawnCard
├── EarningsChart
│   └── BarChart (monthly)
├── WithdrawButton
├── TransactionsSection
│   ├── FilterBar
│   │   ├── TypeFilter
│   │   ├── DateRangePicker
│   │   └── SearchInput
│   └── TransactionsTable
│       └── TransactionRow[]
│           ├── Date
│           ├── Description
│           ├── Type
│           ├── Amount
│           └── Status
└── Pagination
```

#### Withdrawal Request (`/guide/withdrawals/new`)

**API Endpoint:** `POST /api/guide/withdrawals`

**Components:**
```
WithdrawalRequestPage
├── BalanceSummary
│   └── AvailableBalance
├── WithdrawalForm
│   ├── AmountInput (100-50000 SAR)
│   ├── BankAccountSelect
│   └── AddBankAccountLink
├── WithdrawalPreview
│   ├── Amount
│   ├── BankDetails
│   └── EstimatedArrival
├── SubmitButton
└── WithdrawalHistory
    └── WithdrawalCard[]
```

---

### 6. Guide Profile (`/guide/profile`)

**API Endpoints:**
- `GET /api/auth/me`
- `PUT /api/guide/profile`

**Components:**
```
GuideProfilePage
├── ProfileHeader
│   ├── CoverImageUploader
│   ├── ProfileImageUploader
│   └── VerificationStatus
├── BasicInfoForm
│   ├── FirstNameInput
│   ├── LastNameInput
│   ├── PhoneInput
│   └── EmailInput (readonly)
├── ProfessionalInfoForm
│   ├── BioTextarea
│   ├── LanguagesMultiSelect
│   ├── SpecialtiesMultiSelect
│   └── HourlyRateInput
├── SocialLinksForm
│   ├── InstagramInput
│   ├── TwitterInput
│   ├── FacebookInput
│   ├── LinkedInInput
│   └── WebsiteInput
├── BankAccountsSection
│   ├── BankAccountCard[]
│   └── AddBankAccountButton
├── PasswordSection
│   └── ChangePasswordButton
└── SaveButton
```

---

### 7. Availability Calendar (`/guide/availability`)

**API Endpoints:**
- `GET /api/guide/availability`
- `PUT /api/guide/availability`

**Components:**
```
AvailabilityPage
├── CalendarView
│   ├── MonthNavigation
│   ├── CalendarGrid
│   │   └── DayCell[] (clickable)
│   └── Legend
├── WeeklyScheduleEditor
│   └── DayScheduleRow[]
│       ├── DayName
│       ├── AvailableToggle
│       └── TimeSlotPicker[]
├── BlockedDatesSection
│   ├── BlockedDatesList
│   └── AddBlockedDateButton
└── SaveButton
```

---

## Admin Screens

### 1. Admin Dashboard (`/admin/dashboard`)

**API Endpoint:** `GET /api/admin/dashboard`

**Components:**
```
AdminDashboardPage
├── StatsOverview
│   ├── StatCard (Total Tourists)
│   ├── StatCard (Total Guides)
│   ├── StatCard (Pending Guides)
│   ├── StatCard (Total Bookings)
│   ├── StatCard (Total Revenue)
│   └── StatCard (Pending Withdrawals)
├── AlertsSection
│   ├── PendingGuideApprovals
│   ├── PendingWithdrawals
│   └── ReportedReviews
├── ChartsSection
│   ├── RevenueChart
│   ├── BookingsChart
│   └── UserGrowthChart
├── RecentActivityFeed
│   └── ActivityItem[]
└── QuickActions
    ├── ManageGuidesButton
    ├── ManageWithdrawalsButton
    └── ViewReportsButton
```

---

### 2. Guide Management (`/admin/guides`)

**API Endpoints:**
- `GET /api/admin/guides`
- `GET /api/admin/guides/pending`

**Components:**
```
AdminGuidesPage
├── PageHeader
├── TabNavigation (All, Pending, Verified, Suspended)
├── FilterBar
│   ├── SearchInput
│   ├── StatusFilter
│   └── DateRangePicker
├── GuidesTable
│   └── GuideRow[]
│       ├── Avatar
│       ├── Name
│       ├── Email
│       ├── VerificationStatus
│       ├── AccountStatus
│       ├── TripCount
│       ├── Rating
│       ├── JoinDate
│       └── ActionMenu
├── Pagination
└── BulkActions
```

**Guide Actions:**
| Status | Actions |
|--------|---------|
| Pending | View, Approve, Reject, Request Docs |
| Verified | View, Suspend, Delete |
| Suspended | View, Reactivate, Delete |

---

### 3. Guide Details (`/admin/guides/:id`)

**API Endpoint:** `GET /api/admin/guides/:id`

**Components:**
```
AdminGuideDetailsPage
├── BackButton
├── GuideHeader
│   ├── Avatar
│   ├── Name
│   ├── Email
│   ├── VerificationBadge
│   └── AccountStatus
├── TabNavigation
├── ProfileTab
│   ├── BasicInfo
│   ├── ProfessionalInfo
│   ├── Documents
│   └── BankAccounts
├── TripsTab
│   └── TripsList
├── BookingsTab
│   └── BookingsList
├── EarningsTab
│   └── EarningsOverview
├── ReviewsTab
│   └── ReviewsList
├── AuditTab
│   └── AuditLogList
└── ActionPanel
    ├── ApproveButton (if pending)
    ├── RejectButton (if pending)
    ├── SuspendButton
    ├── ReactivateButton
    └── DeleteButton
```

---

### 4. Tourist Management (`/admin/tourists`)

**API Endpoints:**
- `GET /api/admin/tourists`
- `GET /api/admin/tourists/:id`

**Components:**
```
AdminTouristsPage
├── PageHeader
├── FilterBar
│   ├── SearchInput
│   ├── StatusFilter
│   └── DateRangePicker
├── TouristsTable
│   └── TouristRow[]
│       ├── Avatar
│       ├── Name
│       ├── Email
│       ├── Phone
│       ├── Status
│       ├── BookingCount
│       ├── JoinDate
│       └── ActionMenu
├── Pagination
└── BulkActions
```

---

### 5. Booking Management (`/admin/bookings`)

**API Endpoints:**
- `GET /api/admin/bookings`
- `PUT /api/admin/bookings/:id/cancel`
- `POST /api/admin/bookings/:id/refund`

**Components:**
```
AdminBookingsPage
├── PageHeader
├── FilterBar
│   ├── StatusFilter
│   ├── DateRangePicker
│   ├── TripFilter
│   └── SearchInput
├── BookingsTable
│   └── BookingRow[]
│       ├── Reference
│       ├── Trip
│       ├── Tourist
│       ├── Guide
│       ├── Date
│       ├── Amount
│       ├── Status
│       └── ActionMenu
├── Pagination
└── ExportButton
```

**Admin Booking Actions:**
- View Details
- Cancel Booking
- Process Refund

---

### 6. Withdrawal Management (`/admin/withdrawals`)

**API Endpoints:**
- `GET /api/admin/withdrawals/pending`
- `POST /api/admin/withdrawals/:id/approve`
- `POST /api/admin/withdrawals/:id/reject`

**Components:**
```
AdminWithdrawalsPage
├── PageHeader
├── TabNavigation (Pending, Approved, Rejected, Completed)
├── PendingWithdrawalsTable
│   └── WithdrawalRow[]
│       ├── GuideName
│       ├── Amount
│       ├── BankDetails
│       ├── RequestDate
│       ├── GuideBalance
│       └── ActionButtons (Approve, Reject)
├── Pagination
└── ProcessingQueue
```

**Withdrawal Details Modal:**
```
WithdrawalDetailsModal
├── GuideInfo
├── WithdrawalAmount
├── BankAccountDetails
├── GuideEarningsHistory
├── NotesInput
└── ActionButtons
    ├── ApproveButton
    └── RejectButton (with reason)
```

---

### 7. Review Moderation (`/admin/reviews`)

**API Endpoints:**
- `GET /api/admin/reviews`
- `GET /api/admin/reviews/reported`
- `PUT /api/admin/reviews/:id/hide`
- `DELETE /api/admin/reviews/:id`

**Components:**
```
AdminReviewsPage
├── PageHeader
├── TabNavigation (All, Reported)
├── ReviewsTable
│   └── ReviewRow[]
│       ├── TouristName
│       ├── TripTitle
│       ├── Rating
│       ├── Comment (truncated)
│       ├── Status
│       ├── ReportFlag
│       ├── Date
│       └── ActionMenu
├── Pagination
└── EmptyState
```

**Review Actions:**
| Status | Actions |
|--------|---------|
| Visible | View, Hide, Delete |
| Hidden | View, Unhide, Delete |
| Reported | View, Hide, Delete, Dismiss Report |

---

### 8. Analytics Dashboard (`/admin/analytics`)

**API Endpoints:**
- `GET /api/admin/analytics/revenue`
- `GET /api/admin/analytics/bookings`
- `GET /api/admin/analytics/users`
- `GET /api/admin/analytics/guides`
- `GET /api/admin/analytics/trips`

**Components:**
```
AdminAnalyticsPage
├── PeriodSelector (Week, Month, Year)
├── RevenueSection
│   ├── RevenueChart
│   ├── TotalRevenue
│   ├── PlatformFees
│   └── GrowthPercentage
├── BookingsSection
│   ├── BookingsChart
│   ├── TotalBookings
│   ├── CompletionRate
│   └── CancellationRate
├── UsersSection
│   ├── UserGrowthChart
│   ├── NewTourists
│   ├── NewGuides
│   └── ActiveUsers
├── TopPerformers
│   ├── TopGuides
│   └── TopTrips
└── ExportReportButton
```

---

## Shared Components

### Navigation Components

```
// Main Navigation
Header
├── Logo
├── NavLinks (context-aware)
├── SearchBar (optional)
├── NotificationBell
└── UserMenu
    ├── Avatar
    ├── UserName
    ├── ProfileLink
    └── LogoutButton

// Sidebar (Admin/Guide portals)
Sidebar
├── Logo
├── NavSection[]
│   ├── SectionTitle
│   └── NavItem[]
│       ├── Icon
│       ├── Label
│       └── Badge (optional)
└── CollapseToggle

// Footer
Footer
├── FooterLinks[]
├── SocialLinks[]
└── Copyright
```

### Card Components

```
// Trip Card
TripCard
├── Image
├── WishlistButton (heart icon)
├── Title
├── Destination
├── DurationBadge
├── Rating
├── Price
└── ViewButton

// Booking Card
BookingCard
├── TripThumbnail
├── TripTitle
├── DateBadge
├── StatusBadge
├── GuestCount
├── Price
└── ActionButtons

// Review Card
ReviewCard
├── TouristAvatar
├── TouristName
├── Rating (stars)
├── Comment
├── Date
├── GuideResponse (if exists)
└── ActionMenu

// Stat Card
StatCard
├── Icon
├── Value
├── Label
└── TrendIndicator (optional)
```

### Form Components

```
// Input Components
TextInput
├── Label
├── Input
├── HelperText
└── ErrorMessage

NumberInput
├── Label
├── Input (type=number)
├── Min/Max display
└── ErrorMessage

TextArea
├── Label
├── Textarea
├── CharacterCount
└── ErrorMessage

Select
├── Label
├── SelectTrigger
├── SelectContent
│   └── SelectItem[]
└── ErrorMessage

MultiSelect
├── Label
├── SelectedTags
├── Dropdown
│   └── Option[]
└── ErrorMessage

DatePicker
├── Label
├── DateInput
├── CalendarPopup
└── ErrorMessage

DateRangePicker
├── Label
├── FromDate
├── ToDate
└── Presets (Today, This Week, etc.)

FileUploader
├── DropZone
├── FilePreview[]
├── ProgressBar
└── ErrorMessage
```

### Table Components

```
DataTable
├── TableHeader
│   └── HeaderCell[] (sortable)
├── TableBody
│   └── TableRow[]
│       └── TableCell[]
├── Pagination
│   ├── PageInfo
│   ├── PageSizeSelect
│   └── PageButtons
└── EmptyState
```

### Modal Components

```
Modal
├── Overlay
├── ModalContent
│   ├── ModalHeader
│   │   ├── Title
│   │   └── CloseButton
│   ├── ModalBody
│   └── ModalFooter
│       └── ActionButtons

ConfirmModal
├── Icon (warning/danger/success)
├── Title
├── Message
├── CancelButton
└── ConfirmButton

AlertModal
├── Icon
├── Title
├── Message
└── CloseButton
```

### Feedback Components

```
Toast
├── Icon
├── Message
└── CloseButton

LoadingSpinner
├── Spinner
└── LoadingText (optional)

EmptyState
├── Illustration
├── Title
├── Description
└── ActionButton

ErrorState
├── ErrorIcon
├── ErrorMessage
├── RetryButton
└── BackButton
```

---

## Forms Specification

### Tourist Registration Form

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| firstName | text | Yes | 2-50 chars |
| lastName | text | Yes | 2-50 chars |
| email | email | Yes | Valid email, unique |
| phone | tel | Yes | Valid phone format |
| password | password | Yes | Min 8 chars |
| confirmPassword | password | Yes | Must match password |
| nationality | select | No | From country list |
| preferredLanguage | select | No | Default: en |
| termsAccepted | checkbox | Yes | Must be checked |

### Guide Registration Form

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| firstName | text | Yes | 2-50 chars |
| lastName | text | Yes | 2-50 chars |
| email | email | Yes | Valid email, unique |
| phone | tel | Yes | Valid phone format |
| password | password | Yes | Min 8 chars |
| confirmPassword | password | Yes | Must match password |
| bio | textarea | No* | 50-2000 chars (*required later) |
| languages | multiselect | No* | Max 10 |
| specialties | multiselect | No* | Max 10 |
| hourlyRate | number | No* | 50-2000 SAR |

### Create Trip Form

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| title | text | Yes | 5-200 chars |
| description | textarea | Yes | Min 50 chars |
| destination | select | Yes | From KSA_DESTINATIONS |
| categories | multiselect | No | From TRIP_CATEGORIES |
| languages | multiselect | No | From SUPPORTED_LANGUAGES |
| durationHours | number | Yes | Min 1 |
| durationDays | number | No | Min 1 if provided |
| maxParticipants | number | Yes | 1-20 |
| price | number | Yes | Min 0 |
| currency | select | No | Default: SAR |
| includedServices | tags | Yes | Array of strings |
| excludedServices | tags | Yes | Array of strings |
| meetingPoint.name | text | Yes | |
| meetingPoint.address | text | Yes | |
| meetingPoint.latitude | number | No | |
| meetingPoint.longitude | number | No | |
| meetingPoint.instructions | textarea | No | |
| startDates | multidate | No | Future dates |
| images | file[] | No | Max 20, image types |

### Create Booking Form

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| tripId | hidden | Yes | Valid UUID |
| tripDate | date | Yes | From available dates |
| numberOfPeople | number | Yes | 1-20, <= available |
| specialRequests | textarea | No | Max 500 chars |

### Create Review Form

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| tripId | hidden | Conditional | Required if no guideId |
| guideId | hidden | Conditional | Required if no tripId |
| rating | stars | Yes | 1-5 |
| title | text | Yes | 5-200 chars |
| comment | textarea | Yes | 10-2000 chars |
| images | file[] | No | Max 5, image types |

### Withdrawal Request Form

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| amount | number | Yes | 100-50000 SAR, <= available |
| bankAccountId | select | Yes | From user's bank accounts |

### Bank Account Form

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| iban | text | Yes | Valid IBAN format |
| bankName | text | Yes | |
| accountHolderName | text | Yes | |
| isDefault | checkbox | No | |

---

## Tables Specification

### Bookings Table (Tourist/Guide/Admin)

| Column | Type | Sortable | Filterable |
|--------|------|----------|------------|
| Reference | text | No | Yes (search) |
| Trip | link | No | Yes (select) |
| Date | date | Yes | Yes (range) |
| Guests | number | Yes | No |
| Total | currency | Yes | No |
| Status | badge | No | Yes (select) |
| Actions | menu | No | No |

### Trips Table (Guide/Admin)

| Column | Type | Sortable | Filterable |
|--------|------|----------|------------|
| Image | thumbnail | No | No |
| Title | text | Yes | Yes (search) |
| Destination | text | No | Yes (select) |
| Price | currency | Yes | Yes (range) |
| Rating | stars | Yes | Yes (min) |
| Bookings | number | Yes | No |
| Status | badge | No | Yes (select) |
| Actions | menu | No | No |

### Guides Table (Admin)

| Column | Type | Sortable | Filterable |
|--------|------|----------|------------|
| Avatar | image | No | No |
| Name | text | Yes | Yes (search) |
| Email | text | No | Yes (search) |
| Verification | badge | No | Yes (select) |
| Status | badge | No | Yes (select) |
| Trips | number | Yes | No |
| Rating | stars | Yes | No |
| Joined | date | Yes | Yes (range) |
| Actions | menu | No | No |

### Tourists Table (Admin)

| Column | Type | Sortable | Filterable |
|--------|------|----------|------------|
| Avatar | image | No | No |
| Name | text | Yes | Yes (search) |
| Email | text | No | Yes (search) |
| Phone | text | No | No |
| Status | badge | No | Yes (select) |
| Bookings | number | Yes | No |
| Joined | date | Yes | Yes (range) |
| Actions | menu | No | No |

### Withdrawals Table (Admin)

| Column | Type | Sortable | Filterable |
|--------|------|----------|------------|
| Guide | link | No | Yes (search) |
| Amount | currency | Yes | Yes (range) |
| Bank | text | No | No |
| Status | badge | No | Yes (select) |
| Requested | date | Yes | Yes (range) |
| Actions | menu | No | No |

### Transactions Table (Guide)

| Column | Type | Sortable | Filterable |
|--------|------|----------|------------|
| Date | date | Yes | Yes (range) |
| Description | text | No | Yes (search) |
| Type | badge | No | Yes (select) |
| Amount | currency | Yes | No |
| Status | badge | No | Yes (select) |

---

## Navigation Structure

### Public Navigation

```
┌────────────────────────────────────────────────────┐
│ Logo    [Trips] [Destinations]     [Login] [Register] │
└────────────────────────────────────────────────────┘
```

### Tourist Navigation

```
┌────────────────────────────────────────────────────┐
│ Logo    [Trips] [My Bookings] [Wishlist]   🔔 [User ▼] │
└────────────────────────────────────────────────────┘

User Menu:
├── My Profile
├── My Reviews
├── Notifications
├── Settings
└── Logout
```

### Guide Navigation (Sidebar)

```
┌────────────────┐
│ Logo           │
├────────────────┤
│ 📊 Dashboard   │
├────────────────┤
│ TRIPS          │
│ 📋 My Trips    │
│ ➕ Create Trip │
├────────────────┤
│ BOOKINGS       │
│ 📅 Bookings    │
│ 📆 Calendar    │
├────────────────┤
│ EARNINGS       │
│ 💰 Earnings    │
│ 🏦 Withdrawals │
├────────────────┤
│ OTHER          │
│ ⭐ Reviews     │
│ 🔔 Notifications│
│ 👤 Profile     │
└────────────────┘
```

### Admin Navigation (Sidebar)

```
┌────────────────┐
│ Logo           │
├────────────────┤
│ 📊 Dashboard   │
├────────────────┤
│ USERS          │
│ 🧭 Guides      │
│ 👥 Tourists    │
├────────────────┤
│ CONTENT        │
│ 🗺️ Trips       │
│ 📝 Reviews     │
├────────────────┤
│ OPERATIONS     │
│ 📦 Bookings    │
│ 💸 Withdrawals │
├────────────────┤
│ ANALYTICS      │
│ 📈 Reports     │
│ 📜 Audit Logs  │
└────────────────┘
```

---

## Screen Count Summary

| Portal | Screens | Description |
|--------|---------|-------------|
| **Public** | 6 | Home, Trips, Trip Details, Booking Lookup, Login, Register |
| **Tourist** | 7 | Dashboard, Bookings, Booking Details, Wishlist, Reviews, Profile, Notifications |
| **Guide** | 12 | Dashboard, Trips, Create/Edit Trip, Bookings, Booking Details, Earnings, Withdrawals, Availability, Reviews, Profile, Notifications |
| **Admin** | 14 | Dashboard, Guides (list/details), Tourists (list/details), Trips (list/details), Bookings (list/details), Withdrawals, Reviews, Analytics, Audit |
| **Total** | **39** | All unique screens |

---

## Version

- **Generated:** Phase 4 of Backend-Driven System Builder
- **Source:** Backend API contracts and access control matrix
- **Date:** Generated automatically

