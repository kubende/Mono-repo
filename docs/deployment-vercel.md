# Deploying to Vercel

This monorepo maps cleanly onto Vercel's "one Project per deployable" model. You create **one Vercel Project per shell**, both pointing at the same Git repo, each scoped to a different shell directory.

---

## Project setup (one per shell)

In the Vercel dashboard → **New Project** → import the same repo twice:

| Setting | Insurer Project | Broker Project |
|---|---|---|
| **Root Directory** | `apps/insurer-workspace` | `apps/broker-portal` |
| **Framework Preset** | Vite | Vite |
| **Build Command** | `cd ../.. && pnpm turbo run build --filter=@ginja/insurer-workspace` | `cd ../.. && pnpm turbo run build --filter=@ginja/broker-portal` |
| **Install Command** | `cd ../.. && pnpm install` | `cd ../.. && pnpm install` |
| **Output Directory** | `dist` | `dist` |
| **Production Domain** | `insurer.ginja.ai` | `broker.ginja.ai` |

The `cd ../..` jumps to the repo root so pnpm and Turborepo see the workspace. Vercel auto-detects pnpm from `pnpm-workspace.yaml` and uses the version pinned in `packageManager` (currently `9.15.4`).

---

## Make codegen run automatically

The current `build` script assumes `pnpm codegen` was run by hand first. On Vercel that won't happen unless Turborepo is told about the dependency. One edit to `turbo.json`:

```json
{
  "tasks": {
    "build": {
      "dependsOn": ["^build", "@ginja/tools-codegen#generate"],
      "outputs": ["dist/**"]
    }
  }
}
```

Now `turbo run build --filter=@ginja/insurer-workspace` automatically runs codegen first, every time, on Vercel and locally. Generated files are content-cached by Turbo, so subsequent builds skip codegen unless an OpenAPI spec changed.

---

## API routing — `vercel.json`

In dev MSW intercepts `/api/*`. In prod, the shells make the same relative requests and Vercel rewrites them to the real backend. Drop a `vercel.json` in each shell:

```json
{
  "rewrites": [
    { "source": "/api/policy/(.*)", "destination": "https://policy-svc.ginja.ai/$1" },
    { "source": "/api/claims/(.*)", "destination": "https://claims-svc.ginja.ai/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

The last rule is the SPA fallback so React Router handles client-side paths. The Vite preset adds this for you implicitly, but listing it explicitly keeps the routing intent in one file.

The `/api/*` rewrites are CDN-level — no serverless invocation, no cold start, just a path remap to your backend hostnames.

If you'd rather keep the API on the same origin (no CORS, no rewrite hops), put the backend on `insurer.ginja.ai/api/*` via your own ALB/ingress and skip the Vercel rewrite. The shells don't care.

---

## Turborepo Remote Caching

Vercel offers one-click Turbo Remote Cache integration. With it on, content-hashed build artifacts are shared between every CI run and every contributor laptop. Practical effect: if a PR only changed `features/claims-ui`, the broker project's build is a cache hit and finishes in ~2 seconds.

Enable it under each Project → **Settings → General → Remote Caching**.

---

## Skip builds when nothing changed

A PR that only edits `features/claims-ui` shouldn't rebuild and redeploy the broker portal. Add an **Ignored Build Step** per project:

| Project | Ignored Build Step |
|---|---|
| Insurer | `npx turbo-ignore @ginja/insurer-workspace` |
| Broker | `npx turbo-ignore @ginja/broker-portal` |

`turbo-ignore` exits `0` (skip) if no file in the project's dependency graph changed, `1` (build) otherwise. Combined with affected-graph filtering on the build command, each PR only triggers the deploys it actually needs.

---

## Preview deploys

Every PR gets its own preview URL per project:

```
PR #42 → insurer-workspace-git-pr-42-ginja.vercel.app
       → broker-portal-git-pr-42-ginja.vercel.app
```

Both previews share the same backend by default (the rewrites in `vercel.json` point at prod APIs). If you want previews to hit staging, use Vercel's per-environment env vars — `VITE_API_BASE_URL` differing between Preview and Production, with the rewrites in `vercel.json` swapped for a runtime base URL.

---

## Environment variables

Vite inlines `VITE_*` vars at build time. The scaffold currently uses none. Common ones to expect:

| Var | Where used | Notes |
|---|---|---|
| `VITE_SENTRY_DSN` | Future error reporting | Per-project, per-environment |
| `VITE_ANALYTICS_KEY` | Future analytics | Per-project |
| `VITE_FEATURE_FLAGS_URL` | Future flags service | Per-project |

Auth is stubbed (no env needed); API base is relative (no env needed).

---

## Pipeline end-to-end

```
Developer pushes PR
       │
       ▼
Vercel webhook fires both projects
       │
       ├── Insurer project: turbo-ignore checks repo diff
       │     └── relevant? install → codegen (cached) → build → upload dist/
       │
       └── Broker project: turbo-ignore checks repo diff
             └── relevant? install → codegen (cached) → build → upload dist/

PR gets two preview comments, one per project.

Merge to main
       │
       ▼
Same pipeline, promotes to production domains.
```

---

## Checklist to go live

- [ ] Add `"@ginja/tools-codegen#generate"` to `turbo.json` → `tasks.build.dependsOn`
- [ ] Drop `vercel.json` into `apps/insurer-workspace/` and `apps/broker-portal/` with the right backend hostnames
- [ ] Create both Vercel Projects with the settings in the table above
- [ ] Enable Remote Caching on both projects
- [ ] Set `npx turbo-ignore @ginja/<project>` as the Ignored Build Step on each project
- [ ] Attach `insurer.ginja.ai` / `broker.ginja.ai` to the respective projects
- [ ] Set any `VITE_*` env vars per environment (Production / Preview / Development)
- [ ] Push to `main` — production deploys land; PRs get preview URLs
