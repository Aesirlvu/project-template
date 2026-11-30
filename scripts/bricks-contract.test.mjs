// Verifies the auth-bricks contract without a DOM: the 12 presentational
// bricks exist, stay stack-agnostic (no auth/db imports), wire every Input
// to a label, and registry.json declares the two distribution items.
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import path from "node:path"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

const brickNames = [
  "auth-shell.tsx",
  "login-form.tsx",
  "signup-form.tsx",
  "forgot-password-form.tsx",
  "reset-password-form.tsx",
  "login-page.tsx",
  "signup-page.tsx",
  "forgot-password-page.tsx",
  "reset-password-page.tsx",
  "verify-email-form.tsx",
  "verify-email-page.tsx",
  "auth-providers.tsx",
]

async function readSource(relativePath) {
  try {
    return await readFile(path.join(root, relativePath), "utf8")
  } catch {
    return null
  }
}

function count(haystack, needle) {
  return haystack.split(needle).length - 1
}

const failures = []

function check(name, condition) {
  if (condition) {
    console.log(`PASS  ${name}`)
  } else {
    failures.push(name)
    console.log(`FAIL  ${name}`)
  }
}

// 1. Every brick exists and is a client component.
const bricks = new Map()
for (const name of brickNames) {
  const source = await readSource(path.join("components/bricks", name))
  bricks.set(name, source)
  check(`components/bricks/${name} exists`, source !== null)
  check(
    `components/bricks/${name} starts with "use client"`,
    source !== null && source.startsWith('"use client"')
  )
}

// 2. Bricks stay presentational: no auth stack or database imports.
const forbidden = /better-auth|drizzle-orm|neondatabase|@\/lib\/auth|@\/lib\/db/
for (const name of brickNames) {
  const source = bricks.get(name)
  check(
    `components/bricks/${name} has no auth/db import`,
    source !== null && !forbidden.test(source)
  )
}

// 3. login-page composes the shell and the login form.
const loginPage = bricks.get("login-page.tsx") ?? ""
check(
  "login-page imports auth-shell",
  loginPage.includes("@/components/bricks/auth-shell")
)
check(
  "login-page imports login-form",
  loginPage.includes("@/components/bricks/login-form")
)

// 3b. verify-email-page composes the shell and the verify-email form.
const verifyEmailPage = bricks.get("verify-email-page.tsx") ?? ""
check(
  "verify-email-page imports auth-shell",
  verifyEmailPage.includes("@/components/bricks/auth-shell")
)
check(
  "verify-email-page imports verify-email-form",
  verifyEmailPage.includes("@/components/bricks/verify-email-form")
)

// 4. Every Input has a matching label (lenient per-file count heuristic).
for (const name of brickNames) {
  const source = bricks.get(name) ?? ""
  const inputs = count(source, "<Input")
  const labels = count(source, "htmlFor=")
  check(
    `components/bricks/${name} labels every Input (${inputs} input(s), ${labels} label(s))`,
    labels >= inputs
  )
}

// 4b. Bricks author styles with the compose pattern, never cn(context).
for (const name of brickNames) {
  const source = bricks.get(name) ?? ""
  check(
    `components/bricks/${name} uses the compose pattern`,
    source.includes("compose.")
  )
  check(
    `components/bricks/${name} does not merge className with cn`,
    !source.includes("className={cn(")
  )
}

// 4c. The composed class lists keep the classes that moved out of plain strings.
const classParity = {
  "auth-shell.tsx": [
    "min-h-dvh",
    "env(safe-area-inset-top)",
    "env(safe-area-inset-bottom)",
    "max-w-sm",
  ],
  "login-form.tsx": ["w-full", "flex flex-col gap-6"],
  "signup-form.tsx": ["w-full", "flex flex-col gap-6"],
  "forgot-password-form.tsx": ["w-full", "flex flex-col gap-6"],
  "reset-password-form.tsx": ["w-full", "flex flex-col gap-6"],
  "verify-email-form.tsx": ["w-full", "flex flex-col gap-6"],
  "auth-providers.tsx": [
    "flex flex-col gap-4",
    "grid gap-2",
    "text-xs text-muted-foreground",
    "contents",
  ],
  "login-page.tsx": ["touch-manipulation", "underline-offset-4"],
  "signup-page.tsx": ["touch-manipulation", "underline-offset-4"],
  "forgot-password-page.tsx": ["touch-manipulation", "underline-offset-4"],
  "reset-password-page.tsx": ["touch-manipulation", "underline-offset-4"],
  "verify-email-page.tsx": ["touch-manipulation", "underline-offset-4"],
}

for (const [name, tokens] of Object.entries(classParity)) {
  const source = bricks.get(name) ?? ""
  for (const token of tokens) {
    check(`components/bricks/${name} keeps "${token}"`, source.includes(token))
  }
}

// 5. registry.json declares both distribution items.
let registry = null
try {
  registry = JSON.parse(await readFile(path.join(root, "registry.json"), "utf8"))
} catch {
  registry = null
}
check("registry.json parses", registry !== null)

const items = Array.isArray(registry?.items) ? registry.items : []
const authBricks = items.find((item) => item.name === "auth-bricks")
const authStack = items.find((item) => item.name === "auth-stack")

check("registry.json declares auth-bricks", authBricks !== undefined)
check(
  "auth-bricks is a registry:block",
  authBricks?.type === "registry:block"
)
check(
  "auth-bricks depends on the ui families",
  Array.isArray(authBricks?.registryDependencies) &&
    authBricks.registryDependencies.includes("Aesirlvu/project-template/ui-core") &&
    authBricks.registryDependencies.includes("Aesirlvu/project-template/ui-forms")
)

check("registry.json declares auth-stack", authStack !== undefined)
check("auth-stack is a registry:lib", authStack?.type === "registry:lib")
const stackDeps = Array.isArray(authStack?.dependencies) ? authStack.dependencies : []
check(
  "auth-stack depends on better-auth",
  stackDeps.some((dep) => dep.includes("better-auth"))
)
check(
  "auth-stack depends on db-stack",
  Array.isArray(authStack?.registryDependencies) &&
    authStack.registryDependencies.includes("Aesirlvu/project-template/db-stack")
)
const dbStack = items.find((item) => item.name === "db-stack")
const dbStackDeps = Array.isArray(dbStack?.dependencies) ? dbStack.dependencies : []
check(
  "db-stack depends on drizzle-orm",
  dbStackDeps.some((dep) => dep.includes("drizzle-orm"))
)
check(
  "auth-stack declares BETTER_AUTH_SECRET",
  authStack?.envVars !== null &&
    typeof authStack?.envVars === "object" &&
    Object.prototype.hasOwnProperty.call(authStack.envVars, "BETTER_AUTH_SECRET")
)

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`)
  process.exit(1)
}

console.log(`\n${"auth-bricks"} contract checked, 0 mismatch(es).`)
