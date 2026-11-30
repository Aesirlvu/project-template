# Registry layers

> Version 0.0.1 · Updated 2026-11-30

This repository is both a runnable app and a [shadcn registry](https://ui.shadcn.com/docs/registry). `registry.json` at the repo root is the source of truth. This document describes how the items are layered so installs stay **predictable** and **non-destructive**.

## The problem this solves

Installing one component used to pull `ui-kit`, whose dependency `base-setup` carried the whole design system — including `app/globals.css` and its CSS variables. A consumer that already had its own theme would see **destructive overwrites** of `components/ui/*` and injected CSS variables.

## Rules

1. **Layers form a DAG.** Nothing depends on `theme`. `registry:base` items are never a dependency of another item.
2. **Components never touch the theme surface.** Only the `theme` item writes `app/globals.css`, `postcss.config.mjs` and injects `cssVars`.
3. **No overlapping targets.** No two items declare the same `target` path.
4. **Modular ui.** Component families depend only on `lib-core` + `ui-core`; they never depend on each other.
5. **Configs are leaves.** Optional stacks (`db-stack`, `auth-stack`, `ai-stack`) depend only on `lib-core` or another stack, never on components.
6. **Precise dependencies.** An item declares exactly the npm packages its files import.

## Layers

| Layer | Items | Depends on |
| --- | --- | --- |
| Lib | `lib-core` | — |
| Theme (leaf) | `theme` | — |
| UI | `ui-core`, `ui-forms`, `ui-overlays`, `ui-navigation`, `ui-data-display`, `ui-feedback` | `lib-core`, `ui-core` |
| Shell | `shell-core`, `app-shell`, `mobile-shell` | `lib-core`, `shell-core` |
| Features | `auth-bricks`, `ui-primitives`, `ai-elements` | `lib-core` + the ui families they import |
| Stacks | `db-stack`, `auth-stack`, `ai-stack` | `lib-core` / another stack |
| Wiring | `dashboard-layout` | — |
| Docs & tools | `docs-pack`, `agent-skills`, `add-deps` | — |

## Naming convention

- `lib-*` — framework-agnostic libraries.
- `theme` — the design-system surface (tokens, globals, provider).
- `ui-*` — primitive families.
- `shell-*` — app chrome.
- `*-stack` — optional, self-contained config stacks.
- `docs-*` — documentation packs.

Use these prefixes for new items so the layer is obvious from the address.

## Installing an item (offline)

Because newer items are not published, `shadcn add owner/repo/item` cannot resolve them, and resolving an old item's `registryDependencies` would pull the destructive legacy closure. Use the wrapper instead — it builds the items locally, walks the same-repo dependency closure, strips the cross-repo addresses, and installs the closure in one command:

```bash
node scripts/install-item.mjs <item> --cwd <consumer-dir> [--dry-run] [--overwrite] [--no-deps]
```

Flags:

- `--dry-run` — print the plan (files, dependencies, and what would be replaced) without writing.
- `--overwrite` — replace files that already exist. Without it shadcn prompts per file and defaults to "no", which stalls a non-interactive run and writes nothing.
- `--no-deps` — install only `<item>`, skipping its same-repo dependency closure. Use it to update an item in a consumer that already has the dependency layers and must not have them rewritten.

Always dry-run first when installing into a project that already has a ui kit.

### Updating an already-installed item

shadcn never replaces an existing file by itself: without `--overwrite` it asks per file and defaults to keeping it. To refresh a single item without touching any other layer:

```bash
node scripts/install-item.mjs auth-bricks --no-deps --overwrite --cwd <consumer-dir> --dry-run
```

## Portability notes

- The `theme` item ships `app/globals.css` at `~/app/globals.css`, matching this template's non-`src` app directory. The CSS variables it declares are injected into the CSS file named in the consumer's `components.json` (`tailwind.css`), so that file must already exist — `shadcn init` creates it. In a `src/`-based consumer, create `src/app/globals.css` before installing `theme`, and place the shipped tokens under `src/app/` yourself.
- Config stacks (`db-stack`, `auth-stack`, `ai-stack`) only add their own files; they never touch the theme surface.

## Adding an item

1. Pick the layer and the prefix.
2. Probe its real imports: dependencies live in `dependencies`/`devDependencies` (never a `package.json` file entry).
3. Point `registryDependencies` at the exact items it needs, using the full `owner/repo/item` address.
4. Never point a `registryDependencies` entry at `theme` or `base-setup`.
5. Run `npx shadcn@latest registry validate ./registry.json` and `npm test`.
