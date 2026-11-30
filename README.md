# project-template

A Next.js + shadcn/ui template published as a [shadcn GitHub
Registry](https://ui.shadcn.com/docs/registry). It serves two purposes:

1. **A template** — clone it to start a new project from a consistent baseline.
2. **A registry** — pull individual pieces into any existing project with
   `npx shadcn@latest add`.

## Stack

- Next.js 16 with App Router and Turbopack
- React 19
- Tailwind CSS 4 with CSS variables
- shadcn/ui (Base UI style, Tabler icons, Zinc base color) — 63 components
- `tailwind-compose` for variant-aware class composition
- TypeScript 5, ESLint 9, Prettier 3

## Registry items

The items form a layered DAG so installs stay predictable and non-destructive:
installing a component never overwrites your theme, and no two items write the
same file. See [`docs/registry.md`](docs/registry.md) for the rules.

| Item | Type | What it installs |
| --- | --- | --- |
| `lib-core` | `registry:lib` | `lib/utils.ts`, `lib/tailwind-compose.ts`, `lib/compose-raw.ts` plus `cn` and `tailwind-compose` |
| `theme` | `registry:base` | The design-system surface: `app/globals.css` (CSS variables), `components/theme-provider.tsx`, `postcss.config.mjs`. Instantiate once; nothing depends on it |
| `ui-core` | `registry:block` | The 15 shared primitives (button, input, textarea, label, separator, dialog, sheet, tooltip, dropdown-menu, skeleton, …) plus `use-mobile`, `use-highlighted-code` and the highlighter |
| `ui-forms` | `registry:block` | Form primitives: field, checkbox, radio-group, switch, select, native-select, input-otp, calendar, combobox, slider, questionnaire |
| `ui-overlays` | `registry:block` | alert-dialog, drawer, popover, hover-card, context-menu, command |
| `ui-navigation` | `registry:block` | breadcrumb, navigation-menu, menubar, pagination, tabs, sidebar, direction |
| `ui-data-display` | `registry:block` | card, table, chart, accordion, avatar, badge, carousel, code-block, item, kbd, progress, … |
| `ui-feedback` | `registry:block` | alert, toast, spinner |
| `ai-elements` | `registry:block` | The 21 AI Elements patterns from shadcn/ui (chat, reasoning, tool, task, sources, prompt input and more) rebuilt on this project's primitives, with Tabler icons |
| `ai-stack` | `registry:lib` | Optional AI SDK 7 integration through the Vercel AI Gateway: shared provider, streaming helper, and environment variables |
| `shell-core` | `registry:block` | Shared shell primitives: nav types, `nav-link`, `sidebar-nav` |
| `app-shell` | `registry:block` | Desktop shell: sidebar, topbar, app shell |
| `mobile-shell` | `registry:block` | Mobile-first shell: drawer menu and bottom tab bar with safe-area handling |
| `auth-bricks` | `registry:block` | Prefabricated auth views — auth shell, login/signup/forgot/reset/verify forms, social providers and pages |
| `ui-primitives` | `registry:block` | The composed primitives (`rating`, `segmented-control`, `tree`) and the data-grid primitive |
| `db-stack` | `registry:lib` | Optional Drizzle ORM + Neon (Postgres): database client, Drizzle schema, and `drizzle.config.ts` |
| `auth-stack` | `registry:lib` | Optional Better Auth wiring: server/client auth and the route handler (requires `db-stack`) |
| `dashboard-layout` | `registry:page` | `app/(app)/layout.tsx` with the viewport configuration for edge-to-edge mobile rendering |
| `docs-pack` | `registry:file` | `docs/architecture.md`, `docs/conventions.md`, `docs/registry.md`, `docs/README.md`, `docs/CHANGELOG.md`, `docs/ARCHITECTURE.md`, `docs/bricks.md`, `docs/ai-elements-icons.md`, and `AGENTS.md` |
| `agent-skills` | `registry:item` | Agent skill packs under `skills/` for registry authoring, app-shell construction, class composition, and shadcn + ui-sdk composition |
| `add-deps` | `registry:file` | `scripts/add-deps.mjs`, a script to add your own dependencies on top of the base setup |

## Usage

### In an existing project

The project needs a `tsconfig.json` and a `components.json` with aliases for
`components`, `ui`, `lib`, and `hooks`.

```bash
# shared utilities (pulled automatically by the component families)
npx shadcn@latest add Aesirlvu/project-template/lib-core

# the design-system surface — CSS variables, theme provider, postcss config
npx shadcn@latest add Aesirlvu/project-template/theme

# shared primitives (required by every component family)
npx shadcn@latest add Aesirlvu/project-template/ui-core

# the component families you need
npx shadcn@latest add Aesirlvu/project-template/ui-forms
npx shadcn@latest add Aesirlvu/project-template/ui-overlays
npx shadcn@latest add Aesirlvu/project-template/ui-navigation
npx shadcn@latest add Aesirlvu/project-template/ui-data-display
npx shadcn@latest add Aesirlvu/project-template/ui-feedback

# the AI Elements patterns (chat, reasoning, tool, task, ...)
npx shadcn@latest add Aesirlvu/project-template/ai-elements

# desktop and/or mobile application chrome
npx shadcn@latest add Aesirlvu/project-template/app-shell
npx shadcn@latest add Aesirlvu/project-template/mobile-shell

# prefabricated authentication views (presentational)
npx shadcn@latest add Aesirlvu/project-template/auth-bricks

# composed primitives (rating, segmented control, tree) and the data-grid
npx shadcn@latest add Aesirlvu/project-template/ui-primitives

# docs, route layout, agent skills, helper script
npx shadcn@latest add Aesirlvu/project-template/docs-pack
npx shadcn@latest add Aesirlvu/project-template/dashboard-layout
npx shadcn@latest add Aesirlvu/project-template/agent-skills
npx shadcn@latest add Aesirlvu/project-template/add-deps

# optional config stacks, only when the project needs them
npx shadcn@latest add Aesirlvu/project-template/db-stack
npx shadcn@latest add Aesirlvu/project-template/auth-stack
npx shadcn@latest add Aesirlvu/project-template/ai-stack
```

Item dependencies are merged into your `package.json`, so your existing
scripts, versions, and dependencies are preserved. Existing files are skipped
rather than overwritten; add `--overwrite` to replace them.

> **Never point a `registryDependencies` entry at `theme`.** It owns
> `app/globals.css` and the CSS variables; wiring it into a component would
> overwrite your design system. No shipped item does.

Set `AI_GATEWAY_API_KEY` in your environment to call hosted models. See the
[AI Gateway documentation](https://vercel.com/docs/ai-gateway) for keys and
model IDs.

### Installing unpublished items (offline)

Newer items are not pushed to GitHub yet, and resolving an item's
`registryDependencies` over the network can pull a destructive closure. Use the
wrapper, which builds the items locally, walks the same-repo dependency
closure, strips the cross-repo addresses, and installs the closure in one
command:

```bash
node scripts/install-item.mjs ui-forms --cwd ../my-app --dry-run
node scripts/install-item.mjs auth-bricks --cwd ../my-app
```

Always dry-run first when installing into a project that already has a ui kit.

### AI Elements

The `ai-elements` item installs the 21 AI Elements patterns documented at
[ui.shadcn.com/docs/ai-elements](https://ui.shadcn.com/docs/ai-elements),
rebuilt on top of this project's primitives.

```bash
npx shadcn@latest add Aesirlvu/project-template/ai-elements
```

It installs the patterns under `components/ai-elements/` plus three shared
modules that upstream keeps private to its own app:

| Module | Exports |
| --- | --- |
| `@/lib/ai` | `getMessageText`, plus a re-export of `@shadcn/helpers/ai-sdk` |
| `@/lib/message-animations` | `ANIMATIONS`, `MESSAGE_ANIMATIONS` |
| `@/components/markdown` | `Markdown`, a `react-markdown` renderer wired to this project's `CodeBlock` |

Two deliberate differences from the upstream docs:

- **Icons are Tabler, not Lucide.** This project uses `@tabler/icons-react`.
  The full mapping lives in [`docs/ai-elements-icons.md`](docs/ai-elements-icons.md).
- **No `streamdown`.** Markdown rendering goes through `react-markdown` and
  `remark-gfm`, reusing the `CodeBlock` component and the syntax highlighter
  that ship with the primitives.

### View bricks and authentication

`auth-bricks` ships presentational auth views under `components/bricks/`:

| Brick | What it renders |
| --- | --- |
| `auth-shell` | Centered, safe-area-aware page frame with an optional title, description, and footer |
| `login-form`, `signup-form`, `forgot-password-form`, `reset-password-form`, `verify-email-form` | The form card; each owns its `pending` / `error` state |
| `auth-providers` | Social sign-in buttons driven by a `providers` list and an async `onSelect` |
| `login-page`, `signup-page`, `forgot-password-page`, `reset-password-page`, `verify-email-page` | `auth-shell` + its form + cross-links |

Bricks are stack-agnostic: they never import an auth client. Each form takes a single
async `onSubmit`:

```tsx
import { LoginPage } from "@/components/bricks/login-page"
import { authClient } from "@/lib/auth-client"

export default function Page() {
  return (
    <LoginPage
      onSubmit={async ({ email, password, rememberMe }) => {
        await authClient.signIn.email({ email, password, rememberMe })
      }}
    />
  )
}
```

The optional wiring is split into two stacks. `db-stack` owns the database, and
`auth-stack` owns Better Auth on top of it:

```bash
npx shadcn@latest add Aesirlvu/project-template/db-stack
npx shadcn@latest add Aesirlvu/project-template/auth-stack
```

- `db-stack` installs `lib/db/index.ts`, `lib/db/schema/auth.ts`, and
  `drizzle.config.ts`.
- `auth-stack` installs `lib/auth.ts`, `lib/auth-client.ts`, and the route
  handler at `app/api/auth/[...all]/route.ts`.

Set `DATABASE_URL`, `BETTER_AUTH_SECRET` (`openssl rand -base64 32`) and
`BETTER_AUTH_URL`, then run:

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

See [`docs/bricks.md`](docs/bricks.md) for the full convention.

### Adding your own dependencies

```bash
npx shadcn@latest add Aesirlvu/project-template/add-deps
node scripts/add-deps.mjs zustand@^5.0.15
node scripts/add-deps.mjs --dev vitest@^4.1.11
node scripts/add-deps.mjs --list
```

### Composing class variants

`tailwind-compose` powers the variant definitions. Two entry points exist:

| Module | Merge | Used by |
| --- | --- | --- |
| `@/lib/utils` | Every result goes through `cn` | Application code |
| `@/lib/compose-raw` | No merge | The shadcn primitives, so their classes stay identical to the official implementation |

```tsx
import { compose } from "@/lib/utils"

const Button = compose.a<{ $active: boolean }>((conditional) => [
  "inline-flex items-center rounded-md px-3 py-2 text-sm",
  conditional(["bg-primary text-primary-foreground"], ({ $active }) => $active === true),
  conditional(["bg-muted text-muted-foreground"], ({ $active }) => $active !== true),
])
```

Two rules matter:

- Conditions return a strict `boolean`. Write `active === true`, never
  `active`, because the prop may be optional.
- State props are prefixed with `$` (`$active`, `$item`). `compose` consumes
  them to evaluate the conditions and strips them from the rendered element. A
  plain prop such as `item` leaks into the DOM as `item="[object Object]"`.

In the primitives, merge the consumer's `className` once, after computing the
composed classes:

```tsx
className={composeClasses(AlertBase.toClass({ $variant: variant }), className)}
```

Primitives that expose a public `xxxVariants` helper keep
`class-variance-authority`, because consumers depend on that export.

### Listing the registry

```bash
npx shadcn@latest list Aesirlvu/project-template
npx shadcn@latest view Aesirlvu/project-template/lib-core
```

### As a template

```bash
git clone https://github.com/Aesirlvu/project-template.git my-project
cd my-project
npm install
npm run dev
```

## Adding an item to the registry

1. Create the source files in the repository. Registry source paths cannot
   start with a dot, so keep dotfile sources in a plain directory and map them
   to a dotfile target (`claude/CLAUDE.md` → `~/CLAUDE.md`).
2. Pick the layer and prefix (`lib-*`, `theme`, `ui-*`, `shell-*`, `*-stack`,
   `docs-*`), then add an entry to `items` in `registry.json`:

```json
{
  "name": "my-item",
  "type": "registry:block",
  "title": "My item",
  "description": "What it installs.",
  "author": "Aesirlvu <https://github.com/Aesirlvu>",
  "registryDependencies": ["Aesirlvu/project-template/lib-core"],
  "files": [
    {
      "path": "components/my-item/my-item.tsx",
      "type": "registry:component",
      "target": "@components/my-item/my-item.tsx"
    }
  ]
}
```

- `registry:file` and `registry:page` items require a `target`.
- Targets accept `~/` for the project root and `@components/`, `@ui/`,
  `@lib/`, `@hooks/` placeholders resolved against the consumer's aliases.
- Reference other items with the fully qualified `owner/repo/item` form. Never
  point a `registryDependencies` entry at `theme` or a deleted `base-setup`.
- Declare dependencies in `dependencies` / `devDependencies`. Never put
  `package.json` in `files[]`: that is an overwrite, not a merge.

3. Validate and publish:

```bash
npx shadcn@latest registry validate ./registry.json
npm test
git push
```

## Development

```bash
npm run dev        # start the dev server
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run format     # Prettier
npm test           # component contracts, class parity, and registry shape
```
