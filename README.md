# Ginja.ai frontend — reference scaffold

A minimal but real monorepo proving the Ginja frontend architecture: shells compose features, features consume horizontals, and a backend contract drives generated clients.

This is an **architecture reference scaffold**, not a product. It exists to make the layering tangible so every additional shell, feature, or backend service is a copy-and-extend operation.

---

## The five-layer model

**Apps (shells).** Top-level deployable units in `apps/`. Each shell owns its chrome (sidebar, header, brand) and decides which feature packages to compose. `insurer-workspace` runs on `5173`; `broker-portal` runs on `5174`.

**Features.** Domain-vertical UI in `features/`. A feature is a self-contained slice (routes + screens + hooks) shipped as a workspace package. `policy-ui` is consumed by both shells; `claims-ui` is consumed only by the insurer workspace.

**Packages (horizontals).** Cross-cutting concerns in `packages/`. `design-system` owns visual primitives (shadcn + Ginja tokens). `api-clients` owns the typed data layer — generated from OpenAPI specs, wrapped in hand-written React Query hooks.

**Tools.** Build-time machinery in `tools/`. `codegen` reads every `*.openapi.yaml` under `packages/api-clients/specs/` and regenerates the typed client.

**Contracts.** OpenAPI specs in `packages/api-clients/specs/` are the source of truth between frontend and backend. They are versioned alongside the generated code.

---

## Running it

```bash
pnpm install
npx msw init apps/insurer-workspace/public/ --save
npx msw init apps/broker-portal/public/ --save
pnpm codegen        # populates packages/api-clients/src/policy and /claims
pnpm typecheck
pnpm lint
pnpm build
pnpm dev            # both shells start in parallel
```

- Insurer workspace → http://localhost:5173
- Broker portal → http://localhost:5174

There is no real backend in this demo. MSW (Mock Service Worker) intercepts requests at the network boundary and serves fixture data shaped exactly like the OpenAPI spec describes. In production, the MSW handlers go away and the same generated clients hit the real API.

---

## The contract loop

How a backend change flows through the system:

1. Backend team edits `packages/api-clients/specs/{vertical}.openapi.yaml`.
2. Run `pnpm codegen` to regenerate the typed client.
3. TypeScript errors surface in every package that consumed the part of the contract that changed.
4. Fix the call sites, ship.

The codegen step is the forcing function that keeps frontend and backend in sync. Backend changes never silently break the UI — they break the build instead.

---

## Extending the scaffold

**Add a feature.** Copy `features/policy-ui`, rename the package, add an OpenAPI spec under `packages/api-clients/specs/`, run `pnpm codegen`, then register the feature's `*Routes` export in the shell(s) that should include it.

**Add a shell.** Copy `apps/broker-portal`, rename, pick a fresh port in `vite.config.ts`, compose the feature packages it needs in `src/routes.tsx`. The shell decides which features it includes — features don't know which shells they ship in.

**Add a backend service.** Drop a new `*.openapi.yaml` into `packages/api-clients/specs/`, run `pnpm codegen`, write the hand-written React Query hooks in `packages/api-clients/src/{name}/hooks.ts`. The generated `schemas.ts`, `services.ts`, and `types.ts` are owned by codegen — never hand-edit them.

---

## What this scaffold proves

1. **Cross-shell feature reuse.** `policy-ui` lives in one place and ships in two shells with zero duplication.
2. **Per-shell composition flexibility.** The insurer workspace composes `policyRoutes + claimsRoutes`. The broker portal composes only `policyRoutes`. The composition decision belongs to the shell.
3. **Generated contracts.** Backend changes flow through as type-checked code changes, not runtime surprises.
4. **Monorepo without monolithic deploys.** Each shell builds and deploys independently, but consumes shared packages at build time without a publish step.

---

## What's intentionally out of scope

These slot in without redesigning anything:

- `packages/auth` — login flow, route guards, session handling
- `packages/tenancy` — `TenantContext`, tenant-switch, scoped storage, tenant-aware API base URLs
- `packages/i18n`, `packages/analytics`, `packages/feature-flags`, `packages/error-handling`
- More features: `features/member-ui`, `features/finance-ui`, `features/provider-ui`
- More shells: `apps/member-app`, `apps/sp-portal`, `apps/regulator-portal`, `apps/admin-console`
- Storybook in `packages/design-system`
- Tighter ESLint rules (e.g. forbidding direct cookie/storage access — paired with the tenancy package)
- CI workflows (GitHub Actions per shell using Turborepo's affected graph)
- Real backend — the OpenAPI specs and generated clients stay; only the MSW handlers go away
