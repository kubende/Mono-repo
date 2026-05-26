# Architecture

This document describes how the Ginja.ai frontend monorepo is organised, how composition flows at build time and runtime, and how designers and engineers share ownership across the layers.

For deployment specifics, see [`deployment-vercel.md`](./deployment-vercel.md).

---

## The five layers

| Layer | Lives in | Knows about | Owned by |
|---|---|---|---|
| **Shells** (consoles) | `apps/*` | The audience, its branding, its app registry, auth chrome | Frontend platform team |
| **Features** (apps) | `features/*` | Their domain, their own sub-sidebar, their screens | Feature teams |
| **Horizontals** (cross-cutting packages) | `packages/*` | Nothing app-specific — they're consumed by features and shells | Platform team |
| **Tools** (build-time) | `tools/*` | The repo layout, the contract location | Platform team |
| **Contracts** | `packages/api-clients/specs/*.openapi.yaml` | Backend ↔ frontend boundary | Backend + frontend jointly |

The dependency graph only flows **downward**: shells depend on features and horizontals; features depend on horizontals; horizontals depend on nothing inside the repo. No upward references, no sideways references between features.

### What's in each layer today

```
apps/
├── insurer-workspace/      ← insurer console (port 5173 in dev, insurer.ginja.ai in prod)
└── broker-portal/          ← broker console  (port 5174 in dev, broker.ginja.ai in prod)

features/
├── policy-ui/              ← consumed by BOTH shells
└── claims-ui/              ← consumed only by insurer-workspace

packages/
├── design-system/          ← shadcn primitives + Ginja tokens + Sidebar primitive
├── api-clients/            ← generated typed client + hand-written React Query hooks
├── auth/                   ← AuthProvider, useAuth, RequireAuth, LoginScreen
└── app-registry/           ← AppEntry type, visibleApps(), AppSwitcher

tools/
└── codegen/                ← reads specs, runs @hey-api/openapi-ts, restores hand-written index.ts

packages/api-clients/specs/
├── policy.openapi.yaml     ← source of truth for the Policy API contract
└── claims.openapi.yaml     ← source of truth for the Claims API contract
```

---

## Composition diagram

```
                          ┌────────────────────────────────────┐
                          │              BROWSER                │
                          └─────────────────┬──────────────────┘
                                            │
        ┌───────────────────────────────────┼───────────────────────────────────┐
        │                                   │                                   │
 insurer.ginja.ai                    broker.ginja.ai                      (future console)
        │                                   │                                   │
┌───────▼─────────────┐             ┌───────▼─────────────┐
│ Shell:              │             │ Shell:              │
│  insurer-workspace  │             │  broker-portal      │       ← apps/*
│  • top bar          │             │  • top bar          │         (one per audience)
│  • <AppSwitcher>    │             │  • <AppSwitcher>    │
│  • <Launcher>       │             │  • <Launcher>       │
│  • <RequireAuth>    │             │  • <RequireAuth>    │
└───────┬─────────────┘             └───────┬─────────────┘
        │ mounts                            │ mounts
        │                                   │
┌───────▼──────────┬──────────┐     ┌───────▼──────────┐
│ policy-ui        │ claims-  │     │ policy-ui        │       ← features/*
│ • PolicyLayout   │ ui       │     │ • PolicyLayout   │         (sub-sidebar +
│ • sub-sidebar    │ • ...    │     │ • sub-sidebar    │          screens own
│ • screens        │          │     │ • screens        │          their chrome)
└───────┬──────────┴────┬─────┘     └───────┬──────────┘
        │  all consume                      │
        ▼                                   ▼
┌─────────────────────────────────────────────────────────────┐
│ Horizontals (packages/)                                      │
│   design-system   auth   app-registry   api-clients          │  ← packages/*
└────────────────────────┬────────────────────────────────────┘
                         │ codegen reads
                ┌────────▼──────────┐
                │  *.openapi.yaml   │  ← contracts (source of truth)
                └────────┬──────────┘
                         │ codegen writes typed client
                         │
                ┌────────▼──────────┐
                │ tools/codegen     │  ← runs at build time
                └───────────────────┘
                         │
                         │ at runtime, hits
                         ▼
                ┌───────────────────┐
                │  Backend API      │
                │  /api/policy/…    │
                │  /api/claims/…    │
                └───────────────────┘
```

---

## Runtime render tree (one console)

```
<AuthProvider users=…>                          ← packages/auth
  <QueryClientProvider>                         ← TanStack Query
    <RouterProvider>
      ├─ /login    → <LoginScreen>              ← packages/auth
      └─ /         → <RequireAuth>              ← packages/auth guard
                       └─ <Layout>              ← shell: top bar, AppSwitcher,
                            └─ <Outlet/>           user chip, sign-out
                                 ├─ /            → <Launcher>      ← shell home
                                 ├─ /policies/*  → <PolicyLayout>  ← feature owns
                                 │                   └─ <Outlet/>     its sub-sidebar
                                 │                        ├─ index    → <PolicyList>
                                 │                        ├─ renewals → <PolicyList filter='renewal'>
                                 │                        ├─ lapsed   → <PolicyList filter='lapsed'>
                                 │                        └─ :id      → <PolicyDetail>
                                 └─ /claims/*    → <ClaimsLayout>
                                                    └─ <Outlet/>
                                                         └─ … (same pattern)
```

Two tiers of composition:

1. **The shell** decides which apps to mount (driven by `appRegistry.ts`).
2. **Each app** decides which screens to mount under its layout.

Adding a new app is two lines in a registry + one entry in `routes.tsx`. Adding a new screen inside an existing app is one entry in the app's children array.

---

## Auth + app-registry pattern

`packages/auth` and `packages/app-registry` are the two horizontals that turn a shell into a "console".

### `packages/auth`

Stubbed login (hardcoded user pool per console), session in `localStorage` under a per-console key, React context for `useAuth()`, plus `<RequireAuth>` to guard routes and `<LoginScreen>` as a drop-in form. Replace with real OAuth/OIDC later; the interface stays the same.

### `packages/app-registry`

Defines `AppEntry`:

```ts
interface AppEntry {
  id: string;
  name: string;
  description: string;
  path: string;            // route inside this console
  icon: ComponentType<{ className?: string }>;
  roles?: string[];        // omit = all signed-in users
}
```

Each shell defines its own `appRegistry.ts` — the array that drives **both** the launcher tile grid and the `<AppSwitcher>` dropdown. `visibleApps(registry, role)` filters by the current user's role.

Adding a new app to a console = add an `AppEntry` + mount its routes. Sidebar, launcher, and switcher update automatically.

---

## The contract loop

```
backend edits packages/api-clients/specs/policy.openapi.yaml
         │
         ▼
pnpm codegen        ← runs @hey-api/openapi-ts, restores hand-written index.ts
         │
         ▼
packages/api-clients/src/policy/{schemas,services,types}.gen.ts updated
         │
         ▼
TypeScript breaks at every consumer of the parts that changed
         │
         ▼
fix call sites, ship
```

The codegen step is the forcing function that keeps frontend and backend in sync. Backend changes never silently break the UI — they break the build instead.

Hand-written files survive every regeneration:

- `packages/api-clients/src/<vertical>/hooks.ts` — React Query wrappers
- `packages/api-clients/src/<vertical>/index.ts` — barrel rewritten by the codegen tool after each run

---

## Designer workflow

Three tiers of design ownership, each with a different cadence:

### Tier 1 — Tokens (`packages/design-system/src/tokens.css`)

**Owner:** designer-led, single source of truth.

CSS variables for color, radius, typography. The tokens are HSL values per shadcn convention, mapped into Tailwind via `tailwind.preset.ts`. A designer changing `--primary` once propagates to every primitive, every screen, every shell — without code review.

When the brand mark shifts from warm teal to deep blue: one diff in `tokens.css`, ship.

### Tier 2 — Primitives (`packages/design-system/src/components/*`)

**Owner:** designer + frontend pairing.

shadcn/ui is the starting point but components are **owned source**, not generated.

> Do not run the shadcn CLI inside this package. Components are owned source, not generated artifacts.

Workflow for a new primitive:

1. Designer needs a new primitive (e.g., `Tabs`, `Dialog`).
2. Start with shadcn's canonical source from <https://ui.shadcn.com/docs/components>.
3. Copy it into `packages/design-system/src/components/tabs.tsx`.
4. Rewire the `cn` import to `../lib/utils`.
5. Adjust the visual treatment to match Ginja's tokens (often automatic — shadcn primitives reference the same CSS variables).
6. Export from `src/index.ts`.

If a primitive needs a Ginja-specific behavior shadcn doesn't have (the existing `Sidebar` is the example — not a shadcn component, written from scratch using primitives), it lives in the same folder using design-system primitives. Designer specs it, frontend builds it, both review it.

A Storybook in `packages/design-system` would be the proving ground for tier 2 — listed as next-iteration.

### Tier 3 — Feature-specific composition (`features/*/src/*`)

**Owner:** feature team, designer reviews.

Inside a feature, engineers compose tier-2 primitives directly — no new primitives unless the pattern repeats in 2+ places. `PolicyLayout`'s sub-sidebar is a good example: it's an `<aside>` containing `SidebarItem`s from the design system, plus an `<Outlet>`. The layout *shape* is owned by the policy team; the *vocabulary* (`SidebarItem`, `Card`, `Badge`) is owned by the design system.

**Promotion rule:** if `PolicyLayout` and `ClaimsLayout` both grow the same custom sub-component (say, a section-header strip), that's the signal to extract it to `packages/design-system` as a tier-2 primitive.

### Practical decision table

| Designer wants… | Where it happens | Who reviews |
|---|---|---|
| Brand color change | `tokens.css` | Designer + 1 platform |
| New reusable component (Tabs, Toast) | `design-system/components/` | Designer + platform |
| Tweak spacing on the Policies sub-sidebar | `features/policy-ui/PolicyLayout.tsx` | Designer + policy team |
| Add a new pattern only used once in Claims | Inline in the Claims screen using primitives | Designer + claims team |
| Bring shadcn's new `Calendar` component into Ginja | Copy shadcn source → `design-system/components/calendar.tsx`, adjust to tokens | Designer + platform |

The architectural promise: **token changes are free, primitive changes are cheap, feature-specific design is local.** Designers never wait on a platform release to ship a screen-level tweak, and platform never has to chase down screen-level usages when they change a primitive — TypeScript surfaces the breakage at build time.

---

## What this scaffold proves

1. **Cross-shell feature reuse.** `policy-ui` lives in one place, ships in two shells, with zero duplication.
2. **Per-shell composition flexibility.** The insurer console composes `policyRoutes + claimsRoutes`. The broker console composes only `policyRoutes`. The composition decision belongs to the shell.
3. **Per-app self-ownership.** Each feature owns its own sub-sidebar, sub-routes, and chrome — the shell is just a top bar that hosts an `<Outlet />`.
4. **Generated contracts.** Backend changes flow through as type-checked code changes, not runtime surprises.
5. **Auth + registry as one config point.** Adding a new app to a console is one registry entry + one route mount; sidebar, launcher, and app switcher update automatically.
6. **Monorepo without monolithic deploys.** Each shell builds and deploys independently, but consumes shared packages at build time without a publish step.

---

## What's intentionally out of scope (next iterations)

- `packages/tenancy` — `TenantContext`, tenant-switch, scoped storage, tenant-aware API base URLs
- `packages/i18n`, `packages/analytics`, `packages/feature-flags`, `packages/error-handling`
- More features: `features/member-ui`, `features/finance-ui`, `features/provider-ui`, broker-side `features/leads-ui` / `features/commissions-ui`
- More shells: `apps/member-app`, `apps/sp-portal`, `apps/regulator-portal`, `apps/admin-console`
- Storybook in `packages/design-system`
- Real OAuth/OIDC replacing the stubbed auth
- Real backend replacing MSW — the OpenAPI specs and generated clients stay; only the MSW handlers go away
