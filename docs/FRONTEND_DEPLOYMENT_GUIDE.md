# Frontend Development & Deployment Guide - Wujha Tourism Platform

This comprehensive guide covers frontend development, architecture, and deployment strategies for the Wujha Tourism Platform.

## Table of Contents

1. [Recommended Tech Stack](#1-recommended-tech-stack)
2. [Project Structure](#2-project-structure)
3. [API Integration](#3-api-integration)
4. [Pages & Screens Required](#4-pages--screens-required)
5. [Deployment Options](#5-deployment-options)
6. [Environment Configuration](#6-environment-configuration)
7. [CI/CD Pipeline Setup](#7-cicd-pipeline-setup)
8. [Security Considerations](#8-security-considerations)

---

## 1. Recommended Tech Stack

### 1.1 Framework Comparison

#### Option A: React + Next.js (Recommended)

**Pros:**
- Server-Side Rendering (SSR) for better SEO
- Static Site Generation (SSG) for fast loading
- API routes for BFF (Backend for Frontend) pattern
- Image optimization built-in
- Large ecosystem and community
- Excellent TypeScript support
- Vercel deployment (creators of Next.js)

**Cons:**
- Steeper learning curve than basic React
- More opinionated structure

**Recommended For:**
- Production applications
- SEO-critical pages (trip listings, guide profiles)
- Better performance out of the box

**Tech Stack:**
```
- Framework: Next.js 14+ (App Router)
- Language: TypeScript
- State Management: Zustand or Redux Toolkit
- UI Library: Tailwind CSS + shadcn/ui
- Forms: React Hook Form + Zod
- API Client: Axios or TanStack Query
- Charts: Recharts or Chart.js
- Maps: Google Maps API or Mapbox
- Date Handling: date-fns or dayjs
- Icons: Lucide React or Heroicons
```

---

#### Option B: Vue + Nuxt.js

**Pros:**
- Easier learning curve
- Excellent documentation
- Built-in state management (Pinia)
- Auto-imports for better DX
- Nuxt Content for documentation

**Cons:**
- Smaller ecosystem than React
- Fewer UI component libraries
- Less job market demand

**Tech Stack:**
```
- Framework: Nuxt 3
- Language: TypeScript
- State Management: Pinia
- UI Library: Tailwind CSS + Nuxt UI
- Forms: VeeValidate
- API Client: $fetch (built-in)
- Charts: Vue-chartjs
```

---

### 1.2 Recommended Stack (Next.js)

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.0.0",
    
    "zustand": "^4.4.0",
    "axios": "^1.6.0",
    "@tanstack/react-query": "^5.0.0",
    
    "tailwindcss": "^3.4.0",
    "@radix-ui/react-*": "latest",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    
    "react-hook-form": "^7.48.0",
    "zod": "^3.22.0",
    "@hookform/resolvers": "^3.3.0",
    
    "date-fns": "^2.30.0",
    "lucide-react": "^0.294.0",
    "recharts": "^2.10.0",
    
    "react-hot-toast": "^2.4.1",
    "js-cookie": "^3.0.5",
    "@google-maps/react-wrapper": "^1.1.35"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.2.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^14.0.0",
    "prettier": "^3.0.0",
    "prettier-plugin-tailwindcss": "^0.5.0"
  }
}
```

---

### 1.3 State Management

#### Zustand (Recommended for Simplicity)

```typescript
// stores/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'TOURIST' | 'GUIDE' | 'ADMIN';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) =>
        set({ user, token, isAuthenticated: true }),
      logout: () =>
        set({ user: null, token: null, isAuthenticated: false }),
    }),
    { name: 'auth-storage' }
  )
);
```

#### Redux Toolkit (For Complex State)

```typescript
// store/slices/authSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  user: User | null;
  token: string | null;
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: null } as AuthState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
    },
  },
});
```

---

### 1.4 UI Component Libraries

#### shadcn/ui (Recommended)

**Why shadcn/ui:**
- Copy-paste components (you own the code)
- Built on Radix UI (accessible)
- Fully customizable with Tailwind
- TypeScript first
- No runtime overhead

**Installation:**
```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button
npx shadcn-ui@latest add form
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add card
npx shadcn-ui@latest add calendar
npx shadcn-ui@latest add select
```

#### Alternative: Material UI

```bash
npm install @mui/material @emotion/react @emotion/styled
```

---

## 2. Project Structure

### 2.1 Recommended Folder Structure (Next.js App Router)

```
wujha-frontend/
├── public/
│   ├── images/
│   │   ├── destinations/
│   │   ├── guides/
│   │   └── trips/
│   ├── icons/
│   └── fonts/
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (tourist)/
│   │   │   ├── dashboard/
│   │   │   ├── trips/
│   │   │   ├── bookings/
│   │   │   ├── wishlist/
│   │   │   └── profile/
│   │   │
│   │   ├── (guide)/
│   │   │   ├── dashboard/
│   │   │   ├── trips/
│   │   │   ├── bookings/
│   │   │   ├── earnings/
│   │   │   └── profile/
│   │   │
│   │   ├── (admin)/
│   │   │   ├── dashboard/
│   │   │   ├── users/
│   │   │   ├── guides/
│   │   │   ├── withdrawals/
│   │   │   └── analytics/
│   │   │
│   │   ├── (public)/
│   │   │   ├── page.tsx              # Home
│   │   │   ├── trips/
│   │   │   ├── guides/
│   │   │   ├── about/
│   │   │   └── contact/
│   │   │
│   │   ├── api/                      # Optional: BFF endpoints
│   │   │   └── proxy/
│   │   │
│   │   ├── layout.tsx                # Root layout
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── ui/                       # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Navigation.tsx
│   │   │
│   │   ├── trips/
│   │   │   ├── TripCard.tsx
│   │   │   ├── TripList.tsx
│   │   │   ├── TripFilters.tsx
│   │   │   ├── TripDetails.tsx
│   │   │   └── BookingForm.tsx
│   │   │
│   │   ├── bookings/
│   │   │   ├── BookingCard.tsx
│   │   │   ├── BookingList.tsx
│   │   │   └── BookingDetails.tsx
│   │   │
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   │
│   │   └── shared/
│   │       ├── LoadingSpinner.tsx
│   │       ├── ErrorMessage.tsx
│   │       ├── Pagination.tsx
│   │       └── SearchBar.tsx
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts            # Axios instance
│   │   │   ├── auth.ts
│   │   │   ├── trips.ts
│   │   │   ├── bookings.ts
│   │   │   └── ...
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useTrips.ts
│   │   │   ├── useBookings.ts
│   │   │   └── useDebounce.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── cn.ts                # Class name merger
│   │   │   ├── format.ts            # Date, currency formatters
│   │   │   ├── validators.ts
│   │   │   └── constants.ts
│   │   │
│   │   └── schemas/
│   │       ├── auth.ts              # Zod schemas
│   │       ├── booking.ts
│   │       └── trip.ts
│   │
│   ├── stores/
│   │   ├── authStore.ts
│   │   ├── bookingStore.ts
│   │   └── tripStore.ts
│   │
│   ├── types/
│   │   ├── user.ts
│   │   ├── trip.ts
│   │   ├── booking.ts
│   │   └── index.ts
│   │
│   └── styles/
│       └── globals.css
│
├── .env.local
├── .env.production
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

### 2.2 Component Architecture

#### Atomic Design Pattern

```
Atoms → Molecules → Organisms → Templates → Pages
```

**Example:**

```typescript
// Atoms: Basic building blocks
<Button />
<Input />
<Label />

// Molecules: Simple combinations
<FormField>
  <Label />
  <Input />
  <ErrorMessage />
</FormField>

// Organisms: Complex components
<TripCard>
  <Image />
  <TripInfo />
  <PriceTag />
  <Button />
</TripCard>

// Templates: Page layouts
<DashboardTemplate>
  <Header />
  <Sidebar />
  <Content />
</DashboardTemplate>

// Pages: Specific instances
<TouristDashboard />
```

---

## 3. API Integration

### 3.1 Axios Setup

```typescript
// lib/api/client.ts
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired, logout user
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

---

### 3.2 API Service Layer

```typescript
// lib/api/trips.ts
import apiClient from './client';
import type { Trip, TripSearchFilters } from '@/types/trip';

export const tripApi = {
  // Get all trips
  getTrips: async (filters?: TripSearchFilters) => {
    const { data } = await apiClient.get<Trip[]>('/trips', {
      params: filters,
    });
    return data;
  },

  // Get trip by ID
  getTripById: async (id: string) => {
    const { data } = await apiClient.get<Trip>(`/trips/${id}`);
    return data;
  },

  // Search trips
  searchTrips: async (query: string, filters?: TripSearchFilters) => {
    const { data } = await apiClient.get<Trip[]>('/trips/search', {
      params: { query, ...filters },
    });
    return data;
  },

  // Create trip (guide only)
  createTrip: async (tripData: CreateTripDTO) => {
    const { data } = await apiClient.post<Trip>('/trips', tripData);
    return data;
  },

  // Update trip
  updateTrip: async (id: string, tripData: Partial<Trip>) => {
    const { data } = await apiClient.put<Trip>(`/trips/${id}`, tripData);
    return data;
  },

  // Delete trip
  deleteTrip: async (id: string) => {
    await apiClient.delete(`/trips/${id}`);
  },
};
```

---

### 3.3 React Query Integration

```typescript
// lib/hooks/useTrips.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tripApi } from '@/lib/api/trips';
import { toast } from 'react-hot-toast';

export const useTrips = (filters?: TripSearchFilters) => {
  return useQuery({
    queryKey: ['trips', filters],
    queryFn: () => tripApi.getTrips(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useTrip = (id: string) => {
  return useQuery({
    queryKey: ['trip', id],
    queryFn: () => tripApi.getTripById(id),
    enabled: !!id,
  });
};

export const useCreateTrip = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: tripApi.createTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast.success('Trip created successfully!');
    },
    onError: (error) => {
      toast.error('Failed to create trip');
    },
  });
};
```

---

### 3.4 JWT Token Management

```typescript
// lib/utils/auth.ts
import Cookies from 'js-cookie';

export const tokenManager = {
  getToken: () => {
    return Cookies.get('auth_token') || null;
  },

  setToken: (token: string, expiresIn: number = 7) => {
    Cookies.set('auth_token', token, { expires: expiresIn });
  },

  removeToken: () => {
    Cookies.remove('auth_token');
  },

  getRefreshToken: () => {
    return Cookies.get('refresh_token') || null;
  },

  setRefreshToken: (token: string) => {
    Cookies.set('refresh_token', token, { expires: 30 });
  },
};
```

---

### 3.5 Error Handling

```typescript
// lib/utils/errorHandler.ts
import { AxiosError } from 'axios';
import { toast } from 'react-hot-toast';

export const handleApiError = (error: unknown) => {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message || error.message;
    const status = error.response?.status;

    switch (status) {
      case 400:
        toast.error(`Invalid request: ${message}`);
        break;
      case 401:
        toast.error('Please login to continue');
        break;
      case 403:
        toast.error('You do not have permission');
        break;
      case 404:
        toast.error('Resource not found');
        break;
      case 500:
        toast.error('Server error. Please try again later');
        break;
      default:
        toast.error(message || 'Something went wrong');
    }
  } else {
    toast.error('An unexpected error occurred');
  }
};
```

---

## 4. Pages & Screens Required

### 4.1 Public Pages (Guest Access)

```
1. Home Page (/)
   - Hero section
   - Featured destinations
   - Popular trips
   - How it works
   - Testimonials
   - Call to action

2. Trip Listing (/trips)
   - Search bar
   - Filters sidebar
   - Trip cards grid
   - Pagination
   - Sort options

3. Trip Details (/trips/[id])
   - Image gallery
   - Trip information
   - Itinerary
   - Guide profile preview
   - Reviews
   - Booking form
   - Similar trips

4. Guide Directory (/guides)
   - Guide cards
   - Filters (specialty, language, rating)
   - Search

5. Guide Profile (/guides/[id])
   - Profile information
   - Reviews
   - Trips offered
   - Availability calendar
   - Book custom guide button

6. About (/about)
7. Contact (/contact)
8. FAQ (/faq)
9. Terms & Conditions (/terms)
10. Privacy Policy (/privacy)
```

---

### 4.2 Authentication Pages

```
11. Login (/login)
    - Email/password form
    - Social login (optional)
    - Forgot password link
    - Register link

12. Register (/register)
    - Tourist registration
    - Guide registration (separate flow)
    - Email verification

13. Forgot Password (/forgot-password)
14. Reset Password (/reset-password/[token])
15. Email Verification (/verify-email/[token])
```

---

### 4.3 Tourist Pages (Registered Users)

```
16. Tourist Dashboard (/tourist/dashboard)
    - Upcoming bookings
    - Quick stats
    - Wishlist preview
    - Recent reviews

17. My Bookings (/tourist/bookings)
    - Tabs: Upcoming, Past, Cancelled
    - Booking cards
    - Quick actions (cancel, reschedule)

18. Booking Details (/tourist/bookings/[id])
    - Full booking information
    - Ticket download
    - Invoice download
    - Cancel/reschedule buttons
    - Contact guide

19. Booking Lookup (/bookings/lookup)
    - For guest bookings
    - Enter reference + email

20. Browse Trips (/tourist/trips)
    - Enhanced filtering
    - Save to wishlist
    - Quick book

21. Wishlist (/tourist/wishlist)
    - Saved trips
    - Remove from wishlist
    - Quick book

22. My Reviews (/tourist/reviews)
    - Reviews written
    - Edit/delete options

23. Write Review (/tourist/reviews/new)
    - Select booking
    - Rating + comment
    - Photo upload

24. Profile Settings (/tourist/profile)
    - Personal information
    - Change password
    - Notification preferences
    - Delete account

25. Payment Methods (/tourist/payment-methods)
    - Saved cards
    - Add new card
    - Set default

26. Notifications (/tourist/notifications)
    - All notifications
    - Mark as read
    - Filter by type

27. Custom Guide Booking (/tourist/book-guide/[guideId])
    - Select date and time
    - Choose hours
    - Calculate price
    - Book and pay
```

---

### 4.4 Guide Pages (Verified Guides)

```
28. Guide Dashboard (/guide/dashboard)
    - Earnings summary
    - Pending bookings
    - Statistics
    - Recent reviews

29. My Trips (/guide/trips)
    - Trip list
    - Create new trip button
    - Edit/delete actions

30. Create Trip (/guide/trips/new)
    - Multi-step form
    - Trip details
    - Itinerary builder
    - Image upload
    - Pricing
    - Availability

31. Edit Trip (/guide/trips/[id]/edit)

32. Manage Bookings (/guide/bookings)
    - Tabs: Pending, Confirmed, Completed
    - Confirm/reject actions
    - Contact tourist

33. Booking Details (/guide/bookings/[id])
    - Full details
    - Tourist information
    - Actions (confirm, complete)

34. Earnings (/guide/earnings)
    - Available balance
    - Pending balance
    - Transaction history
    - Request withdrawal

35. Withdrawal Request (/guide/withdrawals/new)
    - Enter amount
    - Select bank account
    - Submit

36. Withdrawal History (/guide/withdrawals)
    - All withdrawal requests
    - Status tracking

37. Bank Accounts (/guide/bank-accounts)
    - Saved accounts
    - Add new account

38. Availability Calendar (/guide/availability)
    - Calendar view
    - Block/unblock dates
    - Set time slots

39. Reviews Received (/guide/reviews)
    - All reviews
    - Respond to reviews
    - Rating analytics

40. Guide Profile (/guide/profile)
    - Personal information
    - Professional details
    - Document management
    - Change password
```

---

### 4.5 Admin Pages (System Administration)

```
41. Admin Dashboard (/admin/dashboard)
    - Platform statistics
    - Recent activity
    - Pending approvals
    - Alerts

42. User Management (/admin/users)
    - Tabs: All, Tourists, Guides, Admins
    - Search and filter
    - User actions (suspend, activate, delete)

43. User Details (/admin/users/[id])
    - Full user information
    - Activity log
    - Actions

44. Guide Verification (/admin/guides/pending)
    - Pending guide applications
    - Review documents
    - Approve/reject

45. Guide Documents (/admin/guides/[id]/documents)
    - View all documents
    - Verification status

46. Trip Management (/admin/trips)
    - All trips
    - Suspend/feature trips
    - Moderate content

47. Booking Management (/admin/bookings)
    - All bookings
    - Cancel/refund
    - Support actions

48. Withdrawal Approval (/admin/withdrawals)
    - Pending withdrawals
    - Review and approve/reject

49. Review Moderation (/admin/reviews)
    - Flagged reviews
    - Hide/delete
    - User warnings

50. Analytics (/admin/analytics)
    - Revenue reports
    - User statistics
    - Booking trends
    - Performance metrics

51. Revenue Reports (/admin/analytics/revenue)
    - Date range selection
    - Charts and graphs
    - Export options

52. User Reports (/admin/analytics/users)
    - Growth metrics
    - Retention
    - Segmentation

53. Booking Reports (/admin/analytics/bookings)
    - Conversion rates
    - Popular destinations
    - Cancellation analysis

54. Audit Logs (/admin/audit)
    - All admin actions
    - Filter by user/action
    - Export

55. Settings (/admin/settings)
    - Platform configuration
    - Fee management
    - Tax rates
    - Email templates

56. Payment Transactions (/admin/payments)
    - All transactions
    - Refund management
    - Transaction details

57. Content Management (/admin/content)
    - Static pages
    - FAQ management
    - Banner management

58. Notification Management (/admin/notifications)
    - Send bulk notifications
    - Template management

59. System Health (/admin/system)
    - Server status
    - Database health
    - API performance

60. Admin Profile (/admin/profile)
    - Personal settings
    - Change password
    - 2FA setup
```

---

## 5. Deployment Options

### 5.1 Vercel (Recommended for Next.js)

**Why Vercel:**
- Built by Next.js creators
- Zero-config deployment
- Automatic HTTPS
- Global CDN
- Serverless functions
- Preview deployments
- Built-in analytics

**Setup:**

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Configure environment variables in Vercel dashboard

4. Auto-deployment on git push

**vercel.json:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["bom1"],
  "env": {
    "NEXT_PUBLIC_API_URL": "@api_url"
  }
}
```

**Pricing:**
- Free: Hobby projects
- Pro ($20/month): Team collaboration
- Enterprise: Custom pricing

---

### 5.2 Netlify

**Features:**
- Git-based deployment
- Form handling
- Edge functions
- Split testing
- Analytics

**Deploy:**
```bash
npm install -g netlify-cli
netlify deploy --prod
```

**netlify.toml:**
```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NEXT_PUBLIC_API_URL = "https://api.wujha.sa"
```

---

### 5.3 AWS Amplify

**Features:**
- AWS integration
- Backend services
- Authentication
- Storage
- CI/CD

**amplify.yml:**
```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: .next
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
```

---

### 5.4 Docker + Cloud Run (Advanced)

**Dockerfile:**
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000

CMD ["node", "server.js"]
```

**Deploy to Cloud Run:**
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/wujha-frontend
gcloud run deploy wujha-frontend \
  --image gcr.io/PROJECT_ID/wujha-frontend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

---

### 5.5 Deployment Comparison

| Feature | Vercel | Netlify | AWS Amplify | Cloud Run |
|---------|--------|---------|-------------|-----------|
| **Ease of Setup** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Next.js Support** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Global CDN** | ✅ | ✅ | ✅ | ✅ |
| **Auto-scaling** | ✅ | ✅ | ✅ | ✅ |
| **Preview Deploys** | ✅ | ✅ | ✅ | ❌ |
| **Cost (Free Tier)** | Generous | Generous | Limited | Pay-per-use |
| **Custom Domain** | ✅ | ✅ | ✅ | ✅ |
| **SSL Certificate** | Auto | Auto | Auto | Auto |
| **Serverless Functions** | ✅ | ✅ | ✅ | ✅ |

**Recommendation:**
- **Vercel** for Next.js (best DX, performance)
- **Netlify** for static-heavy sites
- **AWS Amplify** if using AWS ecosystem
- **Cloud Run** for full control

---

## 6. Environment Configuration

### 6.1 Environment Variables

**.env.local (Development):**
```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_API_TIMEOUT=10000

# Authentication
NEXT_PUBLIC_JWT_SECRET=your-dev-secret-key
NEXT_PUBLIC_REFRESH_TOKEN_EXPIRY=2592000

# Payment Gateway
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...

# Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-maps-key

# Analytics
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Feature Flags
NEXT_PUBLIC_ENABLE_CUSTOM_GUIDE_BOOKING=true
NEXT_PUBLIC_ENABLE_SOCIAL_LOGIN=false

# Upload
NEXT_PUBLIC_MAX_FILE_SIZE=5242880
NEXT_PUBLIC_ALLOWED_FILE_TYPES=image/jpeg,image/png,image/webp

# App Configuration
NEXT_PUBLIC_APP_NAME=Wujha
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPPORT_EMAIL=support@wujha.sa
```

**.env.production:**
```env
NEXT_PUBLIC_API_URL=https://api.wujha.sa/api
NEXT_PUBLIC_APP_URL=https://wujha.sa
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_live_...
# ... production values
```

---

### 6.2 Configuration File

```typescript
// lib/config.ts
export const config = {
  api: {
    baseURL: process.env.NEXT_PUBLIC_API_URL!,
    timeout: Number(process.env.NEXT_PUBLIC_API_TIMEOUT) || 10000,
  },
  
  app: {
    name: process.env.NEXT_PUBLIC_APP_NAME || 'Wujha',
    url: process.env.NEXT_PUBLIC_APP_URL!,
    supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL!,
  },
  
  features: {
    customGuideBooking: process.env.NEXT_PUBLIC_ENABLE_CUSTOM_GUIDE_BOOKING === 'true',
    socialLogin: process.env.NEXT_PUBLIC_ENABLE_SOCIAL_LOGIN === 'true',
  },
  
  upload: {
    maxFileSize: Number(process.env.NEXT_PUBLIC_MAX_FILE_SIZE) || 5 * 1024 * 1024,
    allowedTypes: process.env.NEXT_PUBLIC_ALLOWED_FILE_TYPES?.split(',') || [],
  },
  
  pagination: {
    defaultPageSize: 20,
    maxPageSize: 100,
  },
} as const;
```

---

## 7. CI/CD Pipeline Setup

### 7.1 GitHub Actions

**.github/workflows/deploy.yml:**
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run lint

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test

  build:
    runs-on: ubuntu-latest
    needs: [lint, test]
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-artifact@v3
        with:
          name: build
          path: .next

  deploy:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

### 7.2 Automated Testing

**package.json scripts:**
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:e2e": "playwright test",
    "lint": "eslint . --ext .ts,.tsx",
    "lint:fix": "eslint . --ext .ts,.tsx --fix",
    "type-check": "tsc --noEmit"
  }
}
```

---

## 8. Security Considerations

### 8.1 Authentication Security

```typescript
// Secure cookie settings
const secureCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60, // 7 days
};

// CSRF protection
import { csrf } from '@/lib/csrf';
app.use(csrf());

// Rate limiting
import rateLimit from 'express-rate-limit';
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
```

---

### 8.2 XSS Prevention

```typescript
// Sanitize user input
import DOMPurify from 'isomorphic-dompurify';

const sanitizeHTML = (dirty: string) => {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong'],
  });
};
```

---

### 8.3 Content Security Policy

```typescript
// next.config.js
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin'
  },
];

module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};
```

---

### 8.4 Environment Variables Security

- Never commit `.env` files
- Use different keys for dev/prod
- Rotate secrets regularly
- Use secret management (AWS Secrets Manager, Vercel Env)

---

### 8.5 API Security Checklist

- ✅ HTTPS only in production
- ✅ JWT token validation
- ✅ Input validation and sanitization
- ✅ Rate limiting
- ✅ CORS configuration
- ✅ SQL injection prevention
- ✅ XSS prevention
- ✅ CSRF protection
- ✅ Secure headers
- ✅ Regular dependency updates

---

## Summary

This frontend deployment guide provides:

✅ **Complete tech stack recommendations** (Next.js, TypeScript, Tailwind, shadcn/ui)  
✅ **Detailed project structure** with organized folders and files  
✅ **API integration patterns** with Axios and React Query  
✅ **60+ pages/screens specification** for all user roles  
✅ **Multiple deployment options** (Vercel, Netlify, AWS, Docker)  
✅ **Environment configuration** for dev/prod  
✅ **CI/CD pipeline setup** with GitHub Actions  
✅ **Security best practices** and implementation  

This guide serves as a complete reference for frontend developers to build and deploy the Wujha Tourism Platform efficiently and securely.

---

## Next Steps

1. **Setup Project**: Initialize Next.js with TypeScript
2. **Install Dependencies**: Add UI library, state management, API client
3. **Configure Environment**: Set up .env files
4. **Build Components**: Start with atomic components
5. **Integrate APIs**: Connect to backend services
6. **Test Thoroughly**: Unit, integration, and E2E tests
7. **Deploy**: Choose deployment platform
8. **Monitor**: Set up analytics and error tracking

---

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [React Query](https://tanstack.com/query)
- [Zustand](https://github.com/pmndrs/zustand)
- [Vercel Deployment](https://vercel.com/docs)

---

**Version:** 1.0  
**Last Updated:** 2024  
**Maintainer:** Frontend Team
