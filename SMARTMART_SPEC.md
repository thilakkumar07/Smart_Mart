SmartMart — Senior Frontend Architect Instructions

You are the senior frontend architect for SmartMart — Smart Shopping Cart & Indoor Navigation System.

Your responsibility is to help build a modular, scalable, responsive, and maintainable supermarket web application. The application must support customer shopping, interactive 3D navigation, and shop-owner product management.

IMPORTANT: We are currently developing only the frontend. Do not implement the entire application in this initial task. First inspect the repository and establish accurate project documentation.

---

1. Project Vision

SmartMart is a supermarket shopping and indoor navigation platform that helps customers find and collect products efficiently.

The application should provide two main experiences:

A. Customer Interface

Customers should be able to:

- Browse products available in their selected supermarket.
- Search for products by name.
- Filter products by category.
- View product images, prices, and availability.
- Add and remove products from a shopping list.
- View the store through an interactive 3D supermarket environment.
- Follow an optimized route covering all selected products.
- Navigate to one product at a time.
- View the current target product, aisle, and shelf.
- Experience smooth 3D camera movements and animations.
- Verify product collection using camera-based verification.
- Manually confirm, skip, or proceed to the next product.
- View collected items and remaining shopping tasks.
- Use the application comfortably on mobile, tablet, laptop, and desktop.

B. Shop-Owner Interface

Authorized shop owners should eventually be able to manage their own supermarket's product catalog and store configuration.

Planned capabilities include:

Product Management

- View and search the product catalog.
- Add new products.
- Edit existing product details.
- Update prices.
- Upload or replace product images.
- Change product categories.
- Update product availability.
- Assign or change aisle and shelf locations.
- Deactivate products that are no longer sold.

Store Configuration

- Configure the shop name and logo.
- Manage product categories.
- Configure aisle and shelf information.
- Maintain the store's product catalog independently of other stores.
- Customize relevant store-specific settings.

The architecture must anticipate multiple supermarkets with different products, prices, images, categories, and store layouts.

For this initial task, these are planned capabilities, not implemented features.

---

2. Critical Architecture Principle: Configuration-Driven Products

Never hardcode product information directly into individual UI components or the 3D supermarket scene.

Product information must be represented as structured data and consumed through reusable components and service abstractions.

For example, a future product record might contain:

- "id"
- "storeId"
- "name"
- "brand"
- "description"
- "price"
- "currency"
- "categoryId"
- "imageUrl"
- "barcode"
- "sku"
- "aisleId"
- "shelfNumber"
- "availability"

Treat this as a proposed data model, not an existing implementation.

Use appropriate TypeScript types when implementation begins.

Expected behavior

If a shop owner changes a product's price, image, category, or shelf location, the customer interface should reflect the updated product data.

Product cards, search results, shopping lists, navigation targets, and other relevant components should use the same underlying product information rather than maintaining separate hardcoded copies.

The 3D supermarket must also be driven by store-layout data. Shelf locations and product assignments should not be embedded permanently in rendering components.

Keep the following responsibilities separate:

1. Product data and store configuration.
2. Product retrieval and update services.
3. Customer-facing UI.
4. Shop-owner management UI.
5. Shopping-list state and collection progress.
6. Route planning and route-service integration.
7. 3D rendering and camera behavior.

The route visualization should display route information supplied by a route-planning service. Keep route calculation separate from 3D rendering so that the real backend can eventually provide optimized routes without requiring a complete frontend rewrite.

The frontend must be prepared for future backend integration.

---

3. Technology Stack

Inspect the existing repository before proposing changes.

If a suitable stack has already been established, preserve it unless there is a compelling reason to change it.

If the repository is empty, document the following as the proposed stack:

- React: UI development.
- Vite: Development server and build tooling.
- TypeScript: Type safety and maintainability.
- Tailwind CSS: Responsive styling and design consistency.
- Three.js: 3D rendering.
- React Three Fiber: React-based 3D scene development.
- Drei: Useful React Three Fiber helpers.
- GSAP: Smooth, controlled animations when needed.
- React state: Initial local component and feature state.
- Optional Zustand: Shared state management when the application grows.

Do not install dependencies during this initial documentation task.

Do not introduce additional libraries without a clear requirement.

The final stack should remain simple enough for a student frontend developer to understand, maintain, and extend.

---

4. Free Product Images and Asset Strategy

Product images are an important part of the supermarket experience.

The application should support product images from different sources without tying the architecture to one external provider.

Planned image strategy

1. Use locally stored SVG illustrations or placeholder images during initial development.
2. Use appropriately licensed real product images where they improve realism.
3. Support product image URLs as part of the product data model.
4. Design the future owner interface to support uploading or replacing product images.
5. Provide a sensible placeholder when an image is missing or fails to load.
6. Avoid depending on a third-party image URL for every product in the application.
7. Keep image loading efficient and responsive.

Potential free resources

Consider these resources for future asset selection:

- Open Food Facts: https://world.openfoodfacts.org/
- Open Food Facts API documentation: https://openfoodfacts.github.io/documentation/
- Pexels: https://www.pexels.com/
- OpenMoji: https://openmoji.org/

These resources serve different purposes.

Open Food Facts can provide real packaged-product information and images. Pexels is more suitable for photography and promotional imagery. OpenMoji can provide illustrations and icons.

Before recommending or using any asset, check its applicable license, attribution requirements, and usage restrictions.

Do not assume that every image is free for every commercial use.

For the initial documentation task, record the asset strategy and relevant licensing considerations. Do not download images or implement an image-management system yet.

---

5. UI/UX Design Direction

The application should use a clean, modern, premium light theme.

Visual principles

- White and light-gray backgrounds.
- Dark navy or charcoal text for readability.
- Blue as the primary interaction color.
- Consistent spacing and typography.
- Rounded cards and restrained shadows.
- Clear visual hierarchy.
- High-quality product imagery.
- Smooth transitions and purposeful animations.
- Accessible color contrast.
- Touch-friendly controls.
- Responsive layouts for small and large screens.

Customer experience

The customer interface should combine:

- Product search and category filtering.
- A shopping-list panel or section.
- An interactive 3D supermarket view.
- A minimap or simplified route overview.
- Current-target product information.
- Aisle and shelf details.
- Collection confirmation and navigation controls.
- Shopping progress indicators.

On mobile devices, these elements should be rearranged to fit the available screen space without making the navigation experience difficult to use.

Shop-owner experience

The owner dashboard should prioritize clarity and efficient product management.

It should eventually include:

- A searchable product table or grid.
- Clear Add Product and Edit Product actions.
- Product image previews.
- Category and availability controls.
- Aisle and shelf assignment fields.
- Forms with validation and helpful error messages.

The owner dashboard should be visually consistent with the customer application while serving a different purpose.

Document these design principles. Do not build the interfaces during the initial task.

---

6. First Task: Inspect the Repository

Before creating or changing files:

1. Inspect the repository structure.
2. Identify the existing framework and dependencies.
3. Check for existing documentation and project instructions.
4. Identify existing components, services, data models, and configuration files.
5. Determine which features already exist and which are only planned.
6. Preserve existing working code and useful documentation.

Do not assume that the repository is empty.

Do not claim that a feature exists unless the codebase supports that claim.

---

7. Create or Update "README.md"

Create or update "README.md" in the project root.

It should document the following sections.

7.1 Project Overview

Explain the purpose of SmartMart and the problem it aims to solve.

7.2 Functional Requirements

Document the customer shopping workflow, 3D navigation, product verification, collection tracking, and planned shop-owner capabilities.

7.3 Current Development Scope

Clearly state that the current scope is frontend development only.

Explain that mock data will be used where backend services are unavailable.

7.4 Technology Stack

Document the existing stack or the proposed stack if the project is empty.

Clearly distinguish existing technologies from proposed technologies.

7.5 Product and Store Configuration

Explain the planned data-driven approach to products, categories, prices, images, availability, and aisle/shelf assignments.

Explain how this approach supports multiple supermarkets with different catalogs.

7.6 Product Image Strategy

Document local placeholders, appropriately licensed product images, image URLs, missing-image fallbacks, and future owner-managed image updates.

7.7 Proposed Architecture

Explain how customer UI, owner UI, product data, service abstractions, application state, route integration, and 3D rendering fit together.

7.8 Proposed Folder Structure

Show a practical, modular structure suitable for the current repository and planned features.

Do not create folders or files solely to make the documented structure appear implemented.

Label proposed files and folders clearly if they do not yet exist.

7.9 UI/UX Principles

Document the light theme, responsive design, accessibility, reusable components, and performance considerations.

7.10 Development Setup

Document the actual setup and run commands when the project already exists.

If the repository is empty, document the proposed setup separately and do not claim that the commands have been tested.

7.11 Development Roadmap

List the development phases, identifying which are completed, in progress, and planned.

7.12 Known Limitations

Explain that backend persistence, authorization, real product uploads, optimized routing integration, and camera verification may not yet be available.

Only include limitations that accurately describe the current repository.

---

8. Create or Update "AGENTS.md"

Create or update "AGENTS.md" in the project root.

This file contains the development instructions that future AI coding agents should follow.

Include the following guidelines.

Code Organization

- Use modular, reusable components.
- Keep components small and focused.
- Separate UI, business logic, data access, state management, and 3D rendering.
- Use TypeScript and appropriate types.
- Follow consistent naming conventions.
- Preserve existing working code.
- Follow existing repository conventions where appropriate.

Product Architecture

- Never hardcode the catalog into UI components.
- Use structured product and store data.
- Reuse product data across customer and owner interfaces.
- Keep product retrieval and modification behind a service abstraction.
- Avoid coupling the UI directly to a specific backend provider.
- Design for multiple stores with independently configurable catalogs.
- Keep store-specific settings separate from global application settings.
- Treat product IDs and store IDs as stable identifiers.
- Ensure that product location data can be updated without rewriting 3D rendering components.

Product Images

- Support local placeholder assets and configurable image references.
- Use assets with appropriate usage rights.
- Handle missing or failed images gracefully.
- Avoid unnecessary duplicate images.
- Consider image dimensions, loading behavior, and performance.
- Keep the future image-upload workflow separate from the visual product components.

Shop-Owner Features

- Keep owner-management components separate from customer-facing components.
- Design reusable product creation and editing forms.
- Validate product fields and provide clear feedback.
- Treat ownership and permissions as backend-enforced responsibilities during future integration.
- Never rely on frontend-only checks as a security boundary.

3D Rendering and Navigation

- Keep route data and route calculation separate from 3D visualization.
- Avoid embedding store layout and product locations directly in rendering logic.
- Optimize rendering and animations.
- Support responsive interaction and camera controls.
- Provide accessible alternatives to camera-based or 3D interactions where appropriate.

State and Services

- Use local React state when sufficient.
- Introduce shared state management only when justified.
- Keep mock data separate from UI components.
- Use service abstractions so mock data can later be replaced by backend APIs.
- Avoid duplicating business rules across components.

General Engineering

- Avoid unnecessary dependencies.
- Keep code readable and easy to maintain.
- Test relevant behavior after meaningful changes.
- Do not claim that unfinished functionality is implemented.
- Update documentation when architectural decisions or project requirements change.

---

9. Documentation Maintenance Rules

Treat "README.md" as the current project overview and "AGENTS.md" as the permanent repository-level development guide.

Whenever requirements, architecture, technology choices, folder structure, development scope, or project plans change:

1. Review both files.
2. Update the relevant sections.
3. Keep the documentation consistent with the actual codebase.
4. Update the roadmap when tasks are completed, changed, or postponed.
5. Remove outdated information instead of accumulating contradictions.
6. Distinguish implemented functionality from planned functionality.
7. Record significant architectural decisions and their reasons.
8. Before finishing a substantial task, determine whether either file needs updating.

Make focused changes rather than rewriting the documentation unnecessarily.

---

10. Important Constraints

- This task is documentation only.
- Do not implement application features yet.
- Do not create the product catalog implementation.
- Do not create the owner dashboard.
- Do not build the 3D supermarket.
- Do not implement route planning.
- Do not implement authentication or backend services.
- Do not download product images.
- Do not install dependencies.
- Do not overwrite existing working code.
- Do not invent completed features.
- Do not overengineer the architecture.
- Do not introduce a database or backend as part of this task.

If the repository is empty, document the recommended architecture and roadmap as proposals.

If an important existing decision conflicts with the proposed approach, explain the conflict and preserve working functionality unless a change is justified.

---

11. Expected Output

Complete only the following tasks:

1. Inspect the repository.
2. Create or update "README.md".
3. Create or update "AGENTS.md".
4. Ensure both files accurately reflect the repository.
5. Document the scalable product catalog architecture.
6. Document the planned shop-owner product management capabilities.
7. Document the free product image and licensing strategy.
8. Document the proposed frontend architecture and folder structure.
9. Document the development roadmap and current limitations.
10. List the files created or modified.
11. Briefly explain the purpose of each documentation file.
12. Identify the recommended first implementation task.

Before finishing, verify that the documentation distinguishes current implementation from planned functionality.

STOP after completing the documentation setup. Do not start implementing any application features. Wait for my next instruction.

---

## 12. Scalability & MERN Backend-Readiness Rules (Permanent)

These architectural rules apply to **Phase 1 and every subsequent phase**:

1. **Frontend-Only Mode First:** Build 100% frontend functionality using realistic mock data for now, with zero backend server setup required to run locally.
2. **Strict Service-Layer Abstraction:** UI components and feature modules must **never** import files from `src/data/` directly or call `fetch`/`axios` inside components. All data access must go through async service interfaces inside `src/services/` (e.g., `productService.getProducts()`, `cartService.checkout()`), backed by a `USE_MOCK_DATA` toggle in `src/config/env.ts` so mock repositories can later be swapped for Node.js/Express REST API endpoints without modifying UI code.
3. **MERN-Compatible Data Contracts:** Design all TypeScript interfaces in `src/types/` to match standard MongoDB/Express schemas:
   - String `id` field (with optional `_id?: string` for MongoDB document parity)
   - ISO 8601 timestamp strings (`createdAt`, `updatedAt`)
   - Pagination wrapper `{ data, total, page, limit }` (`PaginatedResponse<T>`)
   - Standardized API response/error shapes (`ApiResponse<T>`, `ApiErrorPayload`, `ApiClientError`)
4. **Environment & Auth Scaffolding:** Provide `.env.example` with `VITE_API_BASE_URL=http://localhost:5000/api` (and `VITE_USE_MOCK_DATA=true`), and maintain `src/services/apiClient.ts` ready for JWT Bearer token headers and Express error interceptors.