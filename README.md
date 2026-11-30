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

| Item | Type | What it installs |
| --- | --- | --- |
| `base-setup` | `registry:base` | Design system base: CSS variables, theme provider, Button component, utilities, and the base dependencies |
| `ui-kit` | `registry:block` | The full shadcn/ui component set (63 components) plus its hooks and utilities, with internal variants migrated to `tailwind-compose` (requires `base-setup`) |
| `ai-elements` | `registry:block` | The 21 AI Elements patterns from shadcn/ui (chat, reasoning, tool, task, sources, prompt input and more) rebuilt on this project's UI kit, with Tabler icons (requires `ui-kit`) |
| `ai-stack` | `registry:lib` | Optional AI SDK 7 integration through the Vercel AI Gateway: shared provider, streaming helper, and environment variables |
| `add-deps` | `registry:file` | `scripts/add-deps.mjs`, a script to add your own dependencies on top of the base setup |
| `docs-pack` | `registry:file` | `docs/architecture.md`, `docs/conventions.md`, `docs/ARCHITECTURE.md`, `docs/bricks.md`, and `AGENTS.md` |
| `app-shell` | `registry:block` | Desktop shell: sidebar, topbar, nav primitives (requires `base-setup`) |
| `mobile-shell` | `registry:block` | Mobile-first shell: drawer menu and bottom tab bar with safe-area handling (requires `base-setup`) |
| `dashboard-layout` | `registry:page` | `app/(app)/layout.tsx` with the viewport configuration for edge-to-edge mobile rendering |
| `agent-skills` | `registry:item` | Agent skill packs under `skills/` for registry authoring and shell construction |
| `auth-bricks` | `registry:block` | Prefabricated auth views — auth shell, login/signup/forgot/reset forms and pages — built on the ui-kit (requires `ui-kit`) |
| `auth-stack` | `registry:lib` | Optional Better Auth + Drizzle ORM + Neon (Postgres) integration: server/client auth, Drizzle schema, database client, and route handler |

## Usage

### In an existing project

The project needs a `tsconfig.json` and a `components.json` with aliases for
`components`, `ui`, `lib`, and `hooks`.

```bash
# base design system + dependencies
npx shadcn@latest add Aesirlvu/project-template/base-setup

# the full component set (63 components)
npx shadcn@latest add Aesirlvu/project-template/ui-kit

# the AI Elements patterns (chat, reasoning, tool, task, ...)
npx shadcn@latest add Aesirlvu/project-template/ai-elements

# desktop and/or mobile application chrome
npx shadcn@latest add Aesirlvu/project-template/app-shell
npx shadcn@latest add Aesirlvu/project-template/mobile-shell

# documentation and agent instructions
npx shadcn@latest add Aesirlvu/project-template/docs-pack

# route-group layout with mobile viewport settings
npx shadcn@latest add Aesirlvu/project-template/dashboard-layout

# AI integration, only when the project needs it
npx shadcn@latest add Aesirlvu/project-template/ai-stack

# prefabricated authentication views (presentational)
npx shadcn@latest add Aesirlvu/project-template/auth-bricks

# optional Better Auth + Drizzle + Neon wiring for those views
npx shadcn@latest add Aesirlvu/project-template/auth-stack
```

Item dependencies are merged into your `package.json`, so your existing
scripts, versions, and dependencies are preserved. Existing files are skipped
rather than overwritten; add `--overwrite` to replace them.

> If you already run `npx shadcn@latest add --all`, skip the `ui-kit` item.
> That command installs the official shadcn registry and, with `--overwrite`,
> silently reverts the primitives in this registry back to
> `class-variance-authority`.

Set `AI_GATEWAY_API_KEY` in your environment to call hosted models. See the
[AI Gateway documentation](https://vercel.com/docs/ai-gateway) for keys and
model IDs.

### AI Elements

The `ai-elements` item installs the 21 AI Elements patterns documented at
[ui.shadcn.com/docs/ai-elements](https://ui.shadcn.com/docs/ai-elements),
rebuilt on top of this project's UI kit.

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
  that ship with the `ui-kit`.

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

`auth-stack` is the optional Better Auth + Drizzle + Neon wiring that pairs with them:

```bash
npx shadcn@latest add Aesirlvu/project-template/auth-stack
```

It installs `lib/auth.ts`, `lib/auth-client.ts`, `lib/db/index.ts`,
`lib/db/schema/auth.ts`, `drizzle.config.ts`, and the route handler at
`app/api/auth/[...all]/route.ts`. Set `DATABASE_URL`, `BETTER_AUTH_SECRET`
(`openssl rand -base64 32`) and `BETTER_AUTH_URL`, then run:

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
npx shadcn@latest view Aesirlvu/project-template/base-setup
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
2. Add an entry to `items` in `registry.json`:

```json
{
  "name": "my-item",
  "type": "registry:block",
  "title": "My item",
  "description": "What it installs.",
  "author": "Aesirlvu <https://github.com/Aesirlvu>",
  "registryDependencies": ["Aesirlvu/project-template/base-setup"],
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
- Reference other items with the fully qualified `owner/repo/item` form.
- Declare dependencies in `dependencies` / `devDependencies`. Never put
  `package.json` in `files[]`: that is an overwrite, not a merge.

3. Validate and publish:

```bash
npx shadcn@latest registry validate ./registry.json
git push
```

## Development

```bash
npm run dev        # start the dev server
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run format     # Prettier
npm test           # carousel state + class parity against upstream shadcn
```
