<div align="center">

# ⚖️ LegalEase — Frontend

**Next.js client for the LegalEase legal-consultation platform**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind](https://img.shields.io/badge/Tailwind_CSS-postcss-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-components-000000)](https://ui.shadcn.com/)

</div>

---

## 📖 Overview

The LegalEase frontend is a **Next.js (App Router) + TypeScript** client that consumes the [LegalEase backend API](#-related-backend). It provides separate experiences for **clients** and **lawyers** — profile management, appointment booking, and route-level auth protection — built on top of reusable UI primitives.

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph App["app/ (App Router)"]
        Pages[Route segments<br/>pages · layouts]
    end

    subgraph Components["components/"]
        CP["client-profile/"]
        LP["lawyer-profile/"]
        UI["ui/<br/>link-button · navbar · protected-route"]
    end

    subgraph Lib["lib/"]
        API[API client<br/>fetch wrapper]
        Utils[helpers / types]
    end

    Pages --> CP
    Pages --> LP
    Pages --> UI
    CP --> API
    LP --> API
    UI -->|"protected-route.tsx"| Pages
    API -->|"Authorization: Bearer <jwt>"| Backend[(LegalEase Backend<br/>/api/v1)]
```

### Route protection flow

```mermaid
sequenceDiagram
    participant U as User
    participant PR as protected-route.tsx
    participant S as Auth state / storage
    participant BE as Backend API

    U->>PR: Navigate to protected page
    PR->>S: Read stored JWT
    alt Token missing/expired
        PR-->>U: Redirect to /login
    else Token present
        PR->>BE: GET /api/v1/auth/me
        BE-->>PR: user { role }
        alt Role not authorized for route
            PR-->>U: Redirect to unauthorized page
        else Role authorized
            PR-->>U: Render page (client-profile or lawyer-profile)
        end
    end
```

---

## 📁 Folder Structure

```
frontend/
├── .next/                     # Build output (generated, gitignored)
├── app/                       # App Router — routes, layouts, pages
├── components/
│   ├── client-profile/        # Client-facing profile & appointment views
│   ├── lawyer-profile/        # Lawyer-facing profile, availability, uploads
│   └── ui/                    # Shared, presentational UI primitives
│       ├── link-button.tsx    # Anchor-styled-as-button component
│       ├── navbar.tsx         # Top navigation, role-aware links
│       └── protected-route.tsx# Auth/role guard wrapper for routes
├── lib/                       # API client, fetch helpers, shared types/utils
├── node_modules/
├── public/                    # Static assets
├── .env                       # Local environment variables (gitignored)
├── .gitignore
├── components.json            # shadcn/ui config
├── next-env.d.ts
├── next.config.mjs
├── package.json
├── package-lock.json
├── postcss.config.mjs         # Tailwind CSS pipeline
├── tsconfig.json
├── tsconfig.tsbuildinfo
└── README.md
```

---

## 🧩 Key Components

| Component | Responsibility |
|---|---|
| `components/ui/navbar.tsx` | Global navigation bar; renders different links depending on whether the signed-in user is a client, lawyer, or guest. |
| `components/ui/protected-route.tsx` | Wraps pages/segments that require authentication and/or a specific role; redirects unauthenticated or unauthorized users. |
| `components/ui/link-button.tsx` | Reusable `<Link>`-based button for consistent CTA styling across the app. |
| `components/client-profile/` | Client dashboard: profile details, booked appointments, notifications. |
| `components/lawyer-profile/` | Lawyer dashboard: profile editing, profile-image/certificate upload, appointment requests. |
| `lib/` | Centralized API client (adds `Authorization: Bearer <token>` header), shared TypeScript types mirroring backend models, and utility functions. |

---

## ⚙️ Environment Variables

```env
# Must include the /api/v1 prefix used by the backend
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

For production, point this at your deployed backend, e.g.:

```env
NEXT_PUBLIC_API_URL=https://legalease-backend.up.railway.app/api/v1
```

> ⚠️ The backend's `CLIENT_URL` (CORS allow-list) must exactly match this frontend's deployed origin, or all requests will be blocked by the browser before reaching your app code. See the backend README's [Deployment Notes](#).

---

## ▶️ Running Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

Make sure the backend is running (default `http://localhost:5000`) and `NEXT_PUBLIC_API_URL` in `.env` points to it, including the `/api/v1` suffix.

---

## 🚀 Deployment Notes (Vercel or similar)

1. Set `NEXT_PUBLIC_API_URL` in your host's environment variable settings — it must include the `/api/v1` path segment.
2. After deploying, copy the final frontend origin (no trailing slash) into the backend's `CLIENT_URL` variable and redeploy the backend, or every API call will fail CORS.
3. If you use Vercel preview deployments, each preview gets its own URL — either restrict testing to the production domain or update the backend to allow a list of origins.

---

## 🔗 Related: Backend

This frontend expects the [LegalEase backend](../backend) to be running and reachable at `NEXT_PUBLIC_API_URL`, exposing `/api/v1/auth`, `/api/v1/lawyers`, `/api/v1/appointments`, `/api/v1/notifications`, and `/api/v1/admin`.

---

## 📄 License

MIT