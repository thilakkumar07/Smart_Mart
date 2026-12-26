# SmartMart — Smart Shopping Cart & Indoor Navigation System

> **Project Status:** Phase 4 + 3D Supermarket Walkthrough Upgrade is implemented and building cleanly (React 18 + Vite 6 + TypeScript 5 + Tailwind CSS v4 + Lucide + Three.js / React Three Fiber v8 / Drei v9, code-split via `React.lazy` and Rollup `manualChunks`). Supports **SmartMart Central** and **SmartMart Express** with distinct floorplans, catalogs, and carts; realistic 3D supermarket interior inspired by `references/ref1.jpeg`–`ref 4.jpeg` (open gondola shelving with stocked 3D labeled products, hanging aisle signs, tiled floor, ceiling LED light strips, wireframe shopping trolley displaying collected items, promotional display island, and live self-checkout kiosk monitor); first-person **Walk** (WASD/Arrows + drag look + aisle quick-jump pills) and **Overview** cutaway modes; Owner aisle/category analytics & quick-restock alerts; obstacle-aware A* + 2-opt route planning; synced 2D minimap; toast notifications; celebration banner; and accessible empty/loading states. Live MERN backend/JWT auth, GSAP transitions, and camera verification are **not yet implemented**.

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Current Repository Contents](#2-current-repository-contents)
3. [Functional Requirements (Planned)](#3-functional-requirements-planned)
4. [Current Development Scope](#4-current-development-scope)
5. [Technology Stack](#5-technology-stack)
6. [Product and Store Configuration (Planned)](#6-product-and-store-configuration-planned)
7. [Product Image and Asset Strategy (Planned)](#7-product-image-and-asset-strategy-planned)
8. [Proposed Frontend Architecture](#8-proposed-frontend-architecture)
9. [Proposed Folder Structure](#9-proposed-folder-structure)
10. [UI/UX Principles and Reference Analysis](#10-uiux-principles-and-reference-analysis)
11. [Development Setup (Proposed — Not Yet Initialized)](#11-development-setup-proposed--not-yet-initialized)
12. [Development Roadmap](#12-development-roadmap)
13. [Known Limitations](#13-known-limitations)
14. [Documentation Roles & Maintenance](#14-documentation-roles--maintenance)

---

## 1. Project Overview

**SmartMart** (*"Shop Smarter. Navigate Better."*) is a planned supermarket shopping and indoor navigation web application designed to help customers find and collect groceries efficiently while giving shop owners tools to manage their own store catalogs and layouts.

**The problem it aims to solve:**
- Finding specific items across large supermarkets is time-consuming and frustrating.
- Static shopping lists do not account for aisle/shelf locations or optimal walking order.
- Hardcoded store demos cannot scale to multiple supermarkets with distinct inventories, prices, images, categories, and floor plans.

SmartMart addresses this through two planned experiences built on top of a **configuration-driven, multi-store frontend architecture**:
1. **Customer Interface** — browse, search, filter, build a shopping list, follow an interactive 3D indoor route item-by-item, verify collection, and track progress.
2. **Shop-Owner Interface** — manage store-specific products, pricing, imagery, categories, availability, aisle/shelf assignments, and store settings independently of other stores.

---

## 2. Current Repository Contents

| Path | Status | Purpose |
| :--- | :--- | :--- |
| [SMARTMART_SPEC.md](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/SMARTMART_SPEC.md) | Existing | Full architectural instructions, requirements, and constraints |
| [references/](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/references) | Existing | Three complementary UI mockup PNG references (`desktop view.png`, `light theme.png`, `mobile view.png`) |
| [README.md](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/README.md) | Updated | Project overview, architecture, roadmap, and verified setup guide |
| [AGENTS.md](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/AGENTS.md) | Updated | Permanent development rules for future AI coding agents |
| [package.json](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/package.json), [vite.config.ts](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/vite.config.ts), [tsconfig.json](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/tsconfig.json), [index.html](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/index.html) | Implemented | React + Vite + TypeScript + Tailwind CSS v4 project foundation |
| `public/assets/placeholders/` | Implemented | 13 original, copyright-free SVG product illustrations + generic fallback |
| `src/types/`, `src/data/`, `src/services/`, `src/utils/` | Implemented | Typed store/product/layout/route models, central `imageMap.ts`, mock multi-store data, async service adapters, nearest-neighbor mock route planner, and `Intl.NumberFormat` currency helper |
| `src/components/`, `src/features/`, `src/scene/`, `src/styles/` | Implemented | Light-theme design tokens, responsive desktop/mobile layout shell, catalog/list/target/stepper/settings panels, `ProductImage` fallback component, 3D viewport shell, and data-driven `StoreMinimapSvg` |

There is **no** Git metadata, Three.js / React Three Fiber scene, camera verification pipeline, shop-owner CRUD UI, or backend/database yet.

---

## 3. Functional Requirements (Planned)

All features below are **planned**. None are implemented yet.

### 3.1 Customer Interface (Planned)

- **Store Selection & Catalog Browsing:** Browse products available in the selected supermarket.
- **Search & Filtering:** Search products by name and filter by category (e.g., All, Dairy, Bakery, Grains, Others — driven by store configuration, not hardcoded).
- **Product Details:** View product images (with safe fallbacks), prices, currency, and availability status.
- **Shopping List:** Add and remove items, see item count, aisle summary, and estimated trip metrics (time and distance once route data is available).
- **Interactive 3D Supermarket View:** Explore a data-driven 3D store layout with smooth camera transitions and animations, plus a 2D map/minimap view toggle.
- **Step-by-Step Navigation:** Follow an optimized route covering all selected products, navigating to one target product at a time with current target name, image, aisle, shelf, and distance.
- **Verification & Collection Tracking:** Support camera-based product verification (or mocked/simulated workflow until hardware/ML integration exists), plus manual **Confirm Collection**, **Skip**, and **Next** actions.
- **Progress Overview:** View collected items, remaining tasks, completion percentage, and step-by-step journey progress.
- **Responsive Experience:** Usable across mobile, tablet, laptop, and desktop viewports.

### 3.2 Shop-Owner Interface (Planned)

- **Product Management:**
  - View and search the store's product catalog.
  - Add new products and edit existing product details.
  - Update prices and availability.
  - Upload or replace product images.
  - Change product categories.
  - Assign or update aisle and shelf locations.
  - Deactivate products that are no longer sold.
- **Store Configuration:**
  - Configure shop name, logo, and currency.
  - Manage store-specific product categories.
  - Configure aisle and shelf definitions and layout metadata.
  - Maintain each supermarket's catalog independently of other stores.
  - Customize store-specific settings.

---

## 4. Current Development Scope

- **Scope:** Frontend development only.
- **Backend / Database:** Out of scope for the current phase. Mock data and frontend service abstractions will be used where backend APIs are not yet available.
- **This task specifically:** Repository inspection and documentation (`README.md` and `AGENTS.md`) only. No source files, scaffolding, package installs, or image downloads were performed.

---

## 5. Technology Stack

### 5.1 Existing Technologies (Installed in Phase 1)

| Technology | Role | Status |
| :--- | :--- | :--- |
| **React** (`^18.3.1`) | Component-based UI development | Installed |
| **Vite** (`^6.0.7`) | Development server and production build tool | Installed |
| **TypeScript** (`^5.7.2`) | Strict static typing for data models, props, and services | Installed |
| **Tailwind CSS** (`^4.0.0` + `@tailwindcss/vite`) | Responsive styling and light-theme design tokens | Installed |
| **Lucide React** (`^0.468.0`) | Crisp open-source UI icons | Installed |
| **Environment & Auth Scaffolding** | `.env.example`, `src/config/env.ts` (`USE_MOCK_DATA`), `src/services/apiClient.ts` (JWT Bearer + Express error handling) | Implemented (ready for future MERN backend) |
| **Three.js** (`^0.170.0`) + **`@types/three`** | Low-level WebGL 3D rendering engine | Installed (Phase 3) |
| **React Three Fiber** (`^8.17.10`) | Declarative React 18 renderer for Three.js scenes | Installed (Phase 3) |
| **Drei** (`^9.120.4`) | R3F helpers (`OrbitControls`, `Html`, `Line`, `RoundedBox`) | Installed (Phase 3) |
| **React State (`useState`, `useMemo`, `useEffect`)** | Local component and feature state | Implemented |

### 5.2 Proposed Stack (Not Yet Installed)

| Technology | Role | Status |
| :--- | :--- | :--- |
| **GSAP** | Smooth, controlled timeline animations if needed | Planned |
| **Zustand** *(optional)* | Lightweight shared state when cross-feature complexity justifies it | Planned / Optional |

No additional dependencies should be added without a clear, documented requirement.

---

## 6. Product and Store Configuration (Planned)

A core architectural requirement of SmartMart is that **product and store data must never be hardcoded** inside UI components or 3D scene components.

### 6.1 Proposed Data Models

The exact TypeScript interfaces will be defined when implementation begins. Below are the proposed shapes:

**Product record (proposed):**
- `id` — stable unique product identifier
- `storeId` — owning supermarket identifier
- `name` — display name
- `brand` — manufacturer/brand name
- `description` — concise product description
- `price` — numeric price value
- `currency` — currency code/symbol context (e.g., driven by store config such as `INR` / `₹`, not hardcoded)
- `categoryId` — reference to a store category
- `imageUrl` — configurable path/URL to product image (local asset or remote URL)
- `barcode` — optional barcode for future scanning/verification
- `sku` — store SKU identifier
- `aisleId` — reference to a store aisle
- `shelfNumber` — shelf index/label within the aisle
- `availability` — stock/availability state (e.g., in stock, low stock, out of stock, inactive)

**Store & layout configuration (proposed):**
- `StoreConfig`: `id`, `name`, `logoUrl`, `currency`, settings, active status
- `Category`: `id`, `storeId`, `name`, optional icon/order
- `AisleLayout`: `id`, `storeId`, label, 3D position/dimensions, shelf definitions, navigable coordinates/nodes
- `RoutePlan`: ordered stops, path waypoints, total distance, estimated time (returned by a route-planning service)

### 6.2 Single Source of Truth & Multi-Store Scalability

- Product cards, search results, shopping lists, navigation targets, journey steppers, and owner tables must all read from the **same underlying product records** via service abstractions.
- If a shop owner later updates a product's price, image, category, availability, or aisle/shelf assignment, every customer view consuming that product updates consistently.
- The 3D supermarket scene reads aisle geometry and product shelf assignments from store-layout data rather than permanently hardcoding coordinates in rendering logic.
- Scoping catalogs, categories, and layouts by `storeId` allows multiple supermarkets to operate independently on the same frontend codebase.

---

## 7. Product Image and Asset Strategy (Planned)

> **Note:** No images have been downloaded and no image-upload system has been built yet.

### 7.1 Planned Strategy

1. **Local SVG / placeholder assets first:** Start development with clean, lightweight local SVG illustrations or placeholders so the app works offline and reliably.
2. **Licensed real product images where helpful:** Introduce real packaged-product photos selectively where realism improves the shopping experience.
3. **Provider-agnostic `imageUrl` field:** Keep image references in structured product data so the app is not tied to any single third-party host.
4. **Owner-managed uploads (planned):** Design the future owner dashboard to support uploading or replacing product images behind a dedicated upload/storage abstraction.
5. **Graceful fallbacks:** Always show a clean fallback placeholder when an `imageUrl` is missing, broken, or fails to load.
6. **Minimize external fragility:** Avoid making every product depend on a fragile third-party hotlink.
7. **Performance:** Size images appropriately for cards/thumbnails, use lazy loading where appropriate, and keep assets responsive.

### 7.2 Candidate Free Asset Resources & Licensing Considerations

| Resource | Best Use Case | URL |
| :--- | :--- | :--- |
| **Open Food Facts** | Packaged-product metadata and product images | https://world.openfoodfacts.org/ (API docs: https://openfoodfacts.github.io/documentation/) |
| **Pexels** | General photography and promotional/category imagery | https://www.pexels.com/ |
| **OpenMoji** | Simple illustrations and icons | https://openmoji.org/ |

**Licensing caveat:** Never assume an image is free for all commercial uses. Before adding any third-party asset, check its specific license, attribution requirements, brand/trademark considerations, and API usage terms.

---

## 8. Proposed Frontend Architecture

Responsibilities are intentionally separated into clear layers so mock data and local calculations can later be replaced by real backend APIs without rewriting the UI or 3D scene.

```mermaid
flowchart TD
    Data["Store & Product Data (Mock JSON / Future API)"] --> Services["Service Layer (productService, storeService, routeService, imageService)"]
    Services --> State["Feature State (React State / Context / Optional Zustand)"]
    State --> CustomerUI["Customer UI (Catalog, List, Target, Progress)"]
    State --> OwnerUI["Shop-Owner UI (Product CRUD, Store Config)"]
    State --> RouteView["Route & Minimap View (2D Overview)"]
    State --> Scene3D["3D Supermarket Scene (R3F / Three.js / Drei)"]
    Services --> RouteLogic["Route Planning Abstraction (Decoupled from 3D)"]
    RouteLogic --> Scene3D
    RouteLogic --> RouteView
```

### Separation of Responsibilities

1. **Product data & store configuration (`src/data/`)** — typed mock seed datasets isolated strictly behind services (never imported directly by UI components).
2. **Environment & HTTP client (`src/config/env.ts`, `src/services/apiClient.ts`)** — centralized `USE_MOCK_DATA` switch, `VITE_API_BASE_URL` configuration, JWT Bearer token attachment, and standardized Express error parsing.
3. **Async service layer (`src/services/`)** — `productService`, `cartService`, `routeService`, and `imageService` expose backend-agnostic async contracts (`PaginatedResponse<T>`, `ApiResponse<T>`) so mock adapters can later be swapped for Node.js/Express + MongoDB APIs without rewriting UI code.
4. **Customer-facing UI** — catalog browsing, search/filter, shopping list, target panel, collection actions, progress indicators.
5. **Shop-owner management UI (planned)** — separate route/module with catalog table/grid, product forms, validation, and store settings (auth enforced on backend, not frontend-only).
6. **Shopping-list state & collection progress** — single source of truth for selected items, collected/skipped status, and active target index.
7. **Route planning & route-service integration** — computes or fetches ordered stops, waypoints, distances, and estimated time independently from rendering.
8. **3D rendering & camera behavior (planned)** — purely visualizes store-layout data, current target highlight, path waypoints, and camera transitions.

### Scalability & MERN Backend-Readiness Rules (Permanent)

- **Frontend-Only Mode First:** Runs 100% in the browser using realistic mock data with zero backend server setup required.
- **Strict Service-Layer Abstraction:** UI components and feature modules must **never** import `src/data/*` directly or call `fetch`/`axios` inside components. All data access goes through async services in `src/services/` gated by `ENV.USE_MOCK_DATA` (`src/config/env.ts`).
- **MERN-Compatible Data Contracts:** Every entity type in `src/types/` aligns with MongoDB/Express conventions: string `id` (with optional `_id?: string`), ISO timestamp strings (`createdAt`, `updatedAt`), pagination wrappers (`{ data, total, page, limit }`), and standardized API response/error shapes (`ApiResponse<T>`, `ApiErrorPayload`).
- **Environment & Auth Scaffolding:** `.env.example` defines `VITE_API_BASE_URL=http://localhost:5000/api` and `VITE_USE_MOCK_DATA=true`. `src/services/apiClient.ts` prepares JWT Bearer token headers and Express error interceptors for future backend integration.

---

## 9. Folder Structure (Current + Planned)

Files and folders marked `[existing]` are implemented in Phase 1; items marked `[planned]` remain future work:

```text
SmartMart/
├── references/                      # [existing] UI mockup PNG references
├── SMARTMART_SPEC.md                # [existing] Senior frontend architect spec
├── README.md                        # [existing] Project documentation (this file)
├── AGENTS.md                        # [existing] AI agent development guidelines
├── index.html                       # [existing] Vite entry HTML
├── package.json                     # [existing] Scripts & dependencies
├── tsconfig.json                    # [existing] TypeScript config (strict)
├── vite.config.ts                   # [existing] Vite + Tailwind v4 config
├── .env.example                     # [existing] Env template (VITE_API_BASE_URL, USE_MOCK_DATA)
├── public/                          # [existing] Static public assets
│   └── assets/
│       └── placeholders/            # [existing] 9 original SVG product placeholders
└── src/                             # [existing] Application source root
    ├── App.tsx                      # [existing] Phase 1 responsive app shell
    ├── main.tsx                     # [existing] React entry point
    ├── vite-env.d.ts                # [existing] Typed ImportMetaEnv declarations
    ├── config/                      # [existing] env.ts (USE_MOCK_DATA, API_BASE_URL)
    ├── types/                       # [existing] MERN-compatible entity, API & route types
    ├── data/                        # [existing] mockStore.ts & imageMap.ts (service-only)
    ├── services/                    # [existing] apiClient, productService, cartService, routeService, imageService
    ├── components/                  # [existing] Reusable shared UI primitives
    │   ├── common/                  # [existing] ProductImage, CategoryIcon
    │   └── layout/                  # [existing] AppHeader, MobileBottomNav
    ├── features/                    # [existing] Feature-scoped modules
    │   ├── customer/                # [existing] CatalogPanel, ShoppingListPanel
    │   ├── navigation/              # [existing] CurrentTargetPanel, JourneyStepperBar
    │   ├── settings/                # [existing] SettingsShellPanel
    │   ├── owner/                   # [planned] Owner dashboard & product CRUD forms
    │   └── verification/            # [planned] Camera verification & CV adapter
    ├── scene/                       # [existing] StoreViewportShell, StoreMinimapSvg
    │   ├── components/              # [planned] R3F shelves, aisles, path, signage, cart
    │   └── hooks/                   # [planned] R3F camera transitions & controls
    ├── utils/                       # [existing] Currency/distance/time formatters
    └── styles/                      # [existing] Tailwind v4 entry & light-theme tokens
```

---

## 10. UI/UX Principles and Reference Analysis

### 10.1 Theme Direction & Reference Reconciliation

- **Primary Theme — Clean Light Theme:** Per [SMARTMART_SPEC.md](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/SMARTMART_SPEC.md) (Section 5) and [references/light theme.png](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/references/light%20theme.png), the application uses a **clean, modern, premium light theme**:
  - White and light-gray backgrounds.
  - Dark navy or charcoal text for strong readability and accessible contrast.
  - Blue as the primary interaction color.
  - Consistent spacing, typography, rounded cards, and restrained shadows.
- **Note on dark-theme references:** [references/desktop view.png](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/references/desktop%20view.png) and [references/mobile view.png](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/references/mobile%20view.png) are rendered in dark navy. Treat them as **complementary layout, feature, and interaction references** rather than overriding the light-theme requirement. Optional dark-mode theming may be considered later if explicitly requested.

### 10.2 Planned Interface Layouts (From the 3 References)

- **Desktop Customer View** *(layout from `desktop view.png`, styled in light theme)*:
  - Top bar with SmartMart brand/tagline and workflow steps (`Shop`, `Navigate`, `Complete`), plus profile access (and future owner-dashboard entry point).
  - Left panel: product search, category filter chips, 2-column product grid with price and quick-add button, shopping list panel with remove buttons, `Start Shopping Journey` CTA, estimated time and total distance.
  - Center panel: interactive 3D supermarket view with aisle signage, glowing floor route path, foreground cart perspective, overlay 2D minimap, `3D View` / `Map View` toggle, directional camera controls, and fullscreen button.
  - Right panel: `Current Target` card (product image, name, aisle, shelf, distance), camera verification preview area, `Confirm Collection`, `Skip`, and `Next` controls.
  - Bottom bar: horizontal journey stepper and overall collection progress bar (`X / Y Collected`, percentage).
- **Mobile Customer View** *(layouts from `light theme.png` and `mobile view.png`, styled in light theme)*:
  - Compact header with brand, optional cart badge, and profile access.
  - Full-width search bar with filter trigger and horizontally scrollable category pills.
  - Compact horizontal shopping-list strip showing thumbnails, aisle codes, collected/remaining state, and quick remove actions.
  - Stacked 3D viewport with minimap, view toggle, D-pad, and fullscreen controls.
  - Focused `Current Target` card with progress indicator (linear bar or circular ring), `Verify with Camera` / `Confirm Collection` / `Next` / `Skip` actions.
  - Fixed bottom navigation bar (`Home`, `Navigate`, `Progress`, and `Settings` — see note below on `Achievements`).
- **Shop-Owner Dashboard (Planned):**
  - Visually consistent light theme with clear hierarchy optimized for productivity.
  - Searchable product table/grid, clear Add/Edit actions, image previews, category/availability controls, aisle/shelf assignments, and validated forms with helpful error messages.

### 10.3 Observations / Minor Discrepancies in Mockups

- **Sample data consistency:** Some mockups show mismatched labels (e.g., `Bread` listed as `Aisle C2` while `Aisle A1–A3` appear overhead; `2 remaining` displayed beside `1 / 4 Collected`). In the real app, all labels, counts, and aisle assignments must be computed dynamically from a single source of truth.
- **Currency formatting:** Mockups display `₹` prices, reinforcing that currency belongs in store configuration rather than hardcoded JSX.
- **Bottom nav tab naming:** `light theme.png` shows an `Achievements` tab while `mobile view.png` shows `Settings`. `Achievements` is not part of the core specification and should be treated as optional/deferred; `Settings` better fits planned store/app configuration.
- **Desktop header device icons:** The mockup's monitor/tablet/phone switcher icons represent visual showcase chrome; the real app should respond automatically via CSS breakpoints.

### 10.4 Core UX, Accessibility & Performance Principles

- Accessible color contrast, keyboard navigation, and clear focus states.
- Accessible alternatives to 3D and camera-based interactions (e.g., 2D map view, text aisle/shelf instructions, manual confirm/skip buttons).
- **Offline & Low-Data Optimization:** `src/hooks/useAdaptiveQuality.ts` detects `navigator.onLine`, `navigator.connection.saveData` / `effectiveType`, and touch devices to auto-start on the instant 2D route map on slow connections and enable **Smooth Eco 3D** (no dynamic shadow maps, `dpr [1, 1]`, low-power GL context, fewer animated chevrons/fillers). Users can override `Auto` / `Smooth Eco` / `High Quality` in **Settings**.
- **Distinct Mobile vs. Desktop Navigation:** Desktop shows the full multi-panel command layout, aisle quick-jump pills, camera preset bar, corner minimap, and `WASD` / Arrow walking; mobile splits into focused tab screens (`Home`, `Navigate`, `Progress`, `Settings` with live badges), a compact next-stop HUD badge, and an on-screen **thumb walk D-pad**.
- Touch-friendly control sizes for mobile and tablet shoppers.
- Reusable components and restrained, purposeful animations (respecting reduced-motion preferences).
- Lightweight assets and disciplined 3D scene complexity for smooth performance on typical student/consumer devices.

---

## 11. Development Setup

The Phase 1 project foundation is initialized and verified:

```powershell
# Install dependencies
npm install

# Run local development server
npm run dev

# Type-check only (verified passing)
npm run typecheck

# Type-check and build production bundle (verified passing)
npm run build
```

When Phase 5 begins, `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, and `@types/three` will be added to support the interactive 3D supermarket scene.

---

## 12. Development Roadmap

| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase 0: Discovery & Documentation** | Inspect workspace, analyze spec & UI references, create `README.md` and `AGENTS.md` | **Completed** |
| **Phase 1: Project Foundation** | Initialize React + Vite + TypeScript + Tailwind CSS v4 + Lucide icons, light-theme tokens, responsive shell, modular folders, local SVG placeholders & central image map, baseline mock data/services, and 2D minimap shell | **Completed** |
| **Phase 2: Core Storefront, Cart & Store Owner Flows** | Search/category/aisle/stock filtering + pagination in `productService`, `localStorage`-persisted `cartService` with quantities/aisle grouping/checkout, `authService` demo role switch, and role-separated Store Owner CRUD dashboard (`OwnerDashboard` + `ProductFormModal`) | **Completed** |
| **Phase 3: Smart Route Optimization & Interactive 3D Map** | Obstacle-aware A* + 2-opt route engine (`src/utils/pathfinding.ts`, async `routeService.calculateRoute`), React Three Fiber/Drei light-theme 3D store scene (walls, Entrance/Checkout, labeled aisle racks, shelf pins, shopper marker, animated route path, camera presets, WebGL fallback), `TurnByTurnBanner`, synced 2D minimap, and Owner Mode 3D aisle/shelf preview | **Completed** |
| **Phase 4: Multi-Store Switching, Owner Analytics & Polish** | `storeService.ts` supporting **SmartMart Central** & **SmartMart Express**, header Store Selector dropdown, `OwnerAnalyticsSection` (aisle shelf capacity, category summary, low/out-of-stock quick-restock), lazy-loaded `StoreViewportShell` + Vite `manualChunks`, `ToastRegion`, all-items-collected celebration banner, Escape modal handling & a11y polish | **Completed** |
| **Phase 5: Verification & Collection Flow** | Live `getUserMedia()` camera viewfinder modal (`CameraVerificationModal`), `verificationService.verifyProduct()` (clearly labeled demo CV + exact SKU/code fallback), `QuickListInput` comma-separated list entry, exact branch-and-bound TSP solver (`<= 8` stops) with savings vs. entry order badge, and skipped-item exclusion + Trip Complete banner | **Completed (demo CV — backend ML pending)** |
| **Phase 6: Shop-Owner Store Config & Uploads** | Add category/aisle layout editor, store branding settings, and real image-upload storage abstraction | Planned |
| **Phase 7: Backend Integration & Hardening** | Connect Express/MongoDB REST APIs (including `POST /stores/:storeId/route`), backend-enforced JWT/RBAC auth, accessibility & performance testing | Planned |

---

## 13. Known Limitations

Current limitations as of **Phase 1 — Project Foundation**:

- **Local A* route optimizer:** When `ENV.USE_MOCK_DATA=true`, `routeService.calculateRoute()` runs a 1 m-grid A* + 2-opt heuristic in `src/utils/pathfinding.ts` rather than calling a backend pathfinding API.
- **No backend or server persistence:** When `ENV.USE_MOCK_DATA=true`, product mutations, cart state, and demo auth sessions persist in browser `localStorage` only.
- **No real authentication or authorization:** `authService.switchDemoRole()` is a frontend preview toggle only; real JWT signing and store-owner RBAC middleware must be enforced by the MERN backend.
- **No real image upload/storage pipeline:** Only original local SVG product illustrations and fallback mapping are implemented (`public/assets/placeholders/`).
- **Simple mock route planner:** `routeService.ts` uses a nearest-neighbor Manhattan-distance heuristic for Phase 1 rather than a real backend routing/pathfinding engine.
- **No camera-based verification / computer vision:** Real camera capture and product recognition are planned for Phase 6; manual confirmation is active.
- **No automated tests or CI:** Only `npm run typecheck` and `npm run build` exist and are verified so far.

---

## 14. Documentation Roles & Maintenance

- **`README.md`** (this file) is the current project overview for developers and stakeholders.
- **`AGENTS.md`** is the permanent repository-level guide for AI coding agents working in this codebase.
- Both files should be updated together whenever requirements, architecture, stack choices, folder layout, or roadmap statuses change—always clearly distinguishing what is **implemented** from what is **planned**.
