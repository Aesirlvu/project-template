# registry-layers — layered, predictable shadcn registry

Objective: restructure `registry.json` into a layered, modular, non-destructive item graph so a consumer can install exactly the slice it needs (from a single lib to a whole stack) without pulling the theme surface or overwriting unrelated files.

Branch: `feat/registry-layers` (off `feat/auth-bricks`). Delivery: work-unit commits, ask-on-risk. Test runner: `npm test` + `npx shadcn@latest registry validate ./registry.json`.

## Specs

- **S1 — Layered graph.** The registry is a DAG: `lib-core` → `theme` (leaf, never a dependency) and `lib-core` → `ui-*` → feature items. No item may declare `registryDependencies` pointing at `theme` (or the deleted `base-setup`). `registry:base` is never a dependency.
- **S2 — No destructive dependency.** Installing any component/feature item must never write `~/app/globals.css`, `~/postcss.config.mjs` or inject `cssVars`. Only installing `theme` does that.
- **S3 — No overlapping targets.** Across all items, no two items write the same `target` path. In particular `app-shell` and `mobile-shell` must not both write shell shared files.
- **S4 — Modular ui.** The former 65-file `ui-kit` monolith is split into `ui-core` + 5 families with zero family→family edges; every family depends only on `[lib-core, ui-core]`.
- **S5 — Configs separated from code.** `auth-stack` is split into `db-stack` (DB client, schema, drizzle config, `DATABASE_URL`) and `auth-stack` (auth server/client, route handler, `BETTER_AUTH_SECRET`/`BETTER_AUTH_URL`, depends on `db-stack`).
- **S6 — Sources unchanged.** No `components/**`, `lib/**`, `hooks/**`, `app/**` source file moves or renames; only the item grouping in `registry.json` changes.
- **S7 — Validate.** `npx shadcn@latest registry validate ./registry.json` passes.
- **S8 — Contract test.** `scripts/registry-contract.test.mjs` (plain Node ESM, wired into `npm test`) asserts: no duplicate targets; no `registryDependencies` entry names `theme` or `base-setup`; every declared source `path` exists; item names follow the layer convention.
- **S9 — Offline install.** `scripts/install-item.mjs` builds all items to a temp dir, resolves the same-repo `registryDependencies` closure locally (strips cross-repo addresses), and `shadcn add`s the closure in one command; `--dry-run` supported.
- **S10 — Docs.** `README.md`, `docs/architecture.md` and `docs/conventions.md` (registry section) describe the layers, the naming convention and the install ergonomics; `docs/registry.md` added to the `docs-pack` item.
- **S11 — User requirement (verbatim).** "split completo con sub agentes contextualizados en la tarea, atomico y preciso YAGNI Y KISS".

### Target item graph (exact)

**lib-core** (registry:lib) — deps `cn@^0.5.2`, `tailwind-compose@^1.1.1`
- `lib/utils.ts` → `@lib/utils.ts`
- `lib/tailwind-compose.ts` → `@lib/tailwind-compose.ts`
- `lib/compose-raw.ts` → `@lib/compose-raw.ts`

**theme** (registry:base) — deps `next-themes@^0.4.6`, `shadcn@^4.23.0`, `tw-animate-css@^1.4.0`; devDeps `@tailwindcss/postcss@^4`, `tailwindcss@^4`; keep `extends: "none"`, `style: "base-sera"`, `iconLibrary: "tabler"`, `baseColor: "zinc"`, `theme: "zinc"`, `cssVars.theme` fonts
- `app/globals.css` (registry:style) → `~/app/globals.css`
- `components/theme-provider.tsx` (registry:component) → `@components/theme-provider.tsx`
- `postcss.config.mjs` (registry:file) → `~/postcss.config.mjs`

**ui-core** (registry:block) — deps (full union) `@shadcn/react@^0.3.1`, `class-variance-authority@^0.7.1`, `cmdk@^1.1.1`, `date-fns@^4.4.0`, `embla-carousel-react@^8.6.0`, `input-otp@^1.5.0`, `react-day-picker@^10.0.2`, `react-resizable-panels@^4.21.0`, `recharts@^3.8.0`, `shiki@^4.6.0`, `@base-ui/react@^1.9.0`, `@tabler/icons-react@^3.51.0`; registryDeps `[Aesirlvu/project-template/lib-core]`
- 15 hubs → `@ui/<name>.tsx`: button, button-group, toggle, toggle-group, separator, input, textarea, label, input-group, dialog, sheet, skeleton, tooltip, collapsible, dropdown-menu
- `hooks/use-mobile.ts` → `@hooks/use-mobile.ts`
- `hooks/use-highlighted-code.ts` → `@hooks/use-highlighted-code.ts`
- `lib/highlighter.tsx` → `@lib/highlighter.tsx`

**ui-forms** (registry:block) — registryDeps `[lib-core, ui-core]`; no deps
- `@ui/<name>.tsx`: field, checkbox, radio-group, switch, select, native-select, input-otp, calendar, combobox, slider, questionnaire

**ui-overlays** (registry:block) — registryDeps `[lib-core, ui-core]`; no deps
- `@ui/<name>.tsx`: alert-dialog, drawer, popover, hover-card, context-menu, command

**ui-navigation** (registry:block) — registryDeps `[lib-core, ui-core]`; no deps
- `@ui/<name>.tsx`: breadcrumb, navigation-menu, menubar, pagination, tabs, sidebar, direction

**ui-data-display** (registry:block) — registryDeps `[lib-core, ui-core]`; no deps
- `@ui/<name>.tsx`: accordion, aspect-ratio, attachment, avatar, badge, bubble, card, carousel, chart, code-block, empty, item, kbd, marker, message, message-scroller, progress, resizable, scroll-area, table, trace

**ui-feedback** (registry:block) — registryDeps `[lib-core, ui-core]`; no deps
- `@ui/<name>.tsx`: alert, toast, spinner

**shell-core** (registry:block) — registryDeps `[lib-core]`; no deps
- `@components/shell/types.ts`, `nav-link.tsx`, `sidebar-nav.tsx`

**app-shell** (registry:block) — registryDeps `[lib-core, shell-core]` (remove base-setup)
- `@components/shell/app-sidebar.tsx`, `app-topbar.tsx`, `app-shell.tsx`

**mobile-shell** (registry:block) — registryDeps `[lib-core, shell-core]` (remove base-setup)
- `@components/shell/mobile-nav.tsx`, `mobile-tab-bar.tsx`, `mobile-shell.tsx`

**db-stack** (registry:lib) — deps `@neondatabase/serverless@^1.2.2`, `drizzle-orm@^0.45.4`; devDeps `drizzle-kit@^0.31.11`, `pg@^8.23.1`, `@types/pg@^8.15.5`; envVars `DATABASE_URL: ""`
- `@lib/db/index.ts`, `@lib/db/schema/auth.ts`, `~/drizzle.config.ts`

**auth-stack** (registry:lib) — deps `better-auth@^1.7.29`; registryDeps `[Aesirlvu/project-template/db-stack]`; envVars `BETTER_AUTH_SECRET: ""`, `BETTER_AUTH_URL: "http://localhost:3000"`
- `@lib/auth.ts`, `@lib/auth-client.ts`, `templates/auth/route.ts` → `~/app/api/auth/[...all]/route.ts`

**Unchanged in shape (recompute deps only):** `ai-stack`, `docs-pack` (+ add `docs/registry.md`), `agent-skills`, `add-deps`, `dashboard-layout`, and `auth-bricks` (→ `[lib-core, ui-core, ui-forms, ui-data-display]`), `ai-elements` and `ui-primitives` (→ recompute from their real ui imports).
**Deleted:** `base-setup`, `ui-kit`.

Naming convention for new items: `lib-*` (framework-agnostic libs), `theme` (design-system surface), `ui-*` (primitive families), `shell-*` (app chrome), `*-stack`/`stack-*` (optional config stacks), `docs-*` (documentation packs). Existing single-purpose item names are kept (YAGNI).

## Tasks

- T1 — Write this feature doc + mirror. (inline, parent)
- T2 — Restructure `registry.json` to the graph above. (delegated writer, single-owner file)
- T3 — Docs: README registry table + `docs/architecture.md` + `docs/conventions.md` + new `docs/registry.md`; add `docs/registry.md` to `docs-pack`. (inline, parent)
- T4 — `scripts/registry-contract.test.mjs` + wire into `package.json` `test`. (inline, parent)
- T5 — `scripts/install-item.mjs`. (inline, parent)
- T6 — Verify: `registry validate`, `npm test`, `tsc`, `eslint`, `build`, scratch-consumer install of `ui-forms` + `auth-bricks` + `theme`. (inline, parent)

## Log

- L1 (user, verbatim): "split completo con sub agentes contextualizados en la tarea, atomico y preciso YAGNI Y KISS"
- L2 (user, verbatim): "ok, teniendo en cuenta estas observaciones, me gustaría que analices el project-template desde un enfoque práctico y eficiente buscando reducir las imcopatibilidades y overwriting destructivos, para implementar una estructura predecible, asi tambien contar con la capacidad modular de instalacion de ciertos elementos, desde componentes hasta configuraciones"
- L3 (decision): registry.json-only restructure; no source file moves (S6). The 33 intra-ui-kit import edges all target 15 hub files, so the ui split yields zero family→family edges (verified by grep).
- L4 (decision): `theme` stays `registry:base` (proven to carry `cssVars`); nothing depends on it. `grid`/family split keeps the full dependency union on `ui-core` so families inherit deps and cannot miss one (KISS).
- L5 (decision): item renames limited to newly-split items; existing names kept to avoid churn and broken references (YAGNI).
