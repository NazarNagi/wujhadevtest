# WujhaTrip - Tourism Application for Saudi Arabia

A comprehensive tourism application enabling tourists to discover and book trips with local guides across Saudi Arabia. Full-stack TypeScript application with Next.js frontend and Express.js backend.

## 🌟 Features

### For Tourists
- **Trip Discovery** - Browse, search, and filter trips by destination, category, price
- **Guest Booking** - Book trips without creating an account
- **Registered User Booking** - Full booking management with history
- **Custom Tour Requests** - Request personalized tours from guides
- **Payment Methods** - Save and manage payment options
- **Wishlist** - Save favorite trips for later
- **Reviews** - Rate and review completed trips

### For Guides
- **Trip Management** - Create, edit, publish, and manage tours
- **Booking Management** - Accept, reject, and complete bookings
- **Availability Scheduling** - Set weekly availability hours
- **Earnings Dashboard** - Track revenue and completed tours
- **Withdrawal Requests** - Request payouts to bank accounts
- **Profile Management** - Showcase bio, languages, specialties

### For Admins
- **Guide Approval** - Review and approve guide applications
- **User Management** - Manage tourists and guides
- **Booking Oversight** - View all bookings across platform
- **Withdrawal Processing** - Approve/reject withdrawal requests
- **Review Moderation** - Moderate user reviews
- **Analytics Dashboard** - Platform-wide statistics

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Zustand** - State management
- **React Query** - Server state management
- **Axios** - HTTP client
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **PostgreSQL** - Database (with mock data fallback)

### Testing
- **Jest** - Test framework
- 49 test files covering services and API endpoints

## 📁 Project Structure

```
wujhadevtest/
├── frontend/                    # Next.js Frontend Application
│   ├── src/
│   │   ├── app/                 # App Router pages
│   │   │   ├── (auth)/          # Authentication pages
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   ├── forgot-password/
│   │   │   │   └── admin/
│   │   │   ├── (dashboard)/     # Protected dashboard pages
│   │   │   │   ├── admin/       # Admin panel (15 pages)
│   │   │   │   ├── guide/       # Guide dashboard (14 pages)
│   │   │   │   └── tourist/     # Tourist dashboard (9 pages)
│   │   │   ├── (public)/        # Public pages (19 pages)
│   │   │   │   ├── trips/       # Trip listing & details
│   │   │   │   ├── guides/      # Guide profiles
│   │   │   │   ├── destinations/
│   │   │   │   ├── book/        # Guest booking page
│   │   │   │   └── ...more
│   │   │   └── page.tsx         # Landing page
│   │   ├── components/
│   │   │   ├── layout/          # Header, Footer, DashboardLayout
│   │   │   ├── ui/              # Reusable UI components
│   │   │   ├── trips/           # Trip-related components
│   │   │   └── providers/       # Context providers
│   │   ├── hooks/api/           # React Query hooks
│   │   ├── store/               # Zustand stores
│   │   ├── lib/                 # API client, utilities
│   │   └── types/               # TypeScript types
│   └── package.json
│
├── src/                         # Backend Application
│   ├── api/
│   │   ├── controllers/         # Request handlers (8 files)
│   │   │   ├── authController.ts
│   │   │   ├── tripController.ts
│   │   │   ├── bookingController.ts
│   │   │   ├── reviewController.ts
│   │   │   ├── guideController.ts
│   │   │   ├── touristController.ts
│   │   │   └── adminController.ts
│   │   ├── routes/              # API routes (9 files)
│   │   │   ├── auth.ts          # /api/auth/*
│   │   │   ├── trips.ts         # /api/trips/*
│   │   │   ├── bookings.ts      # /api/bookings/*
│   │   │   ├── reviews.ts       # /api/reviews/*
│   │   │   ├── guide.ts         # /api/guide/* (protected)
│   │   │   ├── guides.ts        # /api/guides/* (public)
│   │   │   ├── tourist.ts       # /api/tourist/*
│   │   │   └── admin.ts         # /api/admin/*
│   │   ├── middleware/          # Express middleware
│   │   └── server.ts            # Express app entry
│   ├── services/
│   │   ├── tourist/             # Tourist business logic (14 files)
│   │   ├── guide/               # Guide business logic (13 files)
│   │   ├── admin/               # Admin business logic (12 files)
│   │   └── shared/              # Shared services (5 files)
│   ├── models/                  # Domain entities (19 models)
│   ├── repositories/mockData/   # In-memory data store
│   ├── types/                   # TypeScript types & enums
│   ├── utils/                   # Utilities
│   └── db/                      # Database connection & repositories
│
├── database/migrations/         # SQL migrations (12 files)
├── tests/                       # Jest test suites (49 files)
├── docs/                        # Documentation (14 files)
└── package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- PostgreSQL (optional - app works with mock data)

### Installation

```bash
# Clone and install
cd wujhadevtest
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Running the Application

```bash
# Terminal 1: Start Backend API (Port 3001)
npm run start:api

# Terminal 2: Start Frontend (Port 3000)
cd frontend
npm run dev
```

### Access URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Health**: http://localhost:3001/api/health

## 🔐 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Tourist | tourist@test.com | Test1234! |
| Guide | guide@test.com | Test1234! |
| Admin | admin@test.com | Admin1234! |
| Pending Guide | pending.guide@test.com | Test1234! |

## 📱 User Flows

### Guest Booking Flow
1. Browse trips at `/trips`
2. Click on a trip → View details
3. Select date and guests → Click "Book Now"
4. Enter guest info (name, email, phone)
5. Complete payment
6. Receive booking confirmation

### Registered User Booking Flow
1. Login as tourist
2. Browse and select a trip
3. Click "Book Now" → Redirects to dashboard booking
4. Review trip details → Payment → Confirmation
5. View booking in "My Bookings"

### Guide Workflow
1. Register as guide → Account is pending
2. Admin approves guide
3. Create trips → Set pricing, dates, details
4. Receive bookings from tourists
5. Confirm/reject bookings
6. Complete trips → Earn revenue
7. Request withdrawals

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/tourist/register` - Tourist registration
- `POST /api/auth/guide/register` - Guide registration
- `POST /api/auth/tourist/login` - Tourist login
- `POST /api/auth/guide/login` - Guide login
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/logout` - Logout

### Trips
- `GET /api/trips` - List trips (with filters)
- `GET /api/trips/:id` - Get trip details
- `GET /api/trips/featured` - Get featured trips

### Bookings
- `POST /api/bookings` - Create booking (authenticated)
- `POST /api/bookings/guest` - Create guest booking
- `GET /api/bookings/:id` - Get booking details

### Guides (Public)
- `GET /api/guides/:id` - Get guide profile
- `GET /api/guides/:id/trips` - Get guide's trips

### Reviews
- `GET /api/reviews/trip/:tripId` - Get trip reviews
- `GET /api/reviews/guide/:guideId` - Get guide reviews

### Protected Routes
- `/api/tourist/*` - Tourist dashboard endpoints
- `/api/guide/*` - Guide dashboard endpoints  
- `/api/admin/*` - Admin panel endpoints

## 📊 Project Statistics

| Category | Count |
|----------|-------|
| Backend Source Files | 140 |
| Frontend Source Files | 109 |
| Test Files | 49 |
| Domain Models | 19 |
| API Controllers | 8 |
| API Routes | 9 |
| Services | 44 |
| Documentation Files | 14 |

## 📝 Configuration

### Environment Variables

```env
# Backend (.env)
PORT=3001
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000

# Database (optional)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wujha_db
DB_USER=postgres
DB_PASSWORD=password
```

### Frontend Configuration

The frontend connects to the backend API at `http://localhost:3001/api` by default. Configure in `frontend/src/lib/api-client.ts`.

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- tests/services/tourist/authService.test.ts
```

## 📚 Documentation

See the `docs/` folder for detailed documentation:
- `ACCESS_CONTROL_MATRIX.md` - Permission matrix
- `API_CONTRACT.md` - API specifications
- `BPMN_USE_CASES.md` - Business processes
- `UI_STRUCTURE.md` - Frontend structure
- `FEATURE_WORKFLOWS.md` - Feature details
- `system-architecture.drawio` - Architecture diagram

## 🗺️ Roadmap

### Current Status: MVP Complete ✅
- [x] User authentication (Tourist, Guide, Admin)
- [x] Trip browsing and search
- [x] Trip booking (guest and registered)
- [x] Guide dashboard
- [x] Admin panel
- [x] Review system
- [x] Payment method management (UI)

### Future Enhancements
- [ ] Real payment integration (Stripe/Mada)
- [ ] Email notifications
- [ ] Custom tour request form
- [ ] Mobile app (React Native)
- [ ] Multi-language support (Arabic)
- [ ] Firebase deployment

## 📄 License

This project is for educational and development purposes.

---

**WujhaTrip** - Discover Saudi Arabia with Local Guides 🇸🇦