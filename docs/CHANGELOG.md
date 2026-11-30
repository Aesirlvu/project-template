# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Layered registry: `lib-core`, `theme`, the `ui-*` families, `shell-core`, and the `*-stack` items replace the `base-setup`/`ui-kit` monolith so installs are non-destructive.
- View bricks in `components/bricks` (`login`, `signup`, `forgot-password`, `reset-password`, `verify-email`, `auth-providers`) plus the optional `db-stack`, `auth-stack`, and `ai-stack` items.
- Offline registry installer `scripts/install-item.mjs`.
- Contract tests `scripts/registry-contract.test.mjs` and `scripts/docs-contract.test.mjs`.
- Documentation versioning: per-document version headers, `docs/README.md`, and this changelog.

### Changed

- Bricks author their class lists with the `compose` pattern from `@/lib/utils` instead of
  plain `cn(...)` merges; `scripts/bricks-contract.test.mjs` enforces the style.

## [0.0.1]

### Added

- Initial Next.js 16 + shadcn/ui template with the base component set and the shadcn registry.
