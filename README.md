<p align="center">
  <h1 align="center">🧭 Wujha — Discover Saudi Arabia with Local Guides</h1>
  <p align="center">A platform connecting tourists with certified local guides for authentic travel experiences across Saudi Arabia.</p>
</p>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white"/>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white"/>
  <img alt="Express" src="https://img.shields.io/badge/Express.js-404D59?style=flat"/>
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-336791?style=flat&logo=postgresql&logoColor=white"/>
  <img alt="License" src="https://img.shields.io/badge/license-Educational-blue"/>
</p>

---

## What is Wujha?

Saudi Arabia is undergoing a historic transformation under Vision 2030, opening its doors to international tourism for the first time. Yet discovering the country's deep culture, hidden landscapes, and local heritage remains difficult for visitors who lack reliable guidance.

**Wujha** (وجهة — Arabic for "Destination") bridges that gap. It is a two-sided marketplace where:

- **Tourists** — local and international — browse, discover, and book curated trips and experiences across Saudi Arabia
- **Local Guides** — certified residents with local knowledge — create and manage their own tours, set availability, and build a sustainable income

The platform is built to serve three types of users with distinct needs and dedicated dashboards.

---

## Who is it for?

### 🧳 Tourists
> Visitors who want to explore Saudi Arabia — from Al-Ula's ancient rock formations and Riyadh's skyline to Asir's mountain villages and the Red Sea coast.

- Search and filter trips by destination, category, price, and date
- Book instantly without creating an account (guest checkout)
- Manage saved trips, booking history, and reviews from a personal dashboard
- Submit custom tour requests to specific guides

### 🗺️ Guides
> Saudi residents who want to share their region authentically and build a tourism business.

- Create and publish trips with detailed descriptions, pricing, and available dates
- Manage incoming booking requests (accept, reject, complete)
- Set weekly availability and capacity per trip
- Track earnings and request withdrawals to a bank account
- Build a public profile with ratings, language skills, and regional specialties

### 🛡️ Platform Administrators
> The Wujha team managing quality, safety, and trust on the platform.

- Review and approve new guide applications
- Moderate reviews and resolve disputes
- Oversee all bookings and platform activity
- Process guide withdrawal requests
- Access platform-wide analytics

---

## Core Features

| Feature | Description |
|---|---|
| **Trip Discovery** | Search, filter, and explore trips by destination, category, price, and rating |
| **Guest Checkout** | Book a trip without registering — just name, email, and phone |
| **Guide Profiles** | Public pages showcasing a guide's bio, experience, languages, and reviews |
| **Booking Management** | Full lifecycle — pending → confirmed → completed, for both guests and registered users |
| **Custom Tour Requests** | Tourists can request a personalized private tour from any guide |
| **Wishlist** | Save trips to review or book later |
| **Review System** | Verified post-trip reviews with star ratings |
| **Earnings & Withdrawals** | Guides track revenue and request payouts |
| **Role-based Access** | Fine-grained permissions per role across every part of the platform |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript, TailwindCSS |
| State | Zustand (client state), React Query (server state) |
| Backend | Node.js, Express.js, TypeScript |
| Auth | JWT, bcrypt |
| Database | PostgreSQL (production), in-memory mock (development) |
| Testing | Jest |

---

## Getting Started

### Prerequisites
- Node.js 18 or later
- npm
- PostgreSQL (optional — the app runs with mock data by default)

### Install

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### Configure Environment

```bash
# Copy the example file
cp .env.example .env
```

Edit `.env` with your values. The minimum required to run locally:

```env
PORT=3001
JWT_SECRET=change_this_to_a_random_string
USE_POSTGRES=false   # set to true only if PostgreSQL is configured
```

### Run

```bash
# Terminal 1 — Backend API (http://localhost:3001)
npm run start:api

# Terminal 2 — Frontend (http://localhost:3000)
cd frontend && npm run dev
```

The app is ready at **http://localhost:3000**.

---

## Demo Accounts

The development mock data includes the following accounts for testing:

| Role | Email | Password |
|---|---|---|
| Tourist | tourist@test.com | Test1234! |
| Guide (verified) | guide@test.com | Test1234! |
| Guide (pending) | pending.guide@test.com | Test1234! |
| Admin | admin@test.com | Admin1234! |

---

## Testing

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage
```

---

## Roadmap

### ✅ MVP Complete
- Role-based authentication (Tourist, Guide, Admin)
- Trip discovery with search and filters
- Guest and registered booking flows
- Guide dashboard (trips, bookings, earnings)
- Admin panel (approvals, users, withdrawals)
- Review and rating system
- Wishlist and payment method management (UI)

### 🔜 Planned
- Real payment integration (Stripe / Mada)
- Email and SMS notifications
- Arabic language support (RTL)
- Mobile app (React Native)
- Firebase / cloud deployment

---

## Contributing

This project is in active development. If you'd like to contribute, please open an issue first to discuss what you'd like to change.

---

## License

This project is for educational and development purposes.

---

<p align="center"><strong>Wujha</strong> — وجهة · Discover Saudi Arabia 🇸🇦</p>