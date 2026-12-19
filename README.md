# PawHome

**PawHome** is a Pet Adoption single-page application built with Vue 3, TypeScript, Pinia, Vue Router, Tailwind CSS v4, and Feature-Sliced Design (FSD). Users can browse dog breeds from **Dog API v2**, filter by breed group, search with debounce, sort, view detailed breed profiles, save favorites, manage custom pet adoption listings (CRUD), and submit adoption applications.

- **Live Demo:** [https://blueberry44477.github.io/paw-home/](https://blueberry44477.github.io/paw-home/)
- **Project:** https://github.com/users/Blueberry44477/projects/1
---

## Team & Responsibilities

| Member | Role & FSD Slices / Features |
| --- | --- |
| **[@Blueberry44477](https://github.com/Blueberry44477)** | Team Lead — project skeleton (FSD, Axios client, Husky, commitlint, CI & GitHub Pages deploy), theme tokens & Pinia persistence (`app/providers`), shared UI (`EmptyState`, `ErrorState`, `PaginationBar`, `PageHeader`), `entities/breed` & `entities/breed-group` (DTOs, mappers, repositories, composables, `BreedCard`), `entities/pet` & `entities/application` stores & cards, mobile-first `widgets/header`, `widgets/breed-list` & `pages/breeds` |
| **[@issakeR](https://github.com/issakeR-33)** | Shared composables & adapters (`useDebouncedRef`, `useQuerySync`, Zod v4 `toTypedSchema`), catalog controls (`features/search-breeds`, `features/filter-by-group`, `features/sort-breeds`), `pages/favorites` with `<TransitionGroup>`, `features/manage-pet-listing` (VeeValidate + Zod form), and `pages/pets` full CRUD workflow with dialogs & unit tests |
| **[@rotaralex](https://github.com/rotaralex)** | Theme toggle (`features/toggle-theme`), favorites toggle (`features/toggle-favorite`), dynamic breed details (`pages/breed-details`), adoption applications form & page (`features/submit-application`, `pages/applications`), and router enhancements (`route.meta` page titles, route `<Transition>`, and unsaved-form `onBeforeRouteLeave` guards) |

---

## Domain & External API

- **Domain:** Pet Adoption (Topic #5)
- **External API:** [Dog API v2](https://dogapi.dog)
- **Client-owned entities:** saved favorite breeds, local pet adoption listings (Create / Edit / Delete), and adoption applications (Submit / Remove), persisted in `localStorage`.

---

## Tech Stack

- **Vue 3.5**
- **TypeScript**
- **Vite 8**
- **Vue Router 5** (`createWebHashHistory` for GitHub Pages compatibility)
- **Pinia 4** (setup stores) + **`pinia-plugin-persistedstate`**
- **Tailwind CSS v4** + **`shadcn-vue`** (Reka UI primitives, Lucide icons, `vue-sonner` toasts)
- **Axios** (centralized HTTP client with `ApiError` normalization & `AbortController` cancellation)
- **VeeValidate 4 + Zod 4** (schema-driven form validation)
- **Vitest + Vue Test Utils** (unit tests across stores, composables, UI, features, widgets, and pages)
- **ESLint + Oxlint + Prettier + Husky + commitlint**
- **GitHub Actions** (CI verification + automated GitHub Pages deployment)

---

## Getting Started

### Prerequisites

- **Node.js 22.22+**

### Environment Variables

Optional — defaults to `https://dogapi.dog/api/v2` when omitted:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://dogapi.dog/api/v2` | Base URL for the Dog API v2 HTTP client |

### Install & Run

```bash
npm ci
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local Vite dev server |
| `npm run lint` | Run Oxlint and ESLint with `--fix` |
| `npm run lint:ci` | Run Oxlint and ESLint without `--fix` (used in CI & Husky) |
| `npm run type-check` | Strict type-checking via `vue-tsc -p tsconfig.app.json --noEmit` |
| `npm run test:unit` | Run Vitest unit tests (`npm run test:unit -- --run` for single pass) |
| `npm run build` | Run `type-check` and production Vite build |
| `npm run preview` | Preview the production build locally |

---

## Architecture (Feature-Sliced Design)

```text
src/
├── app/                     # App bootstrap, router + guards, Pinia providers, global styles
│   ├── providers/           # createAppPinia() with paw-home:${id} persistence prefix
│   └── router/              # Routes, lazy imports, route.meta titles
├── pages/                   # Route-level views
│   ├── breeds/              # /breeds (alias /) — catalog page
│   ├── breed-details/       # /breeds/:id — dynamic breed detail page
│   ├── pets/                # /pets — adoption listings CRUD page
│   ├── favorites/           # /favorites — saved breeds page
│   ├── applications/        # /applications — adoption application form & list
│   └── not-found/           # 404 fallback page
├── widgets/                 # Composed standalone UI blocks
│   ├── header/              # Mobile-first sticky header with overlay drawer & live counters
│   └── breed-list/          # Filter toolbar, breed grid, URL query sync, pagination, async states
├── features/                # User actions with business value
│   ├── search-breeds/       # Debounced search input + matcher
│   ├── filter-by-group/     # Breed group filter select + predicate
│   ├── sort-breeds/         # Sort select + comparators
│   ├── toggle-favorite/     # Favorite Pinia store + heart button with toast
│   ├── toggle-theme/        # Light/dark theme store + toggle button
│   ├── manage-pet-listing/  # Pet create/edit form (VeeValidate + Zod)
│   └── submit-application/  # Adoption application form (VeeValidate + Zod)
├── entities/                # Domain models, repositories, stores, and UI cards
│   ├── breed/               # Dog API repository, JSON:API DTO→Model mapper, useBreeds/useBreedDetails, BreedCard
│   ├── breed-group/         # Dog API repository, DTO→Model mapper, useBreedGroups
│   ├── pet/                 # Client-owned pets setup store + PetCard
│   └── application/         # Client-owned applications setup store + ApplicationCard
└── shared/                  # Domain-agnostic infrastructure
    ├── api/                 # Axios httpClient, ApiError, isCanceledError, PaginationMeta
    ├── config/              # Environment configuration
    ├── lib/                 # useDebouncedRef, useQuerySync, toTypedSchema, cn
    └── ui/                  # shadcn-vue primitives + EmptyState, ErrorState, PaginationBar, PageHeader
```

**Enforced FSD rules:**
- Modules import **only from lower layers** (`app → pages → widgets → features → entities → shared`).
- Sibling slices in the same layer never import each other directly (e.g., `entities/breed` and `entities/breed-group` stay decoupled via `groupId` / `breedIds` and are composed in `widgets` / `pages`).
- External imports from any slice go strictly through its public API (`index.ts`); internal JSON:API DTOs never leak into UI components.
- `shared` contains zero domain-specific logic.

---

## Server State vs Client/UI State

- **Server state** (`breeds`, `breed-groups` owned by Dog API v2):
  - Fetched exclusively through repositories (`breedRepository`, `breedGroupRepository`) over the centralized `httpClient` in `src/shared/api`.
  - JSON:API DTOs are transformed into flat domain models via dedicated mappers before leaving `api/`.
  - Request lifecycle (`data`, `loading`, `error`, `retry`) and stale-request cancellation (`AbortController` + `onScopeDispose`) live in composables (`useBreeds`, `useBreedDetails`, `useBreedGroups`) rather than duplicating server state into Pinia.
- **Client/UI state** (owned by the browser app):
  - Managed via small, isolated Pinia **setup stores** (`usePetsStore`, `useApplicationsStore`, `useFavoritesStore`, `useThemeStore`), each persisted to `localStorage` under `paw-home:<storeId>` via `pinia-plugin-persistedstate`.
  - Filter, search, sort, and pagination state on `/breeds` lives in the URL (`route.query`) via `useQuerySync` as the single source of truth.

---

## Implemented Extensions

1. **VeeValidate + Zod form validation** — schema-based validation with custom Zod v4 adapter (`toTypedSchema`) and inline field errors on both `PetListingForm` and `ApplicationForm`.
2. **Lazy-loaded routes** — code-split route chunks (`() => import(...)`) for `/breeds/:id`, `/favorites`, `/applications`, `/pets`, and `404` while keeping the entry `/breeds` route eager.
3. **Navigation guards with `route.meta`** — dynamic `document.title` updates via `router.afterEach` and `onBeforeRouteLeave` confirmation guards preventing accidental loss of dirty forms on `/pets` and `/applications`.
4. **`<Transition>` & `<TransitionGroup>` animations** — smooth route transitions in `App.vue`, animated mobile navigation drawer & backdrop in `AppHeader.vue`, and animated card removal in `FavoritesPage.vue`.
5. **Dark theme with persistence** — system-aware light/dark theme toggle persisted in `localStorage` via `useThemeStore` and Tailwind CSS v4 `.dark` tokens.
