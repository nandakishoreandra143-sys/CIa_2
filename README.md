# CampusMap Notes

An accessible, mobile-first campus place guide built to help new students, visitors, and community members quickly locate campus offices, labs, accessible entrances, restrooms, study spaces, and facilities—complete with practical navigation notes, crowd-sourced corrections, outdated-information flagging, and a `/review` moderation queue.

## Architecture

```text
campusmap-notes/
├── client/                 # React (Vite) + React Router + Tailwind CSS frontend
│   ├── src/
│   │   ├── api/            # Axios client & domain API modules
│   │   ├── components/     # Accessible UI components, ErrorBoundary, Toasts
│   │   ├── constants/      # Shared categories, accessibility features, flag reasons
│   │   └── pages/          # Directory, Location Detail, Add Location, Moderation (/review)
│   └── .env.example
├── server/                 # Node.js + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/         # Env validation & MongoDB connection manager
│   │   ├── constants/      # Canonical enums for validation & schemas
│   │   ├── controllers/    # Route handlers for locations, feedback, moderation
│   │   ├── middleware/     # Zod validator, NoSQL sanitizer, centralized error handler
│   │   ├── models/         # Mongoose schemas (Location, Correction, Flag) with indexes
│   │   ├── routes/         # Express routers
│   │   ├── seed/           # Realistic campus dataset & CLI seed script
│   │   ├── utils/          # AppError & asyncHandler
│   │   └── validators/     # Strict Zod request schemas
│   └── .env.example
├── package.json            # Root monorepo convenience scripts
└── README.md
```

## Prerequisites

- **Node.js** 18+ (LTS v20/v22 recommended)
- **MongoDB** (Local MongoDB Community Server, MongoDB Atlas URI, or optional `USE_IN_MEMORY_DB=true` for zero-install local evaluation)

## Quick Start

### 1. Configure Environment Variables

Create `server/.env` from `server/.env.example`:

```bash
cp server/.env.example server/.env
```

Default `server/.env` options:
- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/campusmap_notes`
- `CLIENT_ORIGIN=http://localhost:5173`
- `USE_IN_MEMORY_DB=false` *(set to `true` to run against an ephemeral in-memory MongoDB instance with auto-seeded campus data when no local/Atlas MongoDB is running)*

Create `client/.env` from `client/.env.example` (optional—Vite dev server automatically proxies `/api` to `http://localhost:5000`):

```bash
cp client/.env.example client/.env
```

### 2. Install Dependencies

From the project root:

```bash
npm run install:all
```

Or install individually:

```bash
cd server && npm install
cd ../client && npm install
```

### 3. Seed the Database (when using Local or Atlas MongoDB)

```bash
npm run seed
```

This clears existing `locations`, `flags`, and `corrections` collections and populates 14 realistic campus locations (including 2 pre-flagged locations with open flags and 2 pending user corrections for immediate testing of `/review`).

### 4. Run Development Servers

From the project root (runs Express API on `http://localhost:5000` and Vite React app on `http://localhost:5173`):

```bash
npm run dev
```

Or run separately:

```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

## REST API Reference

All error responses follow a consistent JSON envelope:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  }
}
```

### Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service and database health check |
| `GET` | `/api/locations` | Search (`q`), filter (`category`, `accessibility`, `status`), and paginate (`page`, `limit`) |
| `GET` | `/api/locations/:id` | Full location details, active/open flags, and recent correction notes |
| `POST` | `/api/locations` | Create a new campus location (Zod-validated) |
| `PATCH` | `/api/locations/:id` | Update location details |
| `POST` | `/api/locations/:id/corrections` | Submit a user correction request |
| `POST` | `/api/locations/:id/flags` | Flag location as outdated (increments `flagCount` & sets `flagged_outdated`) |
| `GET` | `/api/moderation/queue` | Fetch open flags, pending corrections, and queue counts |
| `PATCH` | `/api/moderation/flags/:id` | Resolve an open flag (and optionally re-verify parent location) |
| `PATCH` | `/api/moderation/corrections/:id` | Approve (automatically updates parent location) or reject a correction |

## Accessibility (WCAG 2.1 AA)

- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`) and a visible-on-focus **Skip to main content** link.
- High-contrast color palette, clear focus-visible outlines (`2px+`), and 44px minimum touch targets on interactive controls.
- Full keyboard navigation for filter chips (`aria-pressed`), modals (`Escape` to close, focus management), and forms (`aria-describedby`, `aria-invalid`).
- Screen-reader-friendly status updates using `aria-live="polite"` regions for search result counts and toast feedback.
