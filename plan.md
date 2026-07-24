# CommerceFlow — Multi-Tenant Multi-Branch Commerce Management System

A Retail ERP / Commerce Management Platform: customer-facing storefront + admin dashboard + POS,
built with a multi-branch, role-based architecture. Designed to be portfolio/CV-grade rather than
a generic e-commerce clone.

> Project name: **CommerceFlow** (placeholder — easy to rename later; only appears in `package.json`,
> the root layout title, and the README).

---

## 1. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 (App Router) + TypeScript | Single app can host storefront, dashboard, and API routes; server/client components; easy to later swap data layer for a real backend without touching UI. |
| Styling | Tailwind CSS + shadcn/ui | Fast to build a clean, consistent admin UI + storefront; dark/light mode built in. |
| State/session | React Context + `localStorage` (demo auth) | No real backend yet; mirrors how a JWT/session claim would work later. |
| Data | Static JSON files under `/data`, accessed only through a Repository → Service layer | Enables the "swap JSON for Laravel/Node later" requirement without UI changes. |
| Charts | Recharts | Common, lightweight, good for analytics dashboards. |
| Forms/validation | React Hook Form + Zod | Type-safe forms for product/order/user CRUD. |
| Icons | lucide-react | Consistent icon set for sidebar/nav. |
| Tables | TanStack Table | Sortable/filterable product, order, inventory tables. |

No real database in phase 1. All "writes" happen against an in-memory store seeded from JSON and
persisted to `localStorage` for the demo session, so the app feels functional without a backend.

---

## 2. Architecture (Future-Proof Layering)

```
UI (pages/components)
        ↓
Service Layer (business rules, branch scoping, permissions)
        ↓
Repository Layer (data access interface)
        ↓
JSON files (today)  →  REST API / Laravel / PostgreSQL (later)
```

Rules:
- Components **never** import JSON directly. They call a Service (e.g. `ProductService.getProducts(branchId?)`).
- Each Service delegates to a Repository (e.g. `ProductRepository`) that knows how to fetch/mutate data.
- Repositories are the *only* place that touches `/data/*.json` (or, later, `fetch()` calls to a real API).
- Swapping the backend later = rewriting Repository implementations only. Services and UI stay untouched.

```ts
// services/product.service.ts
export const ProductService = {
  getProducts: (branchId?: number) => ProductRepository.findAll(branchId),
  getProduct: (id: number) => ProductRepository.findById(id),
  createProduct: (data: NewProduct) => ProductRepository.create(data),
  updateStock: (id: number, delta: number) => ProductRepository.adjustStock(id, delta),
};

// repositories/product.repository.ts (JSON implementation)
export const ProductRepository: IProductRepository = {
  findAll: (branchId) => branchId ? products.filter(p => p.branchId === branchId) : products,
  // ...
};
```

Every Repository implements an interface (`IProductRepository`, `IOrderRepository`, ...) defined in
`/lib/contracts`. That interface is what makes the later swap to a REST-backed repository a drop-in
replacement.

---

## 3. Roles & Permission Model

```
Super Admin
 └─ Branch Admin        (scoped to one branchId)
     └─ Manager         (scoped to one branchId)
         ├─ Cashier
         ├─ Inventory Manager
         ├─ Delivery Staff
         └─ Customer
```

Permission scoping is centralized in one place: `lib/permissions.ts`, exposing a single guard used
everywhere (route middleware, layout, and UI conditionals):

```ts
can(user, action: Permission, resource?: { branchId?: number }): boolean
```

- `super_admin` → `branchId` is `null`, bypasses all branch scoping.
- Every other role → carries a fixed `branchId`; all Service calls scoped with `currentUser.branchId`.
- Role → allowed dashboard routes/menu items defined in a single `roleNav` config (see §6), so adding
  a role or menu item never requires touching multiple files.

---

## 4. Data Model (JSON seed files, `/data`)

- `branches.json` — id, name, code, status, address, createdAt
- `users.json` — id, name, email, passwordHash (demo: plain for now), role, branchId | null, avatar
- `products.json` — id, branchId, name, sku, categoryId, price, cost, stock, imageUrl, status
- `categories.json` — id, branchId, name, parentId
- `orders.json` — id, branchId, customerId, items[], status, total, paymentMethod, createdAt
- `customers.json` — id, branchId, name, email, phone, addresses[]
- `inventory_transfers.json` — id, fromBranchId, toBranchId, productId, qty, status, requestedBy
- `suppliers.json` — id, branchId, name, contact
- `purchases.json` — id, branchId, supplierId, items[], status, total
- `activity_logs.json` — id, branchId, userId, action, targetType, targetId, timestamp

Every record that belongs to a branch carries `branchId`. Super Admin queries omit the filter;
everyone else is always scoped server-side (in the Service layer), never trusted from the client.

---

## 5. Auth Flow (Demo)

```
Login form → find user in users.json by email/password
           → build session { id, name, role, branchId }
           → persist to localStorage
           → AuthContext provides currentUser app-wide
           → redirect: super_admin → /dashboard
                       branch_admin/manager/cashier/inventory_manager → /dashboard
                       customer → /shop
```

`middleware.ts` (or a client-side `RequireAuth` wrapper) checks `currentUser.role` against the
route's allowed roles before rendering any `/dashboard/*` page, and redirects unauthenticated users
to `/login`.

Seeded demo accounts (documented in README):
- `super@demo.com` — Super Admin
- `dhaka@demo.com` — Branch Admin, Dhaka
- `ctg@demo.com` — Branch Admin, Chittagong
- plus one Manager, one Cashier, one Inventory Manager, one Customer per branch.

---

## 6. Routes & Navigation

```
/                         → storefront home (branch-aware if visiting a branch subdomain/param, else "all branches")
/shop                     → product catalog
/product/[id]             → product detail
/cart, /wishlist, /checkout
/account/*                → customer profile, order history

/login

/dashboard                → role-aware landing (redirects to role's default view)
/dashboard/branches       → Super Admin only
/dashboard/analytics      → Super Admin (global) / Branch Admin (own branch)
/dashboard/products
/dashboard/categories
/dashboard/orders
/dashboard/customers
/dashboard/inventory
/dashboard/inventory/transfers
/dashboard/inventory/suppliers
/dashboard/staff          → Branch Admin/Manager
/dashboard/pos            → Cashier
/dashboard/reports
/dashboard/settings
/dashboard/activity-log
```

Sidebar contents are driven entirely by a `roleNav` config keyed by role — no per-page hand-rolled
menus, so adding a role/page later is a one-line config change.

---

## 7. Branch Switcher

Top nav component, visible only to Super Admin:

```
🌐 [ All Branches ▼ ]
     All Branches
     Dhaka
     Chittagong
     Khulna
     Sylhet
```

Selection is stored in `BranchContext` (separate from `AuthContext`, since only Super Admin can
change it). Every dashboard page reads `selectedBranchId` from context and passes it straight into
the relevant `*Service.getX(selectedBranchId)` call — `null`/`"all"` means unscoped. Branch Admin
and below never see the switcher; their `branchId` is fixed from their session.

---

## 8. Analytics

Computed client-side (phase 1) from the same Service layer — `AnalyticsService.getSummary(branchId?)`:
- Total Revenue, Revenue by Branch (bar chart)
- Orders by Branch / by status
- Best Selling Branch, Best Selling Products
- Inventory Value (sum of `stock * cost` per branch)
- Total Customers, Total Employees
- Simple trend line (orders/revenue over time, from `createdAt`)

Super Admin view aggregates across branches with a per-branch breakdown table; Branch Admin view is
the same components, just always called with their fixed `branchId`.

---

## 9. POS Module (Simulated)

`/dashboard/pos` — Cashier-focused screen:
- Product search/scan (barcode input simulated via text field)
- Running cart, quantity adjust, discount field
- Checkout → creates an `orders.json` entry with `paymentMethod`, decrements stock via
  `ProductService.updateStock`
- Receipt view/print (browser print dialog is enough for the demo)
- Returns flow: look up order → mark items returned → restock

---

## 10. Build Phases

**Phase 0 — Scaffolding**
- Next.js + TypeScript + Tailwind + shadcn/ui init
- Folder structure: `/app`, `/components`, `/lib/contracts`, `/repositories`, `/services`, `/data`, `/context`
- ESLint/Prettier config

**Phase 1 — Data & Service Layer**
- Author all seed JSON files (§4) with realistic multi-branch demo data
- Define repository interfaces + JSON repository implementations
- Define all Services on top of repositories
- Unit-test the Service layer's branch-scoping logic (this is the architectural centerpiece — worth
  covering with tests since it's the main thing a reviewer will probe)

**Phase 2 — Auth & Permissions**
- Login page, `AuthContext`, session persistence
- `permissions.ts` + `roleNav` config
- Route guarding for `/dashboard/*`

**Phase 3 — Super Admin & Branch Admin Dashboards**
- Dashboard shell (sidebar, topbar, branch switcher)
- Branches CRUD (Super Admin)
- Products, Categories, Orders, Customers CRUD (branch-scoped)
- Inventory (stock table, transfers, suppliers, purchases)
- Staff management

**Phase 4 — Role-Specific Views**
- Manager view (orders, inventory, staff schedule, customers — read/limited-write)
- Cashier / POS module
- Inventory Manager module (stock, purchases, suppliers, transfers)

**Phase 5 — Analytics & Reports**
- `AnalyticsService` + chart components (Recharts)
- Super Admin global vs. Branch Admin scoped views
- Exportable/printable reports page

**Phase 6 — Storefront**
- Customer-facing shop, product detail, cart, wishlist, checkout, order history, profile
- Ties into the same `ProductService`/`OrderService` used by the dashboard

**Phase 7 — Polish**
- Dark/light mode toggle
- Global search (products, orders, customers — scoped by role/branch)
- Activity log (writes an entry from Services on create/update/delete)
- Responsive layout pass (mobile sidebar, tables → cards on small screens)
- Empty states, loading skeletons, toasts

**Phase 8 — Documentation**
- README: architecture diagram, demo accounts, how the Repository swap would work with a real
  backend (short "Next Steps" section: Laravel/Node + PostgreSQL migration sketch)

---

## 11. Stretch Goals (if time permits)

- Swap the JSON repositories for real API routes (`/app/api/*`) backed by SQLite via Prisma, keeping
  the same Service layer untouched — a live demonstration of the "future-proof" claim.
- Role-based feature flags (e.g. hide POS module per branch).
- CSV export for reports.
- Seed script with a larger, randomized dataset (via `@faker-js/faker`) for a more convincing demo.

---

## 12. What This Demonstrates on a CV

- Multi-tenant / multi-branch architecture with proper data isolation
- RBAC across 6 roles with centralized permission logic
- Clean layered architecture (UI → Service → Repository → Data) built for backend swap-out
- Admin dashboard + storefront + simulated POS in one coherent system
- Analytics/reporting, activity logging, responsive design, dark mode

This reads as a Retail ERP / Commerce Management Platform rather than a template storefront.
