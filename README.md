# হাতের কাছে (Hater Kache)

### A Local Service Marketplace Platform

## About the Project

**Hater Kache** is a local service marketplace platform that connects customers with skilled and reliable technicians and service providers.

Finding a trustworthy technician for home appliance repairs, plumbing, electrical work, home cleaning, or moving assistance can be difficult and time-consuming.

Hater Kache aims to make this process easier by providing a single platform where customers can discover services, request professional assistance, track service progress, and make payments after successful service completion.

## Live Website

**Live URL:** [https://hater-kache-client.vercel.app/](#)

## Admin Credentials

Use the following demo credentials to access the Admin Dashboard.

- **Admin Email:** likhonmondol@gmail.com
- **Admin Password:** LikhonMondol

> Note: Replace these placeholders with your demo admin account credentials. Never expose production passwords in a public repository.

## User Roles

The platform has three role-based user types:

- **Customer:** Browse services, submit service requests, track bookings, and make payments.
- **Technician:** Create services, manage customer requests, and update service progress.
- **Admin:** Manage users, approve services, monitor revenue, and control overall platform operations.

## Key Features

### Customer Features
- Browse all approved and available services.
- Search services by keywords.
- Filter services by category.
- View detailed service information and technician profiles.
- Submit service requests (authentication required).
- Track booking status and service progress.
- Cancel eligible service requests.
- Make payments after service completion.
- Manage bookings through the Customer Dashboard.

### Technician Features
- Add new services and submit them for admin approval.
- Manage personal services.
- Receive customer service requests.
- Accept or reject pending service requests.
- Update booking status as work progresses.
- Mark bookings as completed.
- Manage customer requests through the Technician Dashboard.

### Admin Features
- Access a protected Admin Dashboard.
- View overall platform statistics.
- Monitor total revenue.
- Manage customers, technicians, and administrators.
- Change user roles.
- Approve newly submitted services.
- Manage platform services and overall operations.

### Security & Access Control
- Role-based access control for all three user roles.
- Protected dashboard routes.
- Authentication required for service requests.
- Customers can request services, while technicians and admins cannot.
- Only authorized administrators can access admin features.
- Only approved and available services are displayed publicly.

## Technologies Used

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Better Auth
- MongoDB
- Stripe

### Backend
- Node.js
- Express.js
- MongoDB
- JSON Web Token (JWT)

### Payment & Image Upload
- Stripe (Test Mode)
- ImgBB API

## NPM Packages Used

### Client Dependencies

| Package | Purpose |
|---|---|
| `@base-ui/react` | UI primitives |
| `@better-auth/mongo-adapter` | Better Auth MongoDB adapter |
| `@stripe/stripe-js` | Stripe client-side integration |
| `better-auth` | Authentication |
| `class-variance-authority` | Component variant management |
| `cn` | Utility/helper (verify package source) |
| `jsonwebtoken` | JWT handling |
| `lucide-react` | Icons |
| `mongodb` | MongoDB database integration |
| `next` | React framework |
| `next-themes` | Theme management |
| `react` | UI library |
| `react-dom` | React DOM rendering |
| `shadcn` | UI component tooling |
| `sonner` | Toast notifications |
| `stripe` | Stripe payment integration |
| `tw-animate-css` | CSS animations |

### Client DevDependencies

| Package | Purpose |
|---|---|
| `@tailwindcss/turbopack` | Tailwind CSS integration with Turbopack |
| `@types/jsonwebtoken` | JWT TypeScript definitions |
| `@types/node` | Node.js TypeScript definitions |
| `@types/react` | React TypeScript definitions |
| `@types/react-dom` | React DOM TypeScript definitions |
| `eslint` | Code linting |
| `eslint-config-next` | Next.js ESLint configuration |
| `tailwindcss` | CSS framework |
| `typescript` | TypeScript development |

### Server Dependencies

| Package | Purpose |
|---|---|
| `cors` | Cross-origin resource sharing |
| `dotenv` | Environment variable management |
| `express` | Backend web framework |
| `jsonwebtoken` | JWT authentication and verification |
| `mongodb` | MongoDB database integration |

## Project Purpose

The main purpose of Hater Kache is to reduce the hassle of finding reliable local service providers and make everyday service booking easier.

By connecting customers with skilled technicians through a convenient digital platform, Hater Kache helps people save time, find suitable services, and manage their service requests efficiently.

---

**Hater Kache – Reliable Services, Right at Your Fingertips.**