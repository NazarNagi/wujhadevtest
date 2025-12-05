# Wujha Frontend

A modern travel booking platform frontend for discovering Saudi Arabia with local expert guides.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React

## Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/             # Auth pages (login, register)
│   │   ├── (dashboard)/        # Portal pages (tourist, guide, admin)
│   │   ├── (public)/           # Public pages (trips, destinations)
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Home page
│   ├── components/
│   │   ├── layout/             # Layout components (Header, Footer, DashboardLayout)
│   │   ├── providers/          # Context providers (Query, Auth)
│   │   ├── trips/              # Trip-related components
│   │   └── ui/                 # Reusable UI components
│   ├── hooks/
│   │   └── api/                # API hooks (useAuth, useTrips, useBookings, etc.)
│   ├── lib/
│   │   ├── api-client.ts       # Axios API client
│   │   └── utils.ts            # Utility functions
│   ├── store/
│   │   └── auth.ts             # Zustand auth store
│   └── types/
│       └── index.ts            # TypeScript type definitions
├── public/                     # Static assets
├── tailwind.config.ts          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies
```

## Features

### Public Pages
- **Home** (`/`) - Landing page with hero, destinations, how it works
- **Trips** (`/trips`) - Browse and search trips with filters
- **Trip Details** (`/trips/[id]`) - View trip information and book
- **Destinations** (`/destinations`) - Browse by location
- **Guides** (`/guides`) - Featured guides list

### Tourist Portal (`/tourist/`)
- **Dashboard** - Overview, upcoming trips, quick actions
- **Bookings** - View and manage bookings
- **Wishlist** - Saved trips
- **Reviews** - Write and manage reviews
- **Payment Methods** - Manage saved cards
- **Settings** - Profile and preferences

### Guide Portal (`/guide/`)
- **Dashboard** - Stats, pending bookings, earnings summary
- **My Trips** - Create and manage trips
- **Bookings** - Accept/reject booking requests
- **Reviews** - View and respond to reviews
- **Earnings** - View transaction history
- **Withdrawals** - Request payouts
- **Bank Accounts** - Manage payout accounts
- **Profile** - Update bio, photos, verification

### Admin Portal (`/admin/`)
- **Dashboard** - Platform stats, alerts, quick actions
- **Tourists** - User management
- **Guides** - Guide management and verification
- **Pending Approvals** - Review new guide applications
- **Trips** - Content moderation
- **Bookings** - View all bookings
- **Withdrawals** - Process payout requests
- **Reviews** - Handle reported content
- **Analytics** - Platform metrics
- **Audit Logs** - Activity tracking

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running on port 3001

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

### Available Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
npm run type-check # Run TypeScript compiler
```

## API Integration

The frontend communicates with the backend via REST API. All API calls are made through:

- **API Client** (`src/lib/api-client.ts`) - Axios instance with interceptors
- **API Hooks** (`src/hooks/api/`) - React Query hooks for each domain

### Authentication

- JWT tokens stored in localStorage
- Auth state managed by Zustand store
- Protected routes check authentication status
- Role-based access control (tourist, guide, admin)

### Query Keys

Each domain uses consistent query key patterns:

```typescript
// Trips
tripKeys.all        // ['trips']
tripKeys.detail(id) // ['trips', 'detail', id]

// Bookings
bookingKeys.all          // ['bookings']
bookingKeys.list(filters) // ['bookings', 'list', filters]
```

## Styling

### Brand Colors

```css
primary   - Green (#22c55e) - Saudi nature
secondary - Gold (#eab308) - Luxury/heritage
desert    - Warm browns - Desert landscape
sand      - Warm yellows - Dunes
```

### Components

UI components use:
- **CVA** (class-variance-authority) for variant-based styling
- **Tailwind Merge** for class conflict resolution
- **Radix UI** for accessible primitives

## Type Safety

All types are defined in `src/types/index.ts` and match the backend:
- Enums (BookingStatus, TripStatus, etc.)
- Entity interfaces (Trip, Booking, User, etc.)
- API response types
- Form input types (DTOs)

## State Management

### Auth Store (Zustand)

```typescript
useAuthStore()
  .user          // Current user
  .token         // JWT token
  .isAuthenticated
  .setAuth()     // Login
  .logout()      // Logout
```

### Server State (React Query)

Data from API is cached and synchronized using React Query:
- Automatic background refetching
- Optimistic updates for mutations
- Query invalidation on related changes

## Contributing

1. Follow the established patterns for new features
2. Use TypeScript strictly (no `any`)
3. Write components with accessibility in mind
4. Use semantic HTML and ARIA attributes
5. Test responsive design on all breakpoints

## License

Private - Wujha Platform

