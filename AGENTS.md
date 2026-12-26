# AGENTS.md — SmartMart Development Instructions

Permanent repository-level guidelines for AI coding agents working on **SmartMart** (*Smart Shopping Cart & Indoor Navigation System*).

Read [README.md](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/README.md) and [SMARTMART_SPEC.md](file:///D:/Project%20assets/Frontend%20Intern%20Journey/full%20website/Frontend/SmartMart/SMARTMART_SPEC.md) before making architectural changes.

---

## 1. Repository Reality Check (Always Verify First)

- **Current state:** Phase 4 — Multi-Store Switching, Store Owner Analytics & Frontend Polish is implemented on top of Phases 1–3. React 18, Vite 6, TypeScript 5 (strict), Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `three`, `@react-three/fiber` v8, and `@react-three/drei` v9 are installed and building cleanly with `React.lazy` + Rollup `manualChunks`.
- **Implemented:** Light-theme tokens (`src/styles/index.css`), multi-store architecture (`src/services/storeService.ts` supporting **SmartMart Central** and **SmartMart Express** with distinct floorplans, catalogs, and carts), header Store Selector, responsive Customer & role-separated Store Owner shell (`src/App.tsx`, `src/components/layout/`, `src/features/owner/`), Owner analytics (`OwnerAnalyticsSection.tsx` with aisle shelf capacity, category summary & quick-restock alerts), `.env.example` + `src/config/env.ts` (`USE_MOCK_DATA` toggle), `src/services/apiClient.ts` (JWT Bearer + Express error scaffolding), MERN-compatible TypeScript contracts (`id`/`_id`, `createdAt`/`updatedAt`, `PaginatedResponse<T>`, `ApiResponse<T>`), async services (`storeService`, `productService`, `cartService`, `authService`, `routeService.calculateRoute`, `imageService`) with zero direct `src/data/` imports in UI/`src/scene/`, obstacle-aware A* + 2-opt pathfinder (`src/utils/pathfinding.ts`), lazy-loaded presentation-only light-theme 3D supermarket (`src/scene/StoreViewportShell.tsx`, `SupermarketSceneContent.tsx`, `GondolaAisle.tsx`, `ShoppingTrolley.tsx`, `SelfCheckoutZone.tsx`, `src/scene/utils/textures.ts`, `WebGLErrorBoundary.tsx`) with procedural `CanvasTexture` signage/packaging/kiosk screen, zero-GC `useFrame` loop, adaptive low-bandwidth/eco quality (`src/hooks/useAdaptiveQuality.ts`), distinct desktop (aisle quick-jump pills, full camera presets, WASD walkthrough) vs. mobile (focused tabs with live badges, thumb touch-walk D-pad, compact next-stop pill) navigation, Owner 3D layout/shelf preview, `TurnByTurnBanner`, synced `StoreMinimapSvg`, `ToastRegion`, all-items-collected celebration banner, and 13 original local SVG product illustrations (`public/assets/placeholders/*.svg` + `src/data/imageMap.ts`).
- **Not yet implemented:** Live Node.js/Express/MongoDB backend server, real JWT login/RBAC enforcement, server-side ML/CV product recognition model (current `CameraVerificationModal` uses real `getUserMedia()` webcam capture with clearly labeled demo CV + exact SKU matching), GSAP animations, owner category/aisle layout editor & file-upload backend, Git repo metadata, and automated tests.
- **Before any task:** Inspect the actual files in the repository. Never assume planned packages or features already exist, and never claim unfinished functionality is implemented.

---

## 2. Core Principles

1. **Preserve working code:** Do not overwrite or remove working functionality without a clear, justified reason.
2. **Stay simple and maintainable:** Keep architecture practical enough for a student frontend developer to understand, debug, and extend. Avoid overengineering.
3. **Minimal dependencies:** Do not introduce extra libraries beyond the agreed stack (proposed: React, Vite, TypeScript, Tailwind CSS, Three.js, React Three Fiber, Drei, GSAP, optional Zustand) without a clear requirement.
4. **Honest status reporting:** Clearly distinguish implemented features, mock implementations, and planned capabilities in code comments, PR summaries, and docs.
5. **Frontend scope first:** Unless explicitly instructed otherwise, build frontend experiences backed by clean service abstractions and mock data—do not spin up a database or backend unprompted.

---

## 3. Code Organization

- Build **modular, reusable components** that stay small and focused on a single responsibility.
- Separate concerns cleanly:
  - UI presentation components
  - Business rules / pure helper logic
  - Data access & service abstractions
  - Feature / application state
  - 3D rendering & camera behavior
- Use **TypeScript** with strict, meaningful types once initialized. Avoid `any` unless strictly unavoidable and documented.
- Follow consistent naming conventions across files, components, hooks, services, and types.
- Follow existing repository conventions as they are established.

---

## 4. Configuration-Driven Product & Multi-Store Architecture

- **Never hardcode product catalogs** (names, prices, currencies, images, categories, or aisle/shelf locations) inside UI components or 3D scene components.
- Represent products, categories, stores, and layouts as structured, typed data records.
- **Single source of truth:** Product cards, search results, filters, shopping lists, navigation targets, journey steppers, and shop-owner management views must all derive from the same underlying product records.
- **Multi-store ready:** Scope products, categories, store settings, and floor layouts by `storeId`. Keep store-specific settings separate from global app settings.
- **Stable identifiers:** Treat `product.id` and `store.id` (and `categoryId`, `aisleId`) as stable references—do not key logic off display names.
- **Currency & localization:** Read currency formatting from store/product configuration rather than hardcoding a symbol like `₹` or `$`.
- **Service abstraction:** Keep product retrieval, filtering, and updates behind async service interfaces so mock data can later be swapped for a real backend without coupling UI components to a specific provider.
- **Live consistency:** Updating a product's price, image, category, availability, or aisle/shelf location through the service must reflect across all customer views without rewriting components or the 3D scene.

---

## 5. Product Images & Asset Handling

- Support both **local placeholder assets** (e.g., SVG illustrations) and **configurable `imageUrl` references** (local or remote).
- **Graceful fallbacks:** Every product image render must handle missing, empty, or failed URLs cleanly with a placeholder fallback.
- **Licensing first:** Before introducing any external asset (e.g., from Open Food Facts, Pexels, or OpenMoji), check its license, attribution rules, and usage restrictions. Do not assume all images are free for commercial use.
- **Avoid brittle dependencies & duplicates:** Do not tie every product to an unverified external hotlink, and avoid committing unnecessary duplicate image files.
- **Performance:** Use appropriate image dimensions/aspect ratios, responsive sizing, and lazy loading where helpful.
- **Upload separation:** Keep any future image-upload or replacement workflow inside a dedicated service/module separate from visual product display components.

---

## 6. Shop-Owner Management Features

- Keep **shop-owner components and routes separate** from customer-facing shopping components while reusing shared primitives (buttons, inputs, product previews, validation helpers).
- Build **reusable product creation and editing forms** rather than duplicating form logic.
- Validate all editable fields (required fields, non-negative prices, valid aisle/shelf selection, supported image inputs) and show clear, helpful error messages.
- **Security boundary:** Treat store ownership, authentication, and authorization as **backend-enforced responsibilities** during future integration. Never rely on frontend-only checks as a real security boundary.

---

## 7. 3D Rendering, Navigation & Route Planning

- **Decouple routing from rendering:** Route calculation (stop ordering, waypoints, total distance, estimated time) must live in a route-planning service abstraction—never inside Three.js/R3F rendering components.
- **Data-driven store layout:** Never hardcode aisle geometry, shelf positions, signage labels, or product assignments permanently inside 3D components. Read them from store-layout configuration.
- **Performance:** Keep geometry, materials, textures, and lighting lightweight. Dispose resources properly, avoid unnecessary React re-renders inside `useFrame`, and keep animations purposeful and smooth.
- **Responsive controls:** Ensure camera controls and overlays work comfortably with mouse, touch, and small viewports.
- **Accessible alternatives:** Always pair 3D/camera experiences with non-3D/non-camera alternatives (e.g., 2D map/minimap view, clear aisle/shelf text directions, and manual Confirm Collection / Skip / Next controls).

---

## 8. State Management, Services & MERN Backend-Readiness Rules

These rules are **permanent** across every phase and future task:

- **Frontend-Only Mode First:** Build 100% frontend functionality using realistic mock data for now, with zero backend server setup required to run the app.
- **Strict Service-Layer Abstraction:** UI components (`src/App.tsx`, `src/components/`, `src/features/`, `src/scene/`) must **never** import files from `src/data/` directly and must **never** call `fetch` or `axios` directly inside components. All data access must go through async service interfaces inside `src/services/` (e.g., `productService.getProducts()`, `cartService.getDefaultShoppingList()`, `cartService.checkout()`).
- **`USE_MOCK_DATA` Toggle:** Every service must branch on `ENV.USE_MOCK_DATA` from `src/config/env.ts` so mock repositories can later be swapped for Node.js/Express REST API endpoints without modifying UI code.
- **MERN-Compatible Data Contracts:** Design all TypeScript entity interfaces in `src/types/` to match standard MongoDB/Express schemas:
  - String `id` (plus optional `_id?: string` for MongoDB parity)
  - ISO 8601 timestamp strings (`createdAt`, `updatedAt`)
  - Pagination wrapper `PaginatedResponse<T>` (`{ data: T[]; total: number; page: number; limit: number }`)
  - Standardized API response/error envelopes (`ApiResponse<T>`, `ApiErrorPayload`, `ApiClientError`)
- **Environment & Auth Scaffolding:** Keep `.env.example` updated (including `VITE_API_BASE_URL=http://localhost:5000/api` and `VITE_USE_MOCK_DATA=true`). Route all future HTTP calls through `src/services/apiClient.ts`, which centralizes JWT Bearer token attachment and Express error parsing.
- **State Discipline:** Start with local React state (`useState`, `useReducer`, Context) when sufficient; introduce Zustand only when cross-feature state genuinely justifies it.
- **Mock Separation & Single Source of Truth:** Keep mock datasets cleanly inside `src/data/`, avoid duplicating derived state (remaining counts, collected percentages, totals), and keep business rules inside reusable helpers/services.

---

## 9. UI/UX & Reference Image Guidelines

- **Default theme is Light Theme:** Follow `SMARTMART_SPEC.md` Section 5 and `references/light theme.png` (white/light-gray backgrounds, dark navy/charcoal text, blue primary accent, rounded cards, restrained shadows, accessible contrast).
- **Interpreting the three references:**
  - `references/light theme.png` → primary visual theme reference + mobile layout.
  - `references/desktop view.png` → desktop multi-panel layout & feature density reference (shown in dark theme; adapt styling to light theme unless dark mode is explicitly requested).
  - `references/mobile view.png` → complementary mobile collection-flow reference (shown in dark theme; adapt styling to light theme).
- **Do not copy mockup mistakes:** The reference images contain minor sample-data inconsistencies (e.g., mismatched aisle labels/counts). Always drive labels, counters, and steppers dynamically from actual state and data.
- **Mobile nav & chrome:** Treat `Achievements` in `light theme.png` and desktop header device-preview icons as non-core/optional mockup artifacts; prioritize responsive CSS breakpoints and core workflows (`Home`, `Navigate`, `Progress`, `Settings`/owner access).
- Ensure touch-friendly tap targets, clear focus rings, semantic HTML, and smooth reduced-motion-friendly transitions.

---

## 10. Verification & Testing

- After meaningful code changes (once implementation begins), run the relevant type-check, build, and tests, and verify responsive behavior where applicable.
- For documentation-only tasks, verify file accuracy, internal links, and consistency between `README.md`, `AGENTS.md`, and the actual codebase.
- Never claim a command, build, or test passed unless it was actually run and succeeded.

---

## 11. Documentation Maintenance Rules

Treat `README.md` as the current project overview and `AGENTS.md` as the permanent development guide. Whenever requirements, architecture, stack choices, folder structure, scope, or roadmap items change:

1. Review both `README.md` and `AGENTS.md`.
2. Make focused updates to keep them aligned with the actual codebase (do not rewrite needlessly).
3. Update the roadmap when phases/tasks are completed, changed, or postponed.
4. Remove outdated or contradictory statements instead of stacking conflicting notes.
5. Clearly separate **implemented** behavior from **planned** behavior.
6. Record significant architectural decisions and the reasoning behind them.
7. Before finishing any substantial task, check whether either file needs an update.
