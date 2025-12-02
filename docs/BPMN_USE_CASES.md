# BPMN Use Cases - Wujha Tourism Platform

This document provides comprehensive Business Process Model and Notation (BPMN) diagrams for all system use cases in the Wujha Tourism Platform.

## Table of Contents

- [Tourist Use Cases](#tourist-use-cases)
- [Guide Use Cases](#guide-use-cases)
- [Admin Use Cases](#admin-use-cases)

---

## Tourist Use Cases

### UC-T01: Tourist Registration

**Description:** A new tourist creates an account on the platform.

**Process Flow:**
1. Start
2. Enter registration details (name, email, password, phone)
3. Validate input data
4. Check if email already exists
5. Hash password
6. Create tourist account
7. Generate email verification token
8. Send welcome and verification email
9. Return success response
10. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Enter Registration Details]
    A --> B{Validate Input}
    B -->|Invalid| C[Return Validation Errors]
    C --> End1([End])
    B -->|Valid| D{Email Exists?}
    D -->|Yes| E[Return Email Already Exists]
    E --> End1
    D -->|No| F[Hash Password]
    F --> G[Create Tourist Account]
    G --> H[Generate Verification Token]
    H --> I[Send Welcome Email]
    I --> J[Send Verification Email]
    J --> K[Return Success Response]
    K --> End2([End])
```

---

### UC-T02: Tourist Login

**Description:** A registered tourist logs into their account.

**Process Flow:**
1. Start
2. Enter login credentials (email, password)
3. Validate input
4. Find tourist by email
5. Verify password
6. Check account status
7. Generate JWT token
8. Update last login timestamp
9. Return authentication result with token
10. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Enter Credentials]
    A --> B{Validate Input}
    B -->|Invalid| C[Return Validation Error]
    C --> End1([End])
    B -->|Valid| D[Find Tourist by Email]
    D --> E{Tourist Found?}
    E -->|No| F[Return Invalid Credentials]
    F --> End1
    E -->|Yes| G{Verify Password}
    G -->|Invalid| F
    G -->|Valid| H{Account Active?}
    H -->|No| I[Return Account Inactive]
    I --> End1
    H -->|Yes| J[Generate JWT Token]
    J --> K[Update Last Login]
    K --> L[Return Auth Result]
    L --> End2([End])
```

---

### UC-T03: Browse Trips

**Description:** A tourist (guest or registered) browses available trips.

**Process Flow:**
1. Start
2. View trip list
3. Apply filters (destination, date, price, rating)
4. Apply search query
5. Apply sorting (price, rating, date)
6. Apply pagination
7. Retrieve filtered trips
8. Return paginated results
9. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[View Trip List]
    A --> B{Apply Filters?}
    B -->|Yes| C[Filter by Destination/Date/Price/Rating]
    B -->|No| D[Get All Published Trips]
    C --> E{Apply Search?}
    E -->|Yes| F[Search by Keywords]
    E -->|No| G[Continue with Filtered Results]
    F --> G
    D --> E
    G --> H[Apply Sorting]
    H --> I[Apply Pagination]
    I --> J[Return Trip Results]
    J --> End1([End])
```

---

### UC-T04: Book Trip

**Description:** A tourist books a trip and completes payment.

**Process Flow:**
1. Start
2. Select trip
3. Check trip availability
4. Enter booking details (date, number of people)
5. Validate booking constraints
6. Calculate total price
7. Enter payment details
8. Process payment
9. Create booking record
10. Generate ticket with QR code
11. Generate invoice
12. Send confirmation email with ticket and invoice
13. Notify guide
14. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Select Trip]
    A --> B{Check Availability}
    B -->|Unavailable| C[Return No Availability]
    C --> End1([End])
    B -->|Available| D[Enter Booking Details]
    D --> E{Validate Constraints}
    E -->|Invalid| F[Return Validation Error]
    F --> End1
    E -->|Valid| G[Calculate Total Price]
    G --> H[Display Price Breakdown]
    H --> I[Enter Payment Details]
    I --> J[Process Payment]
    J --> K{Payment Success?}
    K -->|Failed| L[Return Payment Error]
    L --> End1
    K -->|Success| M[Create Booking]
    M --> N[Generate Ticket with QR]
    N --> O[Generate Invoice]
    O --> P[Send Confirmation Email]
    P --> Q[Notify Guide]
    Q --> R[Return Booking Details]
    R --> End2([End])
```

---

### UC-T05: Cancel Booking

**Description:** A registered tourist cancels their booking.

**Process Flow:**
1. Start
2. Select booking to cancel
3. Check booking status
4. Check cancellation policy
5. Calculate refund amount
6. Confirm cancellation
7. Process refund
8. Update booking status to cancelled
9. Send cancellation confirmation
10. Notify guide
11. Log audit trail
12. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Select Booking]
    A --> B{Check Status}
    B -->|Completed/Cancelled| C[Return Cannot Cancel]
    C --> End1([End])
    B -->|Pending/Confirmed| D[Check Cancellation Policy]
    D --> E{Within Free Window?}
    E -->|Yes| F[Calculate 100% Refund]
    E -->|No| G[Calculate 80% Refund]
    F --> H[Show Refund Amount]
    G --> H
    H --> I{Confirm Cancellation?}
    I -->|No| End1
    I -->|Yes| J[Process Refund]
    J --> K[Update Status to Cancelled]
    K --> L[Send Confirmation Email]
    L --> M[Notify Guide]
    M --> N[Log Audit]
    N --> O[Return Cancellation Result]
    O --> End2([End])
```

---

### UC-T06: Submit Review

**Description:** A tourist submits a review for a completed trip.

**Process Flow:**
1. Start
2. Select completed booking
3. Check if already reviewed
4. Enter rating (1-5 stars)
5. Enter comment
6. Validate input
7. Save review
8. Update trip average rating
9. Update guide average rating
10. Send notification to guide
11. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Select Completed Booking]
    A --> B{Booking Completed?}
    B -->|No| C[Return Booking Not Completed]
    C --> End1([End])
    B -->|Yes| D{Already Reviewed?}
    D -->|Yes| E[Return Already Reviewed]
    E --> End1
    D -->|No| F[Enter Rating & Comment]
    F --> G{Validate Input}
    G -->|Invalid| H[Return Validation Error]
    H --> End1
    G -->|Valid| I[Save Review]
    I --> J[Update Trip Average Rating]
    J --> K[Update Guide Average Rating]
    K --> L[Notify Guide]
    L --> M[Return Review Details]
    M --> End2([End])
```

---

### UC-T07: Manage Wishlist

**Description:** A registered tourist manages their trip wishlist.

**Process Flow:**
1. Start
2. Browse trips
3. Select trip
4. Check if trip in wishlist
5. Add/Remove from wishlist
6. Update wishlist
7. Return success
8. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Browse Trips]
    A --> B[Select Trip]
    B --> C{In Wishlist?}
    C -->|Yes| D[Remove from Wishlist]
    C -->|No| E[Add to Wishlist]
    D --> F[Update Wishlist]
    E --> F
    F --> G[Return Success]
    G --> End1([End])
```

---

### UC-T08: Guest Booking Lookup

**Description:** A guest looks up their booking using reference and email.

**Process Flow:**
1. Start
2. Enter booking reference number
3. Enter email address
4. Validate input
5. Search for booking
6. Verify email matches booking
7. Display booking details
8. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Enter Booking Reference]
    A --> B[Enter Email]
    B --> C{Validate Input}
    C -->|Invalid| D[Return Validation Error]
    D --> End1([End])
    C -->|Valid| E[Search Booking]
    E --> F{Booking Found?}
    F -->|No| G[Return Booking Not Found]
    G --> End1
    F -->|Yes| H{Email Matches?}
    H -->|No| G
    H -->|Yes| I[Display Booking Details]
    I --> J[Display Ticket & Invoice]
    J --> End2([End])
```

---

## Guide Use Cases

### UC-G01: Guide Registration

**Description:** A new guide registers on the platform and submits documents for verification.

**Process Flow:**
1. Start
2. Enter registration details
3. Upload required documents (ID, license, certificates)
4. Validate all inputs
5. Create guide account with PENDING status
6. Generate email verification token
7. Submit for admin verification
8. Send welcome email
9. Send document submission confirmation
10. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Enter Guide Details]
    A --> B[Upload Documents]
    B --> C{Validate Input}
    C -->|Invalid| D[Return Validation Error]
    D --> End1([End])
    C -->|Valid| E{All Docs Uploaded?}
    E -->|No| F[Request Missing Documents]
    F --> End1
    E -->|Yes| G[Create Guide Account]
    G --> H[Set Status: PENDING]
    H --> I[Generate Verification Token]
    I --> J[Submit for Verification]
    J --> K[Send Welcome Email]
    K --> L[Send Submission Confirmation]
    L --> M[Notify Admin]
    M --> End2([End])
```

---

### UC-G02: Guide Login

**Description:** A verified guide logs into their account.

**Process Flow:**
1. Start
2. Enter login credentials
3. Validate input
4. Find guide by email
5. Verify password
6. Check verification status
7. Check account status
8. Generate JWT token
9. Update last login
10. Return authentication result
11. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Enter Credentials]
    A --> B{Validate Input}
    B -->|Invalid| C[Return Validation Error]
    C --> End1([End])
    B -->|Valid| D[Find Guide by Email]
    D --> E{Guide Found?}
    E -->|No| F[Return Invalid Credentials]
    F --> End1
    E -->|Yes| G{Verify Password}
    G -->|Invalid| F
    G -->|Valid| H{Verification Status}
    H -->|Pending| I[Return Pending Verification]
    I --> End1
    H -->|Rejected| J[Return Account Rejected]
    J --> End1
    H -->|Verified| K{Account Active?}
    K -->|No| L[Return Account Suspended]
    L --> End1
    K -->|Yes| M[Generate JWT Token]
    M --> N[Update Last Login]
    N --> O[Return Auth Result]
    O --> End2([End])
```

---

### UC-G03: Create Trip

**Description:** A verified guide creates a new trip listing.

**Process Flow:**
1. Start
2. Check verified status
3. Enter trip details (title, description, destination)
4. Add itinerary items
5. Upload trip images
6. Set pricing
7. Set availability dates
8. Set maximum capacity
9. Validate all inputs
10. Publish trip
11. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A{Check Verified?}
    A -->|Not Verified| B[Return Not Authorized]
    B --> End1([End])
    A -->|Verified| C[Enter Trip Details]
    C --> D[Add Itinerary Items]
    D --> E[Upload Images]
    E --> F[Set Pricing]
    F --> G[Set Availability]
    G --> H[Set Max Capacity]
    H --> I{Validate Input}
    I -->|Invalid| J[Return Validation Error]
    J --> End1
    I -->|Valid| K{Publish or Draft?}
    K -->|Draft| L[Save as Draft]
    K -->|Publish| M[Publish Trip]
    L --> N[Return Trip Details]
    M --> N
    N --> End2([End])
```

---

### UC-G04: Manage Bookings

**Description:** A guide manages incoming booking requests.

**Process Flow:**
1. Start
2. View pending bookings
3. Select booking
4. Review booking details
5. Check availability
6. Decide to confirm or reject
7. Update booking status
8. Notify tourist
9. Update calendar
10. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[View Pending Bookings]
    A --> B[Select Booking]
    B --> C[Review Details]
    C --> D{Check Availability}
    D -->|Conflict| E[Suggest Alternative]
    D -->|Available| F{Confirm or Reject?}
    F -->|Reject| G[Enter Rejection Reason]
    G --> H[Update Status: REJECTED]
    H --> I[Notify Tourist]
    F -->|Confirm| J[Update Status: CONFIRMED]
    J --> K[Update Calendar]
    K --> I
    I --> L[Return Updated Booking]
    L --> End1([End])
    E --> End1
```

---

### UC-G05: Complete Trip

**Description:** A guide marks a trip as completed after execution.

**Process Flow:**
1. Start
2. Select confirmed booking
3. Verify trip date has passed
4. Mark booking as completed
5. Calculate earnings (deduct platform fee and tax)
6. Update guide available balance
7. Update booking status
8. Generate earnings record
9. Notify tourist to leave review
10. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Select Confirmed Booking]
    A --> B{Trip Date Passed?}
    B -->|No| C[Return Cannot Complete Yet]
    C --> End1([End])
    B -->|Yes| D{Booking Status?}
    D -->|Not Confirmed| E[Return Invalid Status]
    E --> End1
    D -->|Confirmed| F[Mark as Completed]
    F --> G[Calculate Earnings]
    G --> H[Deduct Platform Fee 10%]
    H --> I[Deduct Tax 15%]
    I --> J[Update Available Balance]
    J --> K[Generate Earnings Record]
    K --> L[Update Booking Status]
    L --> M[Notify Tourist for Review]
    M --> N[Return Completion Details]
    N --> End2([End])
```

---

### UC-G06: Request Withdrawal

**Description:** A guide requests to withdraw their available earnings.

**Process Flow:**
1. Start
2. Check available balance
3. Enter withdrawal amount
4. Validate minimum amount (100 SAR)
5. Check sufficient balance
6. Select bank account
7. Submit withdrawal request
8. Create withdrawal record with PENDING status
9. Notify admin for approval
10. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Check Available Balance]
    A --> B{Balance > 100 SAR?}
    B -->|No| C[Return Insufficient Balance]
    C --> End1([End])
    B -->|Yes| D[Enter Withdrawal Amount]
    D --> E{Amount Valid?}
    E -->|No| F[Return Invalid Amount]
    F --> End1
    E -->|Yes| G{Amount <= Balance?}
    G -->|No| C
    G -->|Yes| H[Select Bank Account]
    H --> I{Bank Account Set?}
    I -->|No| J[Prompt Add Bank Account]
    J --> End1
    I -->|Yes| K[Submit Request]
    K --> L[Create Withdrawal Record]
    L --> M[Set Status: PENDING]
    M --> N[Deduct from Available Balance]
    N --> O[Add to Pending Balance]
    O --> P[Notify Admin]
    P --> Q[Return Request Details]
    Q --> End2([End])
```

---

### UC-G07: Manage Availability

**Description:** A guide manages their availability calendar.

**Process Flow:**
1. Start
2. View calendar
3. Select date range
4. Block or unblock dates
5. Set time slots for custom bookings
6. Save availability
7. Update availability schedule
8. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[View Calendar]
    A --> B[Select Date Range]
    B --> C{Block or Unblock?}
    C -->|Block| D[Mark Dates as Unavailable]
    C -->|Unblock| E[Mark Dates as Available]
    D --> F[Set Time Slots]
    E --> F
    F --> G[Validate No Conflicts]
    G --> H{Valid?}
    H -->|No| I[Return Conflict Error]
    I --> End1([End])
    H -->|Yes| J[Save Availability]
    J --> K[Update Schedule]
    K --> L[Return Success]
    L --> End2([End])
```

---

### UC-G08: View Dashboard

**Description:** A guide views their dashboard with statistics and analytics.

**Process Flow:**
1. Start
2. Load dashboard data
3. Calculate total earnings
4. Count bookings by status
5. Calculate average rating
6. Get recent bookings
7. Get recent reviews
8. Display statistics and charts
9. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Load Dashboard Data]
    A --> B[Calculate Total Earnings]
    B --> C[Count Bookings by Status]
    C --> D[Calculate Average Rating]
    D --> E[Get Recent Bookings]
    E --> F[Get Recent Reviews]
    F --> G[Get Upcoming Trips]
    G --> H[Generate Statistics]
    H --> I[Display Dashboard]
    I --> End1([End])
```

---

## Admin Use Cases

### UC-A01: Admin Login

**Description:** An admin logs into the system.

**Process Flow:**
1. Start
2. Enter admin credentials
3. Validate input
4. Find admin by email
5. Verify password
6. Check if first login
7. Activate audit logging
8. Generate JWT token with admin permissions
9. Update last login
10. Return authentication result
11. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[Enter Admin Credentials]
    A --> B{Validate Input}
    B -->|Invalid| C[Return Validation Error]
    C --> End1([End])
    B -->|Valid| D[Find Admin by Email]
    D --> E{Admin Found?}
    E -->|No| F[Return Invalid Credentials]
    F --> End1
    E -->|Yes| G{Verify Password}
    G -->|Invalid| F
    G -->|Valid| H{First Login?}
    H -->|Yes| I[Force Password Change]
    I --> End1
    H -->|No| J[Activate Audit Logging]
    J --> K[Generate JWT Token]
    K --> L[Update Last Login]
    L --> M[Return Auth Result]
    M --> End2([End])
```

---

### UC-A02: Approve Guide

**Description:** An admin reviews and approves or rejects a guide's registration.

**Process Flow:**
1. Start
2. View pending guide registrations
3. Select guide
4. Review submitted documents
5. Verify information
6. Decide to approve or reject
7. Update guide status
8. Notify guide via email
9. Log audit trail
10. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[View Pending Guides]
    A --> B[Select Guide]
    B --> C[Review Documents]
    C --> D[Verify Information]
    D --> E{Decision}
    E -->|Reject| F[Enter Rejection Reason]
    F --> G[Update Status: REJECTED]
    G --> H[Send Rejection Email]
    E -->|Approve| I[Update Status: VERIFIED]
    I --> J[Send Approval Email]
    H --> K[Log Audit Trail]
    J --> K
    K --> L[Return Result]
    L --> End1([End])
```

---

### UC-A03: Process Withdrawal

**Description:** An admin processes a guide's withdrawal request.

**Process Flow:**
1. Start
2. View pending withdrawal requests
3. Select withdrawal request
4. Verify guide balance
5. Review bank account details
6. Decide to approve or reject
7. If approved, process payment
8. Update withdrawal status
9. Update guide balance
10. Notify guide
11. Log audit trail
12. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A[View Pending Withdrawals]
    A --> B[Select Withdrawal]
    B --> C[Verify Balance]
    C --> D[Review Bank Details]
    D --> E{Decision}
    E -->|Reject| F[Enter Rejection Reason]
    F --> G[Update Status: REJECTED]
    G --> H[Refund to Available Balance]
    H --> I[Send Rejection Email]
    E -->|Approve| J[Update Status: APPROVED]
    J --> K[Process Payment]
    K --> L[Update Status: COMPLETED]
    L --> M[Send Approval Email]
    I --> N[Log Audit Trail]
    M --> N
    N --> O[Return Result]
    O --> End1([End])
```

---

### UC-A04: Manage Users

**Description:** An admin manages user accounts (suspend, activate, delete).

**Process Flow:**
1. Start
2. Select user type (Tourist/Guide)
3. View user list
4. Select user
5. Choose action (suspend/activate/delete)
6. Confirm action
7. Update user status
8. Notify user
9. Log audit trail
10. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A{Select User Type}
    A -->|Tourist| B[View Tourist List]
    A -->|Guide| C[View Guide List]
    B --> D[Select User]
    C --> D
    D --> E{Choose Action}
    E -->|Suspend| F[Suspend Account]
    E -->|Activate| G[Activate Account]
    E -->|Delete| H[Soft Delete Account]
    F --> I[Update Status]
    G --> I
    H --> I
    I --> J[Cancel Active Bookings if Needed]
    J --> K[Notify User]
    K --> L[Log Audit Trail]
    L --> M[Return Result]
    M --> End1([End])
```

---

### UC-A05: Moderate Content

**Description:** An admin moderates content including reviews and trips.

**Process Flow:**
1. Start
2. View reported content
3. Select content item
4. Review content
5. Decide action (hide/delete/approve)
6. Update content status
7. Notify content creator
8. Log audit trail
9. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A{Content Type}
    A -->|Reviews| B[View Reported Reviews]
    A -->|Trips| C[View Flagged Trips]
    B --> D[Select Content]
    C --> D
    D --> E[Review Content]
    E --> F{Decision}
    F -->|Hide| G[Hide Content]
    F -->|Delete| H[Delete Content]
    F -->|Approve| I[Approve Content]
    G --> J[Update Status]
    H --> J
    I --> J
    J --> K[Notify Creator]
    K --> L[Log Audit Trail]
    L --> M[Return Result]
    M --> End1([End])
```

---

### UC-A06: View Analytics

**Description:** An admin views system analytics and reports.

**Process Flow:**
1. Start
2. Select report type
3. Set date range
4. Apply filters
5. Generate report
6. Calculate metrics
7. Display charts and graphs
8. Export option (PDF/Excel)
9. End

**Mermaid Diagram:**

```mermaid
flowchart TD
    Start([Start]) --> A{Select Report Type}
    A -->|Revenue| B[Load Revenue Data]
    A -->|Bookings| C[Load Booking Data]
    A -->|Users| D[Load User Data]
    A -->|Performance| E[Load Performance Data]
    B --> F[Set Date Range]
    C --> F
    D --> F
    E --> F
    F --> G[Apply Filters]
    G --> H[Calculate Metrics]
    H --> I[Generate Charts]
    I --> J[Display Report]
    J --> K{Export?}
    K -->|Yes| L[Export as PDF/Excel]
    K -->|No| End1([End])
    L --> End1
```

---

## Summary

This document provides comprehensive BPMN diagrams for all major use cases in the Wujha Tourism Platform. Each use case includes:

- **Tourist Use Cases**: 8 use cases covering registration, authentication, browsing, booking, reviews, and wishlist management
- **Guide Use Cases**: 8 use cases covering registration, verification, trip management, booking management, earnings, and withdrawals
- **Admin Use Cases**: 6 use cases covering authentication, guide approval, withdrawal processing, user management, content moderation, and analytics

These BPMN diagrams serve as a blueprint for implementing the complete system functionality and can be used for:
- Development planning
- Quality assurance testing
- Business process documentation
- Training materials
- System integration planning
