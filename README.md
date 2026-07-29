# CommerceFlow

**A multi-tenant, multi-branch retail ERP** — customer storefront, admin dashboard, POS, and an AI shopping/business assistant, all sharing one layered data architecture. Built to read as a Retail ERP / Commerce Management Platform, not a template storefront.

> Project name **CommerceFlow** is a placeholder — it only appears in `package.json`, the root layout title, and this README, so it's easy to rename.

---

## Screenshots

| Storefront home | Shop catalog | Product detail |
|---|---|---|
| ![Storefront home](docs/screenshots/storefront-home.jpg) | ![Shop catalog](docs/screenshots/shop-catalog.jpg) | ![Product detail](docs/screenshots/product-detail.jpg) |

| Admin dashboard | Analytics | Products |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard-overview.jpg) | ![Analytics](docs/screenshots/dashboard-analytics.jpg) | ![Products](docs/screenshots/dashboard-products.jpg) |

| Point of Sale |
|---|
| ![POS](docs/screenshots/dashboard-pos.jpg) |

---

## What this is

CommerceFlow simulates a company running several physical branches that all sell through one storefront:

- **Storefront** — home, catalog with search/category/branch filters, product detail, cart, wishlist, guest or logged-in checkout, and an account area with profile + order history.
- **Admin dashboard** — role-aware views for branches, analytics, products, categories, orders, customers, inventory (stock, transfers, suppliers, purchases), staff, reports, and an activity log.
- **POS** — a cashier-facing terminal: product grid, running cart, checkout against a real branch, stock decrement, and a returns/restock flow.
- **AI assistant** — a chat widget on both the storefront and dashboard that recommends products / surfaces business insights from real data, optionally rewritten by an LLM (Claude or any OpenAI-compatible API) with a local rule-based fallback when no key is configured.

Every feature is scoped by **branch** and **role**, enforced centrally rather than per-page.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) + TypeScript | One app hosts storefront, dashboard, and API routes; server/client components let the data layer be swapped later without touching UI. |
| Styling | Tailwind CSS + shadcn/ui (Base UI primitives) | Fast, consistent admin UI + storefront; dark/light mode built in. |
| State/session | React Context + `localStorage` (demo auth) | No real backend yet; mirrors how a JWT/session claim would work later. |
| Data | Static JSON under `/src/data`, accessed only through Repository → Service layers | Enables swapping JSON for a real backend without touching UI. |
| Charts | Recharts | Revenue/orders/inventory charts on the analytics dashboard. |
| Forms/validation | React Hook Form + Zod | Type-safe forms for product/order/user CRUD. |
| Tables | TanStack Table | Sortable/filterable product, order, and inventory tables. |
| AI | `@anthropic-ai/sdk` + OpenAI-compatible fallback | Optional reply-rewriting layer for the assistant widget; the app is fully usable with zero keys configured. |
| Tests | Vitest | Unit tests for the service layer's branch-scoping logic. |

No real database — all "writes" happen against an in-memory store seeded from JSON, persisted to `localStorage` for the demo session.

---

## Architecture

```
UI (pages/components)
        │
Service Layer      (business rules, branch scoping, permissions)
        │
Repository Layer   (data access interface)
        │
JSON files (today)   →   REST API / real DB (later)
```

- Components never import JSON directly — they call a Service (e.g. `ProductService.getProducts(branchId?)`).
- Each Service delegates to a Repository (e.g. `ProductRepository`) that knows how to fetch/mutate data.
- Repositories are the *only* place that touches `/src/data/*.json`.
- Swapping the backend later means rewriting Repository implementations only — Services and UI stay untouched.

```ts
// services/product.service.ts
export const ProductService = {
  getProducts: (branchId?: number) => ProductRepository.findAll(branchId),
  updateStock: (id: number, delta: number) => ProductRepository.adjustStock(id, delta),
};
```

---

## Roles & permissions

```
Super Admin
 └─ Branch Admin        (scoped to one branch)
     └─ Manager         (scoped to one branch)
         ├─ Cashier
         ├─ Inventory Manager
         ├─ Delivery Staff
         └─ Customer
```

All scoping runs through one guard in `src/lib/permissions.ts`:

```ts
can(user, action: Permission, resource?: { branchId?: number }): boolean
```

`super_admin` bypasses branch scoping; every other role carries a fixed `branchId` that's applied server-side in the Service layer, never trusted from the client. The dashboard sidebar is driven entirely by a `roleNav` config keyed by role, so adding a role or a page is a one-line config change, not a per-page edit.

---

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Storefront: `/` (guest checkout works with no login)
- Staff login: `/login`

### Demo accounts

All demo accounts use the password `demo123`.

| Role | Email | Branch |
|---|---|---|
| Super Admin | `super@demo.com` | all |
| Branch Admin | `dhk@demo.com` | Dhaka |
| Manager | `manager.dhk@demo.com` | Dhaka |
| Cashier | `cashier.dhk@demo.com` | Dhaka |
| Inventory Manager | `inventorymanager.dhk@demo.com` | Dhaka |
| Delivery Staff | `deliverystaff.dhk@demo.com` | Dhaka |
| Branch Admin | `ctg@demo.com` | Chittagong |

(Each branch — Dhaka, Chittagong, Khulna, Sylhet — has its own full set of staff accounts; see `src/data/users.json`.)

### Scripts

```bash
npm run dev      # start the dev server
npm run build    # production build
npm run start    # run the production build
npm run lint     # eslint
npm run test     # vitest unit tests (service-layer branch scoping)
```

---

## AI assistant (optional)

The assistant widget (`src/components/assistant/assistant-widget.tsx`) works out of the box using a local rule-based engine (`src/lib/assistant-engine.ts` + `assistant-nlu.ts`) — no API key required. If you want its replies rewritten by an LLM, set one of these in `.env.local`:

```bash
# Anthropic
ANTHROPIC_API_KEY=sk-ant-...
ASSISTANT_MODEL=claude-opus-5          # optional, defaults to claude-opus-5

# or any OpenAI-compatible endpoint (OpenAI, Groq, Together, local models, ...)
OPENAI_API_KEY=sk-...
OPENAI_BASE_URL=https://api.openai.com/v1   # optional
OPENAI_MODEL=gpt-4o-mini                    # optional
```

The server (`src/app/api/assistant/route.ts`) only ever passes the LLM data the app has already computed (recommended products, real sales/inventory numbers) — it's told never to invent products, prices, or figures. Any missing key, network failure, or provider error silently falls back to the local engine.

---

## Data model

Seed data lives under `src/data/*.json`. Every branch-owned record carries a `branchId`; Super Admin queries omit the filter, everyone else is always scoped server-side.

- `branches`, `users`, `staff`
- `products`, `categories`
- `orders`, `customers`
- `inventory_transfers`, `suppliers`, `purchases`
- `activity_logs`

---

## Testing

```bash
npm run test
```

Vitest covers the service layer's branch-scoping logic — the architectural centerpiece of the app — plus regression coverage for the order/return flow (a restock-on-return bug caused by two repository methods sharing a live object reference, since fixed).

---

## Project status

See [`plan.md`](plan.md) for the original phased build plan and [`tasks-done.txt`](tasks-done.txt) for a running log of completed work. Known gaps: no dedicated mobile/responsive pass on data-heavy dashboard tables, no guest→account cart merge on login, and no CSV export beyond orders.

## Deploy

Deploy on [Vercel](https://vercel.com/new) like any Next.js app — no database or external services required for the base app to run.
