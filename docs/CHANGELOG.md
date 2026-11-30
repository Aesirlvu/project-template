# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Layered registry: `lib-core`, `theme`, the `ui-*` families, `shell-core`, and the `*-stack` items replace the `base-setup`/`ui-kit` monolith so installs are non-destructive.
- View bricks in `components/bricks` (`login`, `signup`, `forgot-password`, `reset-password`, `verify-email`, `auth-providers`) plus the optional `db-stack`, `auth-stack`, and `ai-stack` items.
- Offline registry installer `scripts/install-item.mjs`, with `--overwrite` and `--no-deps` for
  updating an already-installed item without rewriting the consumer's other layers.
- Contract tests `scripts/registry-contract.test.mjs` and `scripts/docs-contract.test.mjs`.
- Documentation versioning: per-document version headers, `docs/README.md`, and this changelog.

### Changed

- Bricks author their class lists with the `compose` pattern from `@/lib/utils` instead of
  plain `cn(...)` merges; `scripts/bricks-contract.test.mjs` enforces the style.
- `scripts/carousel-state.test.mjs` now asserts that its simulation still matches the
  expressions in `components/ui/carousel.tsx`, and uses English check labels.
- `scripts/registry-contract.test.mjs` also checks that every item declares an author, that
  `registry:file`/`registry:page` entries declare a target, that no unexpected item exists,
  that markdown sources are typed `registry:file`, and that `README.md` lists every item and
  the `ui-primitives` install command. `scripts/docs-contract.test.mjs` checks that every
  index link resolves and that every document on disk is indexed.

### Fixed

- The class-parity check no longer needs the network: `.registry-cache/` is committed, so a
  fresh clone and CI can run `npm test` offline.
- Stale item names (`ui-kit`, `base-setup`) removed from the showcase, `docs/bricks.md`, the
  installer header, and the registry-authoring skill examples.
- `README.md`: `skeleton` is listed under `ui-core`, the `docs-pack` row lists
  `docs/ai-elements-icons.md`, the `agent-skills` row matches the shipped packs, and the Usage
  block documents `ui-primitives`.
- `components/primitives/data-grid.spec.md` is declared as a `registry:file`, not a component.
- `docs/architecture.md` and `skills/tailwind-compose-patterns/SKILL.md` name the real test
  scripts (`class-parity.mjs`, `carousel-state.test.mjs`).
- `docs/conventions.md` component rules state the compose-first policy instead of contradicting
  the class-composition section.
- `docs/bricks.md` clarifies that `auth-stack` pulls `db-stack` for the Drizzle client and schema.
- `scripts/add-deps.mjs` drops a dead ternary branch.

## [0.0.1]

### Added

- Initial Next.js 16 + shadcn/ui template with the base component set and the shadcn registry.
