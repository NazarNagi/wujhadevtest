# Access Control Matrix - Wujha Tourism Platform

This document defines comprehensive access control permissions for all actors in the Wujha Tourism Platform.

## Table of Contents

- [Overview](#overview)
- [Actor Definitions](#actor-definitions)
- [Permission Categories](#permission-categories)
- [Complete Access Control Matrix](#complete-access-control-matrix)
- [Role-Based Access Summary](#role-based-access-summary)

---

## Overview

The Wujha Tourism Platform implements role-based access control (RBAC) with four primary actor types:

1. **Guest**: Unauthenticated users browsing the platform
2. **Tourist**: Registered users with authenticated accounts
3. **Guide**: Verified service providers offering trips
4. **Admin**: System administrators with full privileges

---

## Actor Definitions

### Guest
- No account required
- Can browse and search trips
- Can make bookings using email
- Can look up bookings using reference number

### Tourist
- Registered user with email verification
- All Guest capabilities PLUS:
- Profile management
- Booking history
- Reviews and ratings
- Wishlist management
- Custom guide bookings
- Saved payment methods

### Guide
- Verified service provider
- Must pass document verification
- Can create and manage trips
- Can manage bookings
- Can view earnings and request withdrawals
- Subject to reviews and ratings

### Admin
- System administrator
- Full platform access
- User and content management
- Financial operations approval
- Analytics and reporting
- Audit trail access

---

## Permission Categories

1. **Authentication Permissions** (AUTH)
2. **Trip Permissions** (TRIP)
3. **Booking Permissions** (BOOKING)
4. **Review Permissions** (REVIEW)
5. **Profile Permissions** (PROFILE)
6. **Financial Permissions** (FINANCIAL)
7. **Administrative Permissions** (ADMIN)
8. **Analytics Permissions** (ANALYTICS)

---

## Complete Access Control Matrix

### 1. Authentication Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| User Registration | Register as Tourist | ✅ | ❌ | ❌ | ❌ |
| User Registration | Register as Guide | ✅ | ❌ | ❌ | ❌ |
| User Authentication | Login | ✅ | ✅ | ✅ | ✅ |
| User Authentication | Logout | ❌ | ✅ | ✅ | ✅ |
| User Authentication | Refresh Token | ❌ | ✅ | ✅ | ✅ |
| Password Management | Forgot Password | ✅ | ✅ | ✅ | ✅ |
| Password Management | Reset Password | ✅ | ✅ | ✅ | ✅ |
| Password Management | Change Password | ❌ | ✅ | ✅ | ✅ |
| Email Verification | Verify Email | ✅ | ✅ | ✅ | ❌ |
| Email Verification | Resend Verification | ✅ | ✅ | ✅ | ❌ |

---

### 2. Trip Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| Trip Discovery | Browse All Trips | ✅ | ✅ | ✅ | ✅ |
| Trip Discovery | Search Trips | ✅ | ✅ | ✅ | ✅ |
| Trip Discovery | Filter Trips | ✅ | ✅ | ✅ | ✅ |
| Trip Discovery | View Trip Details | ✅ | ✅ | ✅ | ✅ |
| Trip Discovery | View Trip Reviews | ✅ | ✅ | ✅ | ✅ |
| Trip Discovery | View Popular Trips | ✅ | ✅ | ✅ | ✅ |
| Trip Discovery | View Upcoming Trips | ✅ | ✅ | ✅ | ✅ |
| Trip Management | Create Trip | ❌ | ❌ | ✅ | ❌ |
| Trip Management | Update Own Trip | ❌ | ❌ | ✅ | ❌ |
| Trip Management | Delete Own Trip | ❌ | ❌ | ✅ | ❌ |
| Trip Management | Publish Trip | ❌ | ❌ | ✅ | ❌ |
| Trip Management | Unpublish Trip | ❌ | ❌ | ✅ | ❌ |
| Trip Management | Upload Trip Images | ❌ | ❌ | ✅ | ❌ |
| Trip Management | Set Trip Pricing | ❌ | ❌ | ✅ | ❌ |
| Trip Management | Set Trip Availability | ❌ | ❌ | ✅ | ❌ |
| Trip Management | View Own Trips | ❌ | ❌ | ✅ | ❌ |
| Trip Management | Suspend Any Trip | ❌ | ❌ | ❌ | ✅ |
| Trip Management | Reactivate Any Trip | ❌ | ❌ | ❌ | ✅ |
| Trip Management | Delete Any Trip | ❌ | ❌ | ❌ | ✅ |
| Trip Management | Feature Trip | ❌ | ❌ | ❌ | ✅ |

---

### 3. Booking Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| Guest Booking | Create Guest Booking | ✅ | ✅ | ❌ | ❌ |
| Guest Booking | View Booking by Reference | ✅ | ✅ | ❌ | ❌ |
| Registered Booking | Create Trip Booking | ❌ | ✅ | ❌ | ❌ |
| Registered Booking | View Own Bookings | ❌ | ✅ | ❌ | ❌ |
| Registered Booking | View Booking Details | ❌ | ✅ | ❌ | ❌ |
| Registered Booking | Cancel Own Booking | ❌ | ✅ | ❌ | ❌ |
| Registered Booking | Reschedule Own Booking | ❌ | ✅ | ❌ | ❌ |
| Custom Guide Booking | Create Custom Booking | ❌ | ✅ | ❌ | ❌ |
| Custom Guide Booking | View Guide Availability | ❌ | ✅ | ❌ | ❌ |
| Custom Guide Booking | Calculate Booking Price | ❌ | ✅ | ❌ | ❌ |
| Guide Booking Management | View Received Bookings | ❌ | ❌ | ✅ | ❌ |
| Guide Booking Management | Confirm Booking | ❌ | ❌ | ✅ | ❌ |
| Guide Booking Management | Reject Booking | ❌ | ❌ | ✅ | ❌ |
| Guide Booking Management | Complete Booking | ❌ | ❌ | ✅ | ❌ |
| Guide Booking Management | View Booking History | ❌ | ❌ | ✅ | ❌ |
| Admin Booking Management | View All Bookings | ❌ | ❌ | ❌ | ✅ |
| Admin Booking Management | Cancel Any Booking | ❌ | ❌ | ❌ | ✅ |
| Admin Booking Management | Modify Any Booking | ❌ | ❌ | ❌ | ✅ |
| Admin Booking Management | Process Refund | ❌ | ❌ | ❌ | ✅ |

---

### 4. Review Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| Review Viewing | View Trip Reviews | ✅ | ✅ | ✅ | ✅ |
| Review Viewing | View Guide Reviews | ✅ | ✅ | ✅ | ✅ |
| Review Management | Create Review | ❌ | ✅ | ❌ | ❌ |
| Review Management | Update Own Review | ❌ | ✅ | ❌ | ❌ |
| Review Management | Delete Own Review | ❌ | ✅ | ❌ | ❌ |
| Review Management | View Own Reviews | ❌ | ✅ | ❌ | ❌ |
| Review Management | View Received Reviews | ❌ | ❌ | ✅ | ❌ |
| Review Management | Respond to Reviews | ❌ | ❌ | ✅ | ❌ |
| Review Moderation | View All Reviews | ❌ | ❌ | ❌ | ✅ |
| Review Moderation | Hide Review | ❌ | ❌ | ❌ | ✅ |
| Review Moderation | Delete Any Review | ❌ | ❌ | ❌ | ✅ |
| Review Moderation | Approve Review | ❌ | ❌ | ❌ | ✅ |

---

### 5. Profile Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| Tourist Profile | View Own Profile | ❌ | ✅ | ❌ | ❌ |
| Tourist Profile | Update Own Profile | ❌ | ✅ | ❌ | ❌ |
| Tourist Profile | Delete Own Account | ❌ | ✅ | ❌ | ❌ |
| Tourist Profile | Upload Profile Picture | ❌ | ✅ | ❌ | ❌ |
| Guide Profile | View Own Profile | ❌ | ❌ | ✅ | ❌ |
| Guide Profile | Update Own Profile | ❌ | ❌ | ✅ | ❌ |
| Guide Profile | Upload Profile Picture | ❌ | ❌ | ✅ | ❌ |
| Guide Profile | Update Bio | ❌ | ❌ | ✅ | ❌ |
| Guide Profile | Update Specialties | ❌ | ❌ | ✅ | ❌ |
| Guide Profile | Update Languages | ❌ | ❌ | ✅ | ❌ |
| Guide Profile | View Public Guide Profile | ✅ | ✅ | ✅ | ✅ |
| Admin Profile | View Any User Profile | ❌ | ❌ | ❌ | ✅ |
| Admin Profile | Update Any User Profile | ❌ | ❌ | ❌ | ✅ |
| Admin Profile | View User Statistics | ❌ | ❌ | ❌ | ✅ |

---

### 6. Financial Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| Payment Processing | Process Payment | ✅ | ✅ | ❌ | ❌ |
| Payment Processing | Add Payment Method | ❌ | ✅ | ❌ | ❌ |
| Payment Processing | View Payment Methods | ❌ | ✅ | ❌ | ❌ |
| Payment Processing | Delete Payment Method | ❌ | ✅ | ❌ | ❌ |
| Payment Processing | Set Default Payment Method | ❌ | ✅ | ❌ | ❌ |
| Payment Processing | Pay with Saved Method | ❌ | ✅ | ❌ | ❌ |
| Refund Processing | Request Refund | ❌ | ✅ | ❌ | ❌ |
| Refund Processing | View Refund Status | ❌ | ✅ | ❌ | ❌ |
| Invoice Management | Download Invoice | ✅ | ✅ | ✅ | ✅ |
| Invoice Management | Email Invoice | ✅ | ✅ | ✅ | ✅ |
| Invoice Management | View Invoice | ✅ | ✅ | ✅ | ✅ |
| Ticket Management | Download Ticket | ✅ | ✅ | ❌ | ❌ |
| Ticket Management | Email Ticket | ✅ | ✅ | ❌ | ❌ |
| Ticket Management | View Own Tickets | ❌ | ✅ | ❌ | ❌ |
| Ticket Management | Validate Ticket QR | ❌ | ❌ | ✅ | ✅ |
| Guide Earnings | View Own Earnings | ❌ | ❌ | ✅ | ❌ |
| Guide Earnings | View Available Balance | ❌ | ❌ | ✅ | ❌ |
| Guide Earnings | View Pending Balance | ❌ | ❌ | ✅ | ❌ |
| Guide Earnings | View Total Earnings | ❌ | ❌ | ✅ | ❌ |
| Withdrawal Management | Request Withdrawal | ❌ | ❌ | ✅ | ❌ |
| Withdrawal Management | View Own Withdrawals | ❌ | ❌ | ✅ | ❌ |
| Withdrawal Management | Cancel Pending Withdrawal | ❌ | ❌ | ✅ | ❌ |
| Bank Account Management | Add Bank Account | ❌ | ❌ | ✅ | ❌ |
| Bank Account Management | Update Bank Account | ❌ | ❌ | ✅ | ❌ |
| Bank Account Management | Delete Bank Account | ❌ | ❌ | ✅ | ❌ |
| Bank Account Management | View Own Bank Accounts | ❌ | ❌ | ✅ | ❌ |
| Admin Financial | View All Withdrawals | ❌ | ❌ | ❌ | ✅ |
| Admin Financial | Approve Withdrawal | ❌ | ❌ | ❌ | ✅ |
| Admin Financial | Reject Withdrawal | ❌ | ❌ | ❌ | ✅ |
| Admin Financial | Process Refund | ❌ | ❌ | ❌ | ✅ |
| Admin Financial | View Platform Revenue | ❌ | ❌ | ❌ | ✅ |

---

### 7. Administrative Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| User Management | View All Users | ❌ | ❌ | ❌ | ✅ |
| User Management | View User Details | ❌ | ❌ | ❌ | ✅ |
| User Management | Suspend User | ❌ | ❌ | ❌ | ✅ |
| User Management | Activate User | ❌ | ❌ | ❌ | ✅ |
| User Management | Delete User | ❌ | ❌ | ❌ | ✅ |
| Guide Verification | View Pending Guides | ❌ | ❌ | ❌ | ✅ |
| Guide Verification | Review Documents | ❌ | ❌ | ❌ | ✅ |
| Guide Verification | Approve Guide | ❌ | ❌ | ❌ | ✅ |
| Guide Verification | Reject Guide | ❌ | ❌ | ❌ | ✅ |
| Guide Verification | Request Additional Docs | ❌ | ❌ | ❌ | ✅ |
| Content Moderation | View Reported Content | ❌ | ❌ | ❌ | ✅ |
| Content Moderation | Hide Content | ❌ | ❌ | ❌ | ✅ |
| Content Moderation | Delete Content | ❌ | ❌ | ❌ | ✅ |
| Content Moderation | Approve Content | ❌ | ❌ | ❌ | ✅ |
| Audit Trail | View Audit Logs | ❌ | ❌ | ❌ | ✅ |
| Audit Trail | Export Audit Logs | ❌ | ❌ | ❌ | ✅ |
| Audit Trail | Filter Audit Logs | ❌ | ❌ | ❌ | ✅ |
| System Configuration | Update Settings | ❌ | ❌ | ❌ | ✅ |
| System Configuration | Manage Fees | ❌ | ❌ | ❌ | ✅ |
| System Configuration | Manage Tax Rates | ❌ | ❌ | ❌ | ✅ |

---

### 8. Analytics Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| Tourist Analytics | View Own Statistics | ❌ | ✅ | ❌ | ❌ |
| Tourist Analytics | View Booking History | ❌ | ✅ | ❌ | ❌ |
| Tourist Analytics | View Spending Summary | ❌ | ✅ | ❌ | ❌ |
| Guide Analytics | View Own Dashboard | ❌ | ❌ | ✅ | ❌ |
| Guide Analytics | View Earnings Report | ❌ | ❌ | ✅ | ❌ |
| Guide Analytics | View Booking Statistics | ❌ | ❌ | ✅ | ❌ |
| Guide Analytics | View Rating Trends | ❌ | ❌ | ✅ | ❌ |
| Guide Analytics | Export Own Reports | ❌ | ❌ | ✅ | ❌ |
| Platform Analytics | View Revenue Reports | ❌ | ❌ | ❌ | ✅ |
| Platform Analytics | View User Statistics | ❌ | ❌ | ❌ | ✅ |
| Platform Analytics | View Booking Statistics | ❌ | ❌ | ❌ | ✅ |
| Platform Analytics | View Performance Metrics | ❌ | ❌ | ❌ | ✅ |
| Platform Analytics | Generate Custom Reports | ❌ | ❌ | ❌ | ✅ |
| Platform Analytics | Export All Reports | ❌ | ❌ | ❌ | ✅ |
| Platform Analytics | View Real-time Dashboard | ❌ | ❌ | ❌ | ✅ |

---

### 9. Notification Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| Notifications | View Own Notifications | ❌ | ✅ | ✅ | ✅ |
| Notifications | Mark as Read | ❌ | ✅ | ✅ | ✅ |
| Notifications | Mark All as Read | ❌ | ✅ | ✅ | ✅ |
| Notifications | Delete Notification | ❌ | ✅ | ✅ | ✅ |
| Notifications | Update Preferences | ❌ | ✅ | ✅ | ✅ |
| Notifications | Get Unread Count | ❌ | ✅ | ✅ | ✅ |
| System Notifications | Send to All Users | ❌ | ❌ | ❌ | ✅ |
| System Notifications | Send to Tourist Group | ❌ | ❌ | ❌ | ✅ |
| System Notifications | Send to Guide Group | ❌ | ❌ | ❌ | ✅ |

---

### 10. Wishlist Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| Wishlist | View Own Wishlist | ❌ | ✅ | ❌ | ❌ |
| Wishlist | Add Trip to Wishlist | ❌ | ✅ | ❌ | ❌ |
| Wishlist | Remove from Wishlist | ❌ | ✅ | ❌ | ❌ |
| Wishlist | Check if in Wishlist | ❌ | ✅ | ❌ | ❌ |
| Wishlist | Clear Wishlist | ❌ | ✅ | ❌ | ❌ |

---

### 11. Availability Management Permissions

| Resource | Action | Guest | Tourist | Guide | Admin |
|----------|--------|-------|---------|-------|-------|
| Guide Availability | View Guide Calendar | ❌ | ✅ | ✅ | ❌ |
| Guide Availability | Block Dates | ❌ | ❌ | ✅ | ❌ |
| Guide Availability | Unblock Dates | ❌ | ❌ | ✅ | ❌ |
| Guide Availability | Set Time Slots | ❌ | ❌ | ✅ | ❌ |
| Guide Availability | Update Schedule | ❌ | ❌ | ✅ | ❌ |

---

## Role-Based Access Summary

### Guest Capabilities
- **Public Access**: Browse and search trips, view details
- **Booking**: Create bookings and make payments
- **Lookup**: Access bookings via reference number
- **Documents**: Download tickets and invoices
- **Total Permissions**: ~15 permissions

### Tourist Capabilities
- **All Guest Capabilities** PLUS:
- **Account Management**: Profile, password, email
- **Enhanced Booking**: History, cancellation, rescheduling
- **Custom Services**: Book guides hourly
- **Reviews**: Create, update, delete reviews
- **Wishlist**: Save favorite trips
- **Notifications**: Receive and manage alerts
- **Payment Methods**: Save and manage cards
- **Total Permissions**: ~35 permissions

### Guide Capabilities
- **Account Management**: Profile, verification status
- **Trip Management**: Create, update, publish trips
- **Booking Management**: Confirm, reject, complete bookings
- **Financial Management**: View earnings, request withdrawals
- **Bank Accounts**: Manage payment details
- **Analytics**: Dashboard and reports
- **Availability**: Manage calendar and schedules
- **Reviews**: View and respond to reviews
- **Total Permissions**: ~30 permissions

### Admin Capabilities
- **Full System Access**: All platform features
- **User Management**: CRUD operations on all users
- **Guide Verification**: Approve/reject guide applications
- **Financial Operations**: Process withdrawals and refunds
- **Content Moderation**: Manage reviews and trips
- **Analytics**: Comprehensive reporting and dashboards
- **Audit**: Access to all system logs
- **Configuration**: System settings and parameters
- **Total Permissions**: ~40 permissions

---

## Security Notes

### Authentication Requirements
- JWT tokens are required for all authenticated operations
- Token expiration: 24 hours for regular users, 8 hours for admins
- Refresh tokens available for seamless re-authentication
- Email verification required for certain operations

### Authorization Middleware
```typescript
// Example middleware structure
requireRole(['TOURIST', 'GUIDE', 'ADMIN'])  // Multiple roles
requireRole('ADMIN')                         // Single role
requireAuth()                                // Any authenticated user
optionalAuth()                               // Guest or authenticated
```

### Rate Limiting
- Guest users: 100 requests/hour
- Authenticated users: 500 requests/hour
- Admins: 1000 requests/hour
- Payment operations: 10 requests/minute

### Data Access Rules
1. Users can only access their own data unless they are admins
2. Guides can view booking details for their trips
3. Admins can access all data for moderation and management
4. Financial data is encrypted at rest
5. Audit logs are created for all admin actions

---

## Implementation Notes

### Permission Checking Pattern
```typescript
// Example permission check
if (!hasPermission(user, 'BOOKING:CREATE')) {
  throw new ForbiddenError('Insufficient permissions');
}

// Resource ownership check
if (user.id !== resource.ownerId && user.role !== 'ADMIN') {
  throw new ForbiddenError('Access denied');
}
```

### Dynamic Permissions
Some permissions are context-dependent:
- **Cancel Booking**: Only if within cancellation window
- **Write Review**: Only for completed bookings
- **Request Withdrawal**: Only if balance > minimum threshold
- **Create Trip**: Only if guide is verified

---

## Total Permission Count

| Actor | Total Permissions |
|-------|------------------|
| Guest | 15 |
| Tourist | 35 |
| Guide | 30 |
| Admin | 40 |
| **System Total** | **70+ unique permissions** |

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2024 | Initial access control matrix |

---

## References

- [BPMN Use Cases](./BPMN_USE_CASES.md)
- [Feature Workflows](./FEATURE_WORKFLOWS.md)
- [Frontend Deployment Guide](./FRONTEND_DEPLOYMENT_GUIDE.md)
