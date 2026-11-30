# Bricks

> Version 0.0.1 · Updated 2026-11-30

Bricks are prefabricated views you can drop into a new project while scaffolding. They
follow this template's separation between presentation and optional stacks:

- **Presentation** — bricks compose the registry primitives (`Card`, `Field`, `Input`,
  `Button`, `Checkbox`) and own only their own local state. They never import a backend, a
  database client, or an auth library.
- **Stack** — the wiring lives in an optional `registry:lib` item (`auth-stack`), exactly
  like `ai-elements` (presentation) versus `ai-stack` (provider wiring).

## The contract

A brick is a client component under `components/bricks/` that:

1. Starts with `"use client"` and exports its props type.
2. Imports UI from `@/components/ui/*`, `compose` from `@/lib/utils`, and links from
   `next/link`. It does not import `better-auth`, `drizzle-orm`, `@neondatabase/serverless`,
   `@/lib/auth`, `@/lib/auth-client`, or `@/lib/db`.
3. Exposes behavior through typed props, not by reaching into a global. Auth forms take an
   async `onSubmit` and own their `pending` / `error` state; when `onSubmit` rejects, the
   thrown message is shown through `FieldError`.
4. Carries a `data-slot` on its root and honors `docs/conventions.md` — labels via
   `FieldLabel htmlFor`, `aria-invalid` on errors, targets of at least 44px,
   `touch-manipulation` on tap controls, ternaries instead of `&&`, and safe-area padding.
5. Authors its class lists with `compose` from `@/lib/utils` — `compose.div(() => ["…"])`
   at module scope — instead of plain strings merged with `cn`. Static class lists stay
   static; a state-driven class uses a `$`-prefixed prop and a strict boolean condition
   (`conditional([…], ({ $open }) => $open === true)`). Merge a consumer `className` by
   rendering the composed element directly, or, when the classes must land on a primitive
   (`Card`, `Button`), with `toClass({ className })`. See
   `skills/tailwind-compose-patterns/SKILL.md`.

## Auth bricks

| Brick | Role |
| --- | --- |
| `auth-shell` | Centered page frame (`min-h-dvh`, safe-area aware) with optional `title`, `description`, `footer` |
| `login-form` | Email, password and remember me; `onSubmit(LoginValues)` |
| `signup-form` | Name, email, password and terms; `onSubmit(SignupValues)` |
| `forgot-password-form` | Email; shows a confirmation state after a successful `onSubmit` |
| `reset-password-form` | New password and confirmation; validates that they match first |
| `verify-email-form` | Resends the verification link; asks for an email only when none is given |
| `auth-providers` | Social sign-in buttons; `onSelect(id)` over a `providers` list |
| `login-page`, `signup-page`, `forgot-password-page`, `reset-password-page`, `verify-email-page` | `auth-shell` plus the matching form and cross-links |

## Wiring to Better Auth

Install both items and pass the auth client calls as `onSubmit`:

```bash
npx shadcn@latest add Aesirlvu/project-template/auth-bricks
npx shadcn@latest add Aesirlvu/project-template/auth-stack
```

```tsx
// app/login/page.tsx
import { LoginPage } from "@/components/bricks/login-page"
import { authClient } from "@/lib/auth-client"

export default function LoginRoute() {
  return (
    <LoginPage
      onSubmit={async ({ email, password, rememberMe }) => {
        await authClient.signIn.email({ email, password, rememberMe })
      }}
    />
  )
}
```

`auth-stack` installs the server instance (`lib/auth.ts`), the client
(`lib/auth-client.ts`), and the Next.js route handler
(`app/api/auth/[...all]/route.ts`); it pulls `db-stack` for the Drizzle client,
the schema (`lib/db/`) and the `drizzle-kit` config. It reads
`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `DATABASE_URL` from the environment. Run
`npx drizzle-kit generate` and then `npx drizzle-kit migrate` to create the `user`,
`session`, `account`, and `verification` tables.

The email-and-password flows in the bricks map to the Better Auth client as follows:

| Brick | Client call |
| --- | --- |
| `login-form` | `authClient.signIn.email({ email, password, rememberMe })` |
| `signup-form` | `authClient.signUp.email({ name, email, password })` |
| `forgot-password-form` | `authClient.requestPasswordReset({ email, redirectTo: "/reset-password" })` |
| `reset-password-form` | `authClient.resetPassword({ newPassword: password, token })` |
| `verify-email-form` | `authClient.sendVerificationEmail({ email, callbackURL })` |
| `auth-providers` | `authClient.signIn.social({ provider: id })` |

`reset-password-form` receives no `token`; read it from the URL in the route and pass it
through your `onSubmit` wrapper.

## Adding a brick

1. Create `components/bricks/<name>.tsx` following the contract above.
2. Add it to `auth-bricks` (or a new `registry:block`) in `registry.json`, with a
   `@components/bricks/<name>.tsx` target.
3. Extend `scripts/bricks-contract.test.mjs` if the brick adds a new rule.
4. Showcase it in `app/(app)/showcase/bricks/page.tsx`.

Never let a brick import the stack. That is what keeps bricks reusable across projects and
backends.
