# auth-bricks + auth-stack

Objective: ship prefabricated view bricks for auth screens (`components/bricks/`) as a
`registry:block`, plus an optional Better Auth + Drizzle + Neon stack (`auth-stack`) as a
`registry:lib`, following the template's architecture, compound-component and
presentation-vs-stack conventions.
Branch: `feat/auth-bricks`. Delivery: work-unit commits, ask-on-risk.
Test runner: `npm test` (plain Node `.mjs` scripts chained in `package.json`; no vitest/jest).

## Specs

S1. Bricks live in `components/bricks/` and are **presentational, typed-props client
components**. They import UI from `@/components/ui/*`, `cn` from `@/lib/utils`, and
`next/link`. They MUST NOT import `better-auth`, `@/lib/auth`, `@/lib/auth-client`,
`@/lib/db`, or any drizzle/neon package. This preserves the repo's separation between
presentation (`ai-elements`) and optional stacks (`ai-stack`).

S2. v1 brick set (9 files, all in `components/bricks/`): `auth-shell.tsx`,
`login-form.tsx`, `signup-form.tsx`, `forgot-password-form.tsx`,
`reset-password-form.tsx`, `login-page.tsx`, `signup-page.tsx`,
`forgot-password-page.tsx`, `reset-password-page.tsx`. Each starts with `"use client"`,
carries a `data-slot`, and exports its props type.

S3. `auth-stack` ships `lib/db/index.ts`, `lib/db/schema/auth.ts`, `lib/auth.ts`,
`lib/auth-client.ts`, `drizzle.config.ts`, and the route handler source at
`templates/auth/route.ts` (target `~/app/api/auth/[...all]/route.ts`). The route handler
IS NOT placed under this repo's `app/` so the template build never evaluates
`betterAuth()` (no secret in CI/build). Stack: Better Auth 1.7 + `better-auth/adapters/drizzle`
+ Drizzle ORM 0.45 + `@neondatabase/serverless` + Postgres.

S4. Auth bricks are composed from the ui-kit compound primitives: `Card`/`CardHeader`/
`CardTitle`/`CardDescription`/`CardContent`/`CardFooter` and `Field`/`FieldGroup`/
`FieldLabel`/`FieldError` plus `Input`/`Checkbox`/`Button`. No `react-hook-form`; the
project's `field.tsx` compound is the form layer.

S5. Every brick form owns its `pending` and `error` state and takes an async
`onSubmit?: (values) => void | Promise<void>`. When `onSubmit` rejects, the brick shows
`FieldError` with the thrown message (fallback: "Something went wrong. Please try again.").
A form must accept controlled props (`title`, `description`, `footer`) so it can be
dropped into any layout. Pages compose `AuthShell` + the matching form.

S6. Accessibility and interaction follow `docs/conventions.md`: labels via
`FieldLabel htmlFor` on every input, `aria-invalid`/`data-invalid` on errors, ≥44px targets
(`min-h-11`) for buttons and links, `touch-manipulation` on tap controls, no hiding via
`opacity-0`, ternaries (never `&&`) for optional rendering, safe-area padding in
`AuthShell` via `env(safe-area-inset-*, 0px)`, `min-h-dvh` (never `h-screen`).

S7. The showcase gets a live page at `app/(app)/showcase/bricks/page.tsx` using
`ShowcaseSection`/`ShowcaseDemo`, rendering each brick with a stub async `onSubmit`
(no live backend), plus a nav entry `{ href: "/showcase/bricks", label: "Bricks" }` in
`app/(app)/showcase/_components/showcase-nav.tsx`.

S8. `registry.json` declares both items and the README registry table lists them.
`auth-bricks` (`registry:block`) ships the 9 brick files (`registry:component`, targets
`@components/bricks/<file>`) with `registryDependencies: ["Aesirlvu/project-template/ui-kit"]`
and no auth dependencies. `auth-stack` (`registry:lib`) declares deps `better-auth`,
`drizzle-orm`, `@neondatabase/serverless`, devDeps `drizzle-kit`, `pg`, `@types/pg`, and
`envVars` `BETTER_AUTH_SECRET` (""), `BETTER_AUTH_URL` ("http://localhost:3000"),
`DATABASE_URL` (""). `docs/bricks.md` is added to the `docs-pack` item files.

S9. A new deterministic contract test `scripts/bricks-contract.test.mjs` (plain Node ESM,
`check(name, condition)` pattern copied from `scripts/data-grid-contract.test.mjs`) asserts:
the 9 brick files exist and start with `"use client"`; no brick imports better-auth/
drizzle/neon/`@/lib/auth*`/`@/lib/db`; `login-page` imports `auth-shell` and `login-form`;
every `Input` has a matching `htmlFor`; `registry.json` declares `auth-bricks`
(registry:block + ui-kit registryDependency) and `auth-stack` (registry:lib + better-auth
and drizzle-orm dependencies + the three envVars). It is appended to the `test` script.

S10. Explicit user requirements (verbatim): "vistas prefabricadas como bricks o templates,
asi como login-page u otro elemento reutilizable durante el proceso de scaffolding de otro
proyecto"; "asi como configs de betterAuth"; "teniendo en cuenta el carácter de template de
este proyecto, siguiendo con las convenciones arquitectonicas y de componentes compuestos";
persistence choice "Drizzle + postgres (neon) es el stack que utilizo por default".

S11. Extension brick `verify-email-form.tsx` + `verify-email-page.tsx`: a card that resends
the verification link, asking for an email only when the `email` prop is absent; owns
`pending` / `error` / `sent`; takes `onSubmit?: (values: VerifyEmailValues) => void | Promise<void>`.

S12. Extension brick `auth-providers.tsx`: renders a `providers` list (`{ id, label, icon? }`)
as outline buttons under an "Or continue with" separator; takes `onSelect: (id: string) => void | Promise<void>`
with a per-row pending state. The brick imports NO brand icons; the consumer supplies them.

## Tasks

- T1 (S3) — auth-stack source files (`lib/db/**`, `lib/auth.ts`, `lib/auth-client.ts`,
  `drizzle.config.ts`, `templates/auth/route.ts`). Route: delegated (writer B). Commit: —
- T2 (S1,S2,S4,S5,S6) — the 9 brick components. Route: delegated (writer A). Commit: —
- T3 (S7) — showcase page + nav entry. Route: inline (parent, shared files). Commit: —
- T4 (S8) — registry.json items + README table + docs-pack file. Route: inline (parent). Commit: —
- T5 (S9) — contract test file (writer A) + `package.json` test wiring (parent). Commit: —
- T6 (all) — typecheck/lint/build/test + registry validate. Route: inline (parent). Commit: —
- T7 (S11,S12) — 3 extension bricks (`verify-email-form`, `verify-email-page`,
  `auth-providers`) + registry/showcase/docs/README/contract-test wiring. Route: inline
  (parent). Commit: —
- T8 (S11,S12) — re-run typecheck/lint/build/test + registry validate. Route: inline (parent).
  Commit: —

## Log

L1 (user, verbatim): "para este proyecto, tambien necesito que implementemos vistas
prefabricadas como bricks o templates, asi como login-page u otro elemento reutilizable
durante el proceso de scaffolding de otro proyecto. asi como configs de betterAuth, etc.
pero teniendo en cuenta el carácter de template de este proyecto, siguiendo con las
convenciones arquitectonicas y de componentes compuestos."

L2 (user answer, verbatim): "Drizzle + postgres (neon) es el stack que utilizo por default".

L3 (decision): bricks are presentational and stack-agnostic; auth wiring lives only in the
optional `auth-stack` item, mirroring `ai-elements` vs `ai-stack`. Auth brick pages consume
`onSubmit`; docs show the `authClient.signIn.email(...)` glue.

L4 (decision): the auth route handler source is kept in `templates/auth/route.ts` and mapped
to `~/app/api/auth/[...all]/route.ts`, so this template's `next build` never evaluates
`betterAuth()` without `BETTER_AUTH_SECRET`.

L5 (decision): brick v1 is split into `auth-shell` + 4 forms + 4 thin pages to keep full
composability (forms reusable on their own; pages = shell + form + links).

L6 (environment): `better-auth`, `drizzle-orm`, `@neondatabase/serverless` added to repo
dependencies; `drizzle-kit`, `pg`, `@types/pg` to devDependencies so the stack files
typecheck in this repo. `npm run build` never bundles them (nothing under `app/` imports them).

L7 (user, verbatim): "si, verify-email y auth-providers". Adds the two extension bricks
(S11/S12); same presentational contract, wired through `onSubmit` / `onSelect`.
