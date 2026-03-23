# Feature Workflows - Wujha Tourism Platform

This document provides detailed workflows for all major features in the Wujha Tourism Platform, including process flows, business rules, and API endpoints.

## Table of Contents

1. [User Registration & Authentication](#1-user-registration--authentication)
2. [Trip Discovery & Search](#2-trip-discovery--search)
3. [Trip Booking Flow](#3-trip-booking-flow)
4. [Booking Management](#4-booking-management)
5. [Payment & Refund Processing](#5-payment--refund-processing)
6. [Review System](#6-review-system)
7. [Guide Verification Process](#7-guide-verification-process)
8. [Withdrawal Processing](#8-withdrawal-processing)
9. [Content Moderation](#9-content-moderation)
10. [Analytics & Reporting](#10-analytics--reporting)

---

## 1. User Registration & Authentication

### Feature Description
Secure user registration and authentication system supporting tourists, guides, and admins with email verification and JWT-based sessions.

### Actors Involved
- **Guest Users** (for registration)
- **Registered Users** (tourists, guides, admins)
- **System** (email service, token generator)

### Preconditions
- User has valid email address
- Email service is operational
- Database is accessible

---

### 1.1 Tourist Registration Workflow

#### Main Flow
1. User navigates to registration page
2. User enters required information:
   - Full name
   - Email address
   - Password (min 8 characters)
   - Phone number
   - Nationality (optional)
3. System validates input:
   - Email format
   - Password strength
   - Phone format
4. System checks email uniqueness
5. System hashes password using bcrypt
6. System creates tourist account with status "UNVERIFIED"
7. System generates email verification token
8. System sends welcome email
9. System sends verification email with link
10. System returns success response
11. User receives confirmation message

#### Alternative Flows
**A1: Email Already Exists**
- At step 4: System detects existing email
- System returns error: "Email already registered"
- User can try logging in or use forgot password

**A2: Invalid Input**
- At step 3: System detects validation errors
- System returns specific validation messages
- User corrects input and resubmits

**A3: Email Service Failure**
- At step 8-9: Email service unavailable
- System creates account but flags for manual verification
- User can request email resend later

#### Exception Flows
**E1: Database Connection Failure**
- System returns 503 Service Unavailable
- User is asked to try again later
- Incident is logged for investigation

**E2: Token Generation Failure**
- System logs error
- Account is created without verification token
- Admin can manually verify account

#### Postconditions
- Tourist account exists in database
- Verification email sent (if service available)
- User can login with limited access until verified

#### Business Rules
- BR1: Email must be unique across all user types
- BR2: Password must contain uppercase, lowercase, and number
- BR3: Verification token expires after 24 hours
- BR4: Unverified users have limited access
- BR5: Phone number must be valid Saudi format (+966)

#### API Endpoints
```
POST /api/auth/register/tourist
Body: {
  name: string,
  email: string,
  password: string,
  phone: string,
  nationality?: string
}
Response: {
  success: boolean,
  user: Tourist,
  message: string
}
```

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth Service
    participant D as Database
    participant E as Email Service

    U->>F: Enter Registration Details
    F->>A: POST /api/auth/register/tourist
    A->>A: Validate Input
    A->>D: Check Email Exists
    D-->>A: Email Not Found
    A->>A: Hash Password
    A->>D: Create Tourist Account
    D-->>A: Account Created
    A->>A: Generate Token
    A->>E: Send Welcome Email
    A->>E: Send Verification Email
    E-->>A: Email Sent
    A-->>F: Return Success
    F-->>U: Show Confirmation Message
```

---

### 1.2 Guide Registration Workflow

#### Main Flow
1. User navigates to guide registration page
2. User enters personal information
3. User enters professional information:
   - Bio and description
   - Languages spoken
   - Specialties
   - Hourly rate
4. User uploads required documents:
   - National ID or passport
   - Tourism license
   - Professional certifications
5. System validates all inputs
6. System creates guide account with status "PENDING"
7. System uploads documents to secure storage
8. System creates verification request
9. System notifies admins of new guide
10. System sends confirmation email to guide
11. Guide receives pending verification message

#### Alternative Flows
**A1: Missing Documents**
- At step 4: User doesn't upload all required docs
- System shows which documents are missing
- User can save as draft and complete later

**A2: Invalid License**
- At step 5: System detects expired or invalid license
- System requests valid license
- Application remains in draft state

#### Postconditions
- Guide account created with PENDING status
- Documents stored securely
- Admin receives verification task
- Guide can login but has limited access

#### Business Rules
- BR1: Guide must upload national ID or passport
- BR2: Tourism license must be valid and not expired
- BR3: Minimum hourly rate: 100 SAR
- BR4: Bio must be 50-500 characters
- BR5: At least 2 languages required
- BR6: Verification pending guides cannot create trips

#### API Endpoints
```
POST /api/auth/register/guide
Body: {
  name: string,
  email: string,
  password: string,
  phone: string,
  bio: string,
  languages: string[],
  specialties: string[],
  hourlyRate: number
}

POST /api/guides/documents/upload
Body: FormData {
  documentType: string,
  file: File
}
```

---

### 1.3 Login Workflow

#### Main Flow
1. User enters email and password
2. System validates input format
3. System finds user by email
4. System verifies password hash
5. System checks account status (active/suspended)
6. System checks verification status (for guides)
7. System generates JWT token (expires in 24h)
8. System generates refresh token (expires in 30d)
9. System updates last login timestamp
10. System returns authentication result
11. User is redirected to dashboard

#### Alternative Flows
**A1: Invalid Credentials**
- At step 3-4: Email not found or password incorrect
- System returns generic "Invalid credentials" message
- After 5 failed attempts, account is temporarily locked

**A2: Suspended Account**
- At step 5: Account status is SUSPENDED
- System returns "Account suspended" message
- User is directed to contact support

**A3: Unverified Guide**
- At step 6: Guide verification is PENDING
- System allows login but restricts features
- User sees verification pending message

#### Business Rules
- BR1: JWT token expires after 24 hours
- BR2: Refresh token expires after 30 days
- BR3: 5 failed login attempts locks account for 30 minutes
- BR4: Admin tokens expire after 8 hours
- BR5: Login from new device requires email confirmation

#### API Endpoints
```
POST /api/auth/login
Body: {
  email: string,
  password: string
}
Response: {
  token: string,
  refreshToken: string,
  user: User,
  expiresAt: Date
}
```

---

## 2. Trip Discovery & Search

### Feature Description
Powerful search and filtering system allowing users to discover trips across Saudi Arabia based on multiple criteria.

### Actors Involved
- **Guest Users**
- **Registered Tourists**
- **Guides** (viewing their own trips)
- **System** (search engine, filter logic)

### Preconditions
- Trips are published in the database
- Search indices are up to date

---

### Main Flow
1. User navigates to trips page
2. System loads default trip list (published trips)
3. User can apply filters:
   - **Destination**: Select from KSA cities
   - **Date Range**: Specific dates or date ranges
   - **Price Range**: Min/Max price slider
   - **Rating**: Minimum rating filter
   - **Duration**: Hours/Days
   - **Category**: Adventure, Cultural, Family, etc.
4. User can enter search query (keywords)
5. System applies filters and search
6. System sorts results by:
   - Relevance (default for search)
   - Price (low to high / high to low)
   - Rating (highest first)
   - Date (upcoming first)
   - Popularity (booking count)
7. System applies pagination (20 per page)
8. System returns trip results
9. User can view trip details by clicking

#### Alternative Flows
**A1: No Results Found**
- At step 8: No trips match criteria
- System shows "No trips found" message
- System suggests relaxing filters
- System shows popular trips as alternatives

**A2: Search Query**
- User enters keywords instead of filters
- System searches in: title, description, destination, itinerary
- System ranks by relevance
- System highlights matching terms

**A3: Saved Search**
- Registered tourist saves filter combination
- System stores search criteria
- User can quickly re-apply saved search

#### Business Rules
- BR1: Only PUBLISHED trips are shown to non-admin users
- BR2: Trips with past dates are automatically hidden
- BR3: Results show trips with available capacity
- BR4: Default sorting: upcoming date + rating
- BR5: Search is case-insensitive
- BR6: Results cached for 5 minutes

#### API Endpoints
```
GET /api/trips/search
Query Parameters: {
  destination?: string,
  startDate?: Date,
  endDate?: Date,
  minPrice?: number,
  maxPrice?: number,
  minRating?: number,
  category?: string,
  duration?: number,
  sort?: 'price_asc'|'price_desc'|'rating'|'date',
  page?: number,
  limit?: number,
  query?: string
}
Response: {
  trips: Trip[],
  total: number,
  page: number,
  totalPages: number,
  filters: AppliedFilters
}
```

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant S as Search Service
    participant D as Database
    participant C as Cache

    U->>F: Apply Filters/Search
    F->>S: GET /api/trips/search
    S->>C: Check Cache
    alt Cache Hit
        C-->>S: Return Cached Results
    else Cache Miss
        S->>D: Query Trips
        D-->>S: Return Trips
        S->>S: Apply Filters
        S->>S: Sort Results
        S->>C: Cache Results
    end
    S-->>F: Return Trip List
    F-->>U: Display Trips
```

---

## 3. Trip Booking Flow

### Feature Description
Complete booking process from trip selection to payment confirmation, supporting both guest and registered tourists.

### Actors Involved
- **Guest User** or **Registered Tourist**
- **Booking Service**
- **Payment Gateway**
- **Email Service**
- **Guide** (receives notification)

---

### Main Flow
1. User selects a trip
2. System displays trip details and availability
3. User selects booking date
4. System validates date availability
5. User enters number of people (1-20)
6. System calculates total price:
   - Base price × number of people
   - Service fee (10%)
   - Tax (15%)
7. User reviews price breakdown
8. **Guest Path**: User enters email and phone
   **Tourist Path**: System uses account info
9. User enters payment details:
   - Credit/Debit card
   - Apple Pay / Mada / STC Pay
10. System processes payment
11. System creates booking with CONFIRMED status
12. System generates ticket with QR code
13. System generates invoice
14. System sends confirmation email with:
    - Booking reference
    - Ticket PDF
    - Invoice PDF
15. System notifies guide of new booking
16. User sees success page with booking details

#### Alternative Flows
**A1: Date Unavailable**
- At step 4: Selected date not available
- System shows alternative dates
- User selects different date

**A2: Insufficient Capacity**
- At step 5: Requested people exceeds capacity
- System shows maximum available capacity
- User adjusts number or selects different trip

**A3: Payment Failed**
- At step 10: Payment gateway returns error
- System does NOT create booking
- User can retry payment or use different method
- System logs failed payment attempt

**A4: Saved Payment Method**
- At step 9: Tourist selects saved card
- System uses stored payment method
- Faster checkout process

#### Exception Flows
**E1: Email Service Down**
- At step 14: Email fails to send
- Booking is still created
- System queues email for retry
- User can download ticket/invoice from portal

**E2: QR Generation Failed**
- At step 12: QR code service error
- Booking created without QR code
- Manual QR regeneration triggered
- User notified of delay

#### Postconditions
- Booking record created in database
- Payment processed and recorded
- Ticket and invoice generated
- Email sent to tourist
- Guide notified
- Calendar updated

#### Business Rules
- BR1: Maximum 20 people per booking
- BR2: Cannot book more than 365 days in advance
- BR3: Cannot book trips in the past
- BR4: Service fee: 10% of base price
- BR5: Tax: 15% of (base price + service fee)
- BR6: Payment must complete for booking confirmation
- BR7: Booking reference format: BK-YYYYMMDD-XXXXX
- BR8: Ticket is valid until trip end date
- BR9: Guest bookings use email as identifier

#### API Endpoints
```
POST /api/bookings/guest
Body: {
  tripId: string,
  date: Date,
  numberOfPeople: number,
  guestEmail: string,
  guestPhone: string,
  paymentMethod: PaymentMethodDTO
}

POST /api/bookings/registered
Body: {
  tripId: string,
  date: Date,
  numberOfPeople: number,
  paymentMethodId?: string
}

GET /api/bookings/:bookingId
Headers: { Authorization: Bearer <token> }

GET /api/bookings/guest/lookup
Query: { reference: string, email: string }
```

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Booking Service
    participant P as Payment Gateway
    participant D as Database
    participant T as Ticket Service
    participant E as Email Service
    participant G as Guide

    U->>F: Select Trip & Date
    F->>B: Check Availability
    B->>D: Query Trip Availability
    D-->>B: Available
    B-->>F: Show Price Breakdown
    F->>U: Display Total Price
    U->>F: Enter Payment Details
    F->>B: Create Booking
    B->>P: Process Payment
    P-->>B: Payment Success
    B->>D: Create Booking Record
    D-->>B: Booking Created
    B->>T: Generate Ticket & QR
    T-->>B: Ticket Generated
    B->>T: Generate Invoice
    T-->>B: Invoice Generated
    B->>E: Send Confirmation Email
    E-->>U: Email with Ticket & Invoice
    B->>G: Notify New Booking
    B-->>F: Return Booking Details
    F-->>U: Show Success Page
```

---

## 3.5. Trip Creation (Guide)

### Feature Description
Comprehensive trip creation system allowing verified guides to create and publish trips with complete itineraries and details.

### Actors Involved
- **Verified Guide** (creates trips)
- **Trip Management Service**
- **Database**
- **Validation Service**

### Preconditions
- Guide account must be verified (VERIFIED status)
- Guide must be authenticated
- All required trip information provided

---

### Main Flow
1. Guide navigates to "Create Trip" page
2. System verifies guide verification status
3. Guide enters trip basic information:
   - **Title**: Descriptive trip name (min 10 characters)
   - **Description**: Detailed trip description (50-1000 characters)
   - **Destination**: Saudi city/location
   - **Category**: Adventure, Cultural, Family, etc.
4. Guide sets trip parameters:
   - **Duration**: Hours and/or days
   - **Max Participants**: 1-50 people
   - **Price**: Per person in SAR (min 100 SAR)
   - **Languages**: Languages offered during trip
5. Guide uploads trip images (1-5 photos)
6. Guide defines included/excluded services
7. Guide sets meeting point:
   - Location name
   - Address
   - GPS coordinates
   - Instructions
8. Guide creates itinerary (optional but recommended):
   - Multiple itinerary items with times
   - Descriptions and locations
9. Guide selects available start dates
10. System validates all trip data:
    - Required fields present
    - Price within acceptable range
    - Images format and size
    - Meeting point coordinates valid
11. Guide previews trip
12. Guide clicks "Publish Trip"
13. System creates trip record with PUBLISHED status
14. System generates trip ID
15. System adds trip to guide's portfolio
16. System sends confirmation to guide
17. Trip appears in search results
18. Guide sees success message

#### Alternative Flows
**A1: Guide Not Verified**
- At step 2: Guide verification status is not VERIFIED
- System returns error: "Guide must be verified to create trips"
- System shows current verification status
- Guide cannot proceed

**A2: Validation Errors**
- At step 10: System detects validation errors
- System returns specific error messages
- Guide corrects errors and resubmits
- Guide can save as draft

**A3: Save as Draft**
- Guide can save incomplete trip as draft
- Status set to DRAFT instead of PUBLISHED
- Trip not visible in public search
- Guide can complete and publish later

**A4: Image Upload Fails**
- At step 5: Image service unavailable
- System allows trip creation without images
- Guide can add images later
- Trip shows placeholder images

#### Exception Flows
**E1: Database Error**
- System returns 500 error
- Trip not created
- Guide data not affected
- User can retry after system recovery

**E2: Concurrent Edit**
- Multiple sessions editing same draft
- System uses last-write-wins
- Warning shown to guide

#### Postconditions
- Trip record created in database
- Trip visible in search (if PUBLISHED)
- Guide can manage trip from dashboard
- Analytics tracking initiated
- Trip appears on guide's profile

#### Business Rules
- BR1: Only VERIFIED guides can create trips
- BR2: Minimum price: 100 SAR per person
- BR3: Maximum participants: 50 people
- BR4: Trip title must be unique for guide
- BR5: At least one image recommended
- BR6: Meeting point coordinates must be in Saudi Arabia
- BR7: Start dates must be in the future
- BR8: Trip status defaults to PUBLISHED
- BR9: Guide languages used if trip languages not specified
- BR10: Duration must be at least 1 hour

#### API Endpoints
```
POST /api/trips
Headers: { Authorization: Bearer <guide-token> }
Body: {
  title: string,
  description: string,
  destination: string,
  durationHours: number,
  durationDays?: number,
  maxParticipants: number,
  price: number,
  currency?: string,
  includedServices: string[],
  excludedServices: string[],
  meetingPoint: {
    name: string,
    address: string,
    latitude: number,
    longitude: number,
    instructions?: string
  },
  itinerary?: ItineraryItem[],
  startDates: Date[],
  categories: string[],
  languages?: string[],
  images?: string[]
}
Response: {
  success: boolean,
  trip: Trip,
  message: string
}
```

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant G as Guide
    participant F as Frontend
    participant A as Auth Middleware
    participant T as Trip Service
    participant V as Validation Service
    participant D as Database
    participant S as Storage Service

    G->>F: Navigate to Create Trip
    F->>A: Authenticate Request
    A-->>F: Guide Authenticated
    F->>T: Check Guide Verification
    T->>D: Get Guide Details
    D-->>T: Guide Data (VERIFIED)
    T-->>F: Verification Confirmed
    
    G->>F: Enter Trip Details
    G->>F: Upload Images
    F->>S: Upload Trip Images
    S-->>F: Image URLs
    
    G->>F: Click "Publish Trip"
    F->>T: POST /api/trips
    T->>A: Verify Guide Token
    A-->>T: Guide ID Extracted
    
    T->>D: Check Guide Verification
    D-->>T: Guide VERIFIED Status
    
    T->>V: Validate Trip Data
    V->>V: Check Required Fields
    V->>V: Validate Price Range
    V->>V: Validate Coordinates
    V-->>T: Validation Passed
    
    T->>T: Generate Trip ID
    T->>T: Set Status = PUBLISHED
    T->>T: Set Initial Rating = 0
    
    T->>D: Create Trip Record
    D-->>T: Trip Created
    
    T-->>F: Return Trip Details
    F-->>G: Show Success Message
    F->>F: Redirect to Trip Page
```

#### Error Handling

**Unverified Guide Error**:
```json
{
  "success": false,
  "error": {
    "code": "GUIDE_NOT_VERIFIED",
    "message": "Guide must be verified to create trips",
    "currentStatus": "PENDING"
  }
}
```

**Validation Error**:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid trip data provided",
    "details": [
      "Price must be at least 100 SAR",
      "Title must be at least 10 characters"
    ]
  }
}
```

---

## 4. Booking Management

### Feature Description
Comprehensive booking management for tourists including viewing history, canceling, and rescheduling bookings.

### Actors Involved
- **Registered Tourist**
- **Guide**
- **Admin** (for support operations)

---

### 4.1 View Booking History

#### Main Flow
1. Tourist logs in and navigates to "My Bookings"
2. System loads tourist's bookings
3. System categorizes bookings:
   - **Upcoming**: Confirmed, date in future
   - **Pending**: Awaiting guide confirmation
   - **Completed**: Trip date passed
   - **Cancelled**: Cancelled bookings
4. Tourist can filter by status
5. Tourist can search by trip name or reference
6. Tourist clicks booking to view details
7. System displays:
   - Booking reference
   - Trip details
   - Date and time
   - Number of people
   - Total paid
   - Booking status
   - Ticket (if confirmed)
   - Invoice

#### Business Rules
- BR1: Only registered tourists can view booking history
- BR2: Bookings sorted by date (newest first)
- BR3: Completed bookings show review option
- BR4: Cancelled bookings show refund status

---

### 4.2 Cancel Booking

#### Main Flow
1. Tourist selects booking to cancel
2. System checks booking status
3. System verifies booking is not already cancelled/completed
4. System calculates time until trip
5. System determines cancellation fee:
   - **24+ hours before**: Free cancellation, 100% refund
   - **Less than 24 hours**: 20% cancellation fee, 80% refund
6. System displays refund amount
7. Tourist confirms cancellation
8. Tourist optionally enters cancellation reason
9. System updates booking status to CANCELLED
10. System processes refund
11. System sends cancellation email to tourist
12. System notifies guide
13. System updates trip availability
14. System logs cancellation in audit trail

#### Alternative Flows
**A1: Cannot Cancel**
- At step 3: Booking already completed or cancelled
- System shows error message
- Tourist cannot proceed

**A2: No Refund Policy**
- Some trips may have no-refund policy
- System shows this before booking
- Cancellation still allowed but no refund

#### Business Rules
- BR1: Free cancellation up to 24 hours before trip
- BR2: Cancellation fee: 20% after free window
- BR3: Refund processed within 5-7 business days
- BR4: Cannot cancel after trip completion
- BR5: Guide receives cancellation notification
- BR6: Trip capacity updated after cancellation

#### API Endpoints
```
DELETE /api/bookings/:bookingId/cancel
Body: {
  reason?: string
}
Response: {
  success: boolean,
  refundAmount: number,
  refundStatus: string,
  message: string
}
```

---

### 4.3 Reschedule Booking

#### Main Flow
1. Tourist selects booking to reschedule
2. System verifies booking is confirmed
3. System shows available alternative dates
4. Tourist selects new date
5. System checks availability for new date
6. System calculates any price difference
7. If price increased: Request additional payment
8. If price decreased: Issue partial refund
9. Tourist confirms reschedule
10. System updates booking date
11. System processes payment/refund if needed
12. System regenerates ticket with new date
13. System sends updated confirmation email
14. System notifies guide of change

#### Business Rules
- BR1: Can reschedule up to 48 hours before trip
- BR2: Only one free reschedule allowed
- BR3: Subsequent reschedules have 50 SAR fee
- BR4: Must reschedule within same trip season
- BR5: Price difference must be settled

---

## 5. Payment & Refund Processing

### Feature Description
Secure payment processing supporting multiple payment methods and automated refund handling.

### Actors Involved
- **Tourist** (guest or registered)
- **Payment Gateway** (Stripe/Hyperpay)
- **Banking System**
- **Admin** (for manual refunds)

---

### 5.1 Payment Processing

#### Main Flow
1. User confirms booking
2. System calculates total amount
3. User selects payment method:
   - Credit/Debit Card (Visa, Mastercard)
   - Mada (Saudi local cards)
   - Apple Pay
   - STC Pay
4. System creates payment intent
5. System redirects to payment gateway
6. User enters payment details
7. Payment gateway validates card
8. Payment gateway processes payment
9. Payment gateway returns result
10. If successful:
    - System creates payment record
    - System confirms booking
    - System sends confirmation
11. If failed:
    - System logs failure
    - System shows error to user
    - User can retry

#### Business Rules
- BR1: Payment must complete within 15 minutes
- BR2: 3D Secure required for cards
- BR3: Payment amount matches booking total
- BR4: Transaction ID stored for reference
- BR5: Failed payments don't create bookings
- BR6: Payment status: PENDING → COMPLETED or FAILED

---

### 5.2 Refund Processing

#### Main Flow
1. Cancellation triggers refund request
2. System calculates refund amount
3. System creates refund record
4. System initiates refund via payment gateway
5. Payment gateway processes refund
6. Refund goes back to original payment method
7. System updates refund status
8. Tourist receives refund confirmation email
9. Refund appears in 5-7 business days

#### Alternative Flows
**A1: Manual Refund Required**
- Payment gateway auto-refund fails
- Admin receives manual refund task
- Admin processes refund manually
- Tourist contacted about timeline

#### Business Rules
- BR1: Refunds go to original payment method
- BR2: Refund processing time: 5-7 business days
- BR3: Partial refunds for late cancellations
- BR4: Refund status: PENDING → PROCESSED
- BR5: Notification sent when refund initiated

#### API Endpoints
```
POST /api/payments/process
Body: {
  bookingId: string,
  paymentMethod: PaymentMethodDTO,
  amount: number,
  currency: string
}

POST /api/payments/refund
Body: {
  paymentId: string,
  amount: number,
  reason: string
}

GET /api/payments/:paymentId/status
```

---

## 6. Review System

### Feature Description
Tourist review and rating system for completed trips and guides.

### Actors Involved
- **Tourist** (writes reviews)
- **Guide** (receives reviews, can respond)
- **Admin** (moderates reviews)

---

### Main Flow
1. Trip is marked as completed
2. Tourist receives review invitation email
3. Tourist navigates to completed bookings
4. Tourist clicks "Write Review"
5. System verifies:
   - Booking is completed
   - No existing review for this booking
6. Tourist enters:
   - Rating (1-5 stars)
   - Comment (50-500 characters)
   - Optional: Photos
7. System validates input
8. System saves review
9. System updates trip average rating
10. System updates guide average rating
11. System notifies guide of new review
12. Review is published on trip page
13. Tourist sees confirmation

#### Alternative Flows
**A1: Already Reviewed**
- At step 5: Review already exists
- System shows "Edit Review" option
- Tourist can update rating/comment

**A2: Guide Response**
- Guide receives review notification
- Guide writes response
- Response appears below review
- Tourist notified of response

#### Business Rules
- BR1: Only completed bookings can be reviewed
- BR2: One review per booking
- BR3: Rating: 1-5 stars (required)
- BR4: Comment: 50-500 characters (required)
- BR5: Reviews published immediately
- BR6: Tourist can edit review within 7 days
- BR7: Tourist can delete review anytime
- BR8: Guide can respond once
- BR9: Average rating calculated from all reviews
- BR10: Reviews affect guide ranking

#### API Endpoints
```
POST /api/reviews
Body: {
  bookingId: string,
  rating: number,
  comment: string,
  photos?: string[]
}

PUT /api/reviews/:reviewId
PATCH /api/reviews/:reviewId/respond
DELETE /api/reviews/:reviewId
GET /api/reviews/trip/:tripId
GET /api/reviews/guide/:guideId
```

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant T as Tourist
    participant F as Frontend
    participant R as Review Service
    participant D as Database
    participant G as Guide

    T->>F: Submit Review
    F->>R: POST /api/reviews
    R->>D: Check Existing Review
    D-->>R: No Review Found
    R->>D: Save Review
    D-->>R: Review Saved
    R->>D: Update Trip Rating
    R->>D: Update Guide Rating
    D-->>R: Ratings Updated
    R->>G: Notify New Review
    R-->>F: Return Review
    F-->>T: Show Confirmation
```

---

## 7. Guide Verification Process

### Feature Description
Admin verification process for new guide applications including document review and approval.

### Actors Involved
- **Guide** (applicant)
- **Admin** (reviewer)
- **System** (notifications, status updates)

---

### Main Flow
1. Guide submits registration with documents
2. System creates guide with PENDING status
3. System creates verification task for admin
4. Admin receives notification of new guide
5. Admin navigates to pending verifications
6. Admin selects guide to review
7. Admin views:
   - Personal information
   - Uploaded documents (ID, license, certificates)
   - Professional details
8. Admin verifies:
   - Document authenticity
   - License validity
   - Information accuracy
9. Admin makes decision:
   - **Approve**: Guide becomes VERIFIED
   - **Reject**: Guide status set to REJECTED
   - **Request Info**: Ask for additional documents
10. System updates guide status
11. System sends email notification to guide
12. System logs decision in audit trail
13. If approved: Guide can now create trips

#### Alternative Flows
**A1: Request Additional Information**
- At step 9: Documents insufficient
- Admin requests specific documents
- Guide receives request email
- Guide uploads additional documents
- Process returns to step 5

**A2: Auto-Approval**
- System can auto-approve if:
  - License verified via API
  - Email domain matches known agency
  - ID verified via government system
- Admin receives notification
- Admin can reverse if needed

#### Business Rules
- BR1: Verification must complete within 48 hours
- BR2: Documents retained for compliance
- BR3: Rejected guides can reapply after 30 days
- BR4: Verified status required to create trips
- BR5: Admin must provide rejection reason
- BR6: Verification decision is logged
- BR7: Guide receives status update email

#### API Endpoints
```
GET /api/admin/guides/pending
GET /api/admin/guides/:guideId/documents

POST /api/admin/guides/:guideId/approve
Body: {
  notes?: string
}

POST /api/admin/guides/:guideId/reject
Body: {
  reason: string,
  notes?: string
}

POST /api/admin/guides/:guideId/request-info
Body: {
  requiredDocuments: string[],
  notes: string
}
```

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant G as Guide
    participant S as System
    participant A as Admin
    participant D as Database
    participant E as Email Service

    G->>S: Submit Registration
    S->>D: Create Guide (PENDING)
    D-->>S: Guide Created
    S->>A: Notify New Application
    A->>S: Review Documents
    S->>D: Fetch Guide & Documents
    D-->>S: Return Data
    S-->>A: Display for Review
    A->>S: Approve/Reject
    S->>D: Update Status
    D-->>S: Status Updated
    S->>E: Send Notification
    E-->>G: Status Email
    S->>D: Log Audit
```

---

## 8. Withdrawal Processing

### Feature Description
Guide earnings withdrawal system with admin approval workflow.

### Actors Involved
- **Guide** (requestor)
- **Admin** (approver)
- **Banking System**

---

### Main Flow
1. Guide completes trips and earns money
2. Earnings move from PENDING to AVAILABLE after trip completion
3. Guide navigates to "Earnings" section
4. Guide sees:
   - Total earnings
   - Available balance (withdrawable)
   - Pending balance (in escrow)
5. Guide clicks "Request Withdrawal"
6. System checks minimum balance (100 SAR)
7. Guide enters withdrawal amount
8. System validates:
   - Amount ≤ available balance
   - Amount ≥ minimum (100 SAR)
   - Bank account on file
9. Guide confirms bank account details
10. System creates withdrawal request (PENDING)
11. System moves amount from AVAILABLE to PENDING
12. Admin receives notification
13. Admin reviews request:
    - Verify balance
    - Check bank account
    - Review transaction history
14. Admin approves or rejects
15. If approved:
    - System processes bank transfer
    - Status → APPROVED → COMPLETED
    - Guide receives confirmation
16. If rejected:
    - Amount returned to AVAILABLE balance
    - Guide receives rejection reason

#### Alternative Flows
**A1: Insufficient Balance**
- At step 6: Balance < 100 SAR
- System shows insufficient balance error
- Guide cannot proceed

**A2: No Bank Account**
- At step 8: No bank account on file
- System prompts to add bank account
- Guide adds account details
- Process continues

**A3: Auto-Approval**
- If amount < 5000 SAR and guide trusted
- System auto-approves
- Transfer initiated immediately

#### Business Rules
- BR1: Minimum withdrawal: 100 SAR
- BR2: Maximum withdrawal: Available balance
- BR3: Earnings in escrow for 7 days after trip completion
- BR4: Withdrawal processing: 2-5 business days
- BR5: Platform fee: 10% (deducted at earning time)
- BR6: Tax: 15% (deducted at earning time)
- BR7: One pending withdrawal at a time
- BR8: Failed transfers return to available balance

#### API Endpoints
```
GET /api/guides/earnings
Response: {
  totalEarnings: number,
  availableBalance: number,
  pendingBalance: number,
  earnings: Earning[]
}

POST /api/guides/withdrawals/request
Body: {
  amount: number,
  bankAccountId: string
}

GET /api/guides/withdrawals
GET /api/admin/withdrawals/pending

POST /api/admin/withdrawals/:id/approve
POST /api/admin/withdrawals/:id/reject
Body: {
  reason?: string
}
```

---

## 9. Content Moderation

### Feature Description
Admin tools for moderating user-generated content including reviews and trips.

### Actors Involved
- **Admin** (moderator)
- **Content Creators** (tourists, guides)
- **System** (flagging, notifications)

---

### Main Flow
1. Content is flagged by users or system
2. Admin receives moderation notification
3. Admin navigates to moderation queue
4. Admin views flagged content:
   - **Reviews**: Inappropriate or fake reviews
   - **Trips**: Misleading or policy-violating trips
5. Admin reviews content details
6. Admin checks:
   - Violation type
   - User history
   - Community guidelines
7. Admin takes action:
   - **Approve**: Content is fine, remove flag
   - **Hide**: Hide from public view
   - **Delete**: Permanently remove
   - **Warn User**: Send warning
   - **Suspend User**: Temporary ban
8. System updates content status
9. Content creator receives notification
10. Action logged in audit trail

#### Alternative Flows
**A1: False Positive**
- Content was incorrectly flagged
- Admin approves content
- Flagging user notified
- Content remains public

**A2: Policy Violation**
- Content violates terms
- Admin deletes content
- User receives warning
- Repeat violations → account suspension

#### Business Rules
- BR1: Flagged content reviewed within 24 hours
- BR2: Deleted content retained for 30 days (soft delete)
- BR3: Users can appeal moderation decisions
- BR4: 3 violations → automatic suspension
- BR5: All actions logged in audit trail

#### API Endpoints
```
GET /api/admin/moderation/queue
GET /api/admin/moderation/:contentId

POST /api/admin/moderation/:contentId/approve
POST /api/admin/moderation/:contentId/hide
POST /api/admin/moderation/:contentId/delete
Body: {
  reason: string,
  notes?: string
}
```

---

## 10. Analytics & Reporting

### Feature Description
Comprehensive analytics and reporting for guides and admins.

### Actors Involved
- **Guide** (own analytics)
- **Admin** (platform analytics)

---

### 10.1 Guide Dashboard

#### Main Flow
1. Guide logs in
2. Guide navigates to dashboard
3. System loads guide statistics:
   - **Earnings Summary**
     - This month earnings
     - Last month earnings
     - Total earnings
     - Available balance
   - **Booking Statistics**
     - Total bookings
     - Confirmed bookings
     - Pending bookings
     - Completion rate
   - **Rating & Reviews**
     - Average rating
     - Total reviews
     - Recent reviews
   - **Performance Metrics**
     - Response time
     - Acceptance rate
     - Cancellation rate
4. System displays charts:
   - Earnings trend (last 12 months)
   - Booking trend (last 12 months)
   - Rating trend
5. Guide can filter by date range
6. Guide can export reports

#### Business Rules
- BR1: Statistics updated in real-time
- BR2: Historical data available for 2 years
- BR3: Exports in PDF or Excel format

---

### 10.2 Admin Analytics

#### Main Flow
1. Admin logs in
2. Admin navigates to analytics dashboard
3. System displays platform metrics:
   - **Revenue Metrics**
     - Total revenue
     - Platform fees collected
     - Pending withdrawals
     - Refunds processed
   - **User Metrics**
     - Total users (tourists/guides)
     - New registrations
     - Active users
     - Retention rate
   - **Booking Metrics**
     - Total bookings
     - Booking by status
     - Booking by city
     - Average booking value
   - **Performance Metrics**
     - Conversion rate
     - Cancellation rate
     - Review rate
4. Admin can generate custom reports
5. Admin can set date ranges
6. Admin can export data

#### Business Rules
- BR1: Real-time dashboard updates
- BR2: Historical data retention: 5 years
- BR3: Reports generated on-demand
- BR4: Scheduled reports via email

#### API Endpoints
```
GET /api/guides/dashboard
GET /api/guides/analytics/earnings
GET /api/guides/analytics/bookings
GET /api/guides/analytics/ratings

GET /api/admin/analytics/overview
GET /api/admin/analytics/revenue
GET /api/admin/analytics/users
GET /api/admin/analytics/bookings
POST /api/admin/analytics/custom-report
```

---

## Summary

This document provides detailed workflows for all major features in the Wujha Tourism Platform. Each workflow includes:

- **Complete process flows** with main, alternative, and exception paths
- **Business rules** governing the feature
- **API endpoints** for implementation
- **Sequence diagrams** showing system interactions
- **Actor roles** and responsibilities

These workflows serve as the foundation for:
- Frontend development
- Backend API implementation
- Quality assurance testing
- User training materials
- Business process optimization

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2024 | System Architect | Initial comprehensive workflows |

---

## References

- [BPMN Use Cases](./BPMN_USE_CASES.md)
- [Access Control Matrix](./ACCESS_CONTROL_MATRIX.md)
- [Frontend Deployment Guide](./FRONTEND_DEPLOYMENT_GUIDE.md)
