#!/usr/bin/env node
// install-item.mjs — install one registry item (plus its same-repo dependency
// closure) into a consumer project WITHOUT pushing this registry.
//
// Why it exists: shadcn resolves `registryDependencies` addresses over the
// network (GitHub). This registry's newer items are not published, and letting
// shadcn resolve a cross-repo dependency into a consumer that already has those
// layers would plan destructive overwrites of `components/ui/*` and inject CSS
// variables. This wrapper builds the items locally, walks the same-repo
// dependency closure, strips those cross-repo addresses from the built JSON, and
// installs the whole closure in one `shadcn add` call.
//
// Usage:
//   node scripts/install-item.mjs <item> [--cwd <consumer-dir>] [--dry-run] [--overwrite] [--no-deps] [--keep]
//
// Flags:
//   --overwrite  replace files that already exist in the consumer. Without it,
//                shadcn prompts per file and defaults to "no", which stalls a
//                non-interactive run and creates nothing.
//   --no-deps    install only <item>, skipping its same-repo dependency closure.
//                Use it when the consumer already has those layers and must not
//                have them rewritten.
//   --keep       keep the temporary build directory instead of deleting it, so
//                the generated item JSON can be inspected.
//
// Examples:
//   node scripts/install-item.mjs auth-bricks --cwd ../vookly/control-plane --dry-run
//   node scripts/install-item.mjs ui-forms --cwd ../vookly/control-plane
//   node scripts/install-item.mjs auth-bricks --no-deps --overwrite --cwd ../vookly/control-plane

import { execFileSync } from "node:child_process"
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const REGISTRY_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const SAME_REPO = "Aesirlvu/project-template"

function parseArgs(argv) {
  const args = { item: undefined, cwd: process.cwd(), dryRun: false, overwrite: false, noDeps: false, keep: false }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === "--cwd") args.cwd = path.resolve(argv[++i])
    else if (arg === "--dry-run") args.dryRun = true
    else if (arg === "--overwrite") args.overwrite = true
    else if (arg === "--no-deps") args.noDeps = true
    else if (arg === "--keep") args.keep = true
    else if (!arg.startsWith("--")) args.item = arg
  }
  return args
}

function shadcnBin(root) {
  const local = path.join(root, "node_modules", ".bin", "shadcn")
  return existsSync(local) ? local : undefined
}

function run(bin, binArgs, cwd) {
  const [command, prefix] = bin === undefined ? ["npx", ["shadcn@latest"]] : [bin, []]
  console.log(`$ (cd ${cwd}) ${command} ${[...prefix, ...binArgs].join(" ")}`)
  execFileSync(command, [...prefix, ...binArgs], { cwd, stdio: "inherit" })
}

const args = parseArgs(process.argv.slice(2))
if (args.item === undefined) {
  console.error("usage: node scripts/install-item.mjs <item> [--cwd <dir>] [--dry-run] [--overwrite] [--no-deps] [--keep]")
  process.exit(2)
}

const buildDir = mkdtempSync(path.join(tmpdir(), "registry-install-"))
console.log(`Building registry into ${buildDir} ...`)
run(shadcnBin(REGISTRY_ROOT), ["build", "-o", buildDir], REGISTRY_ROOT)

const index = JSON.parse(readFileSync(path.join(buildDir, "registry.json"), "utf8"))
// The index lists item names but carries file entries WITHOUT `content`; the
// per-item `<name>.json` files inline `content`. Read those so the closure we
// hand to `shadcn add` is self-contained.
const byName = new Map(
  (index.items ?? []).map((entry) => {
    const itemFile = path.join(buildDir, `${entry.name}.json`)
    return [entry.name, JSON.parse(readFileSync(itemFile, "utf8"))]
  })
)

if (!byName.has(args.item)) {
  console.error(`Unknown item '${args.item}'. Known: ${[...byName.keys()].sort().join(", ")}`)
  process.exit(2)
}

const depItems = (item) =>
  (item.registryDependencies ?? []).filter((d) => d.startsWith(`${SAME_REPO}/`)).map((d) => d.slice(SAME_REPO.length + 1))
const externalDeps = (item) => (item.registryDependencies ?? []).filter((d) => !d.startsWith(`${SAME_REPO}/`))

// Walk the same-repo closure (dependency order, deps first).
const order = []
const visited = new Set()
function visit(name) {
  if (visited.has(name)) return
  visited.add(name)
  const item = byName.get(name)
  if (item === undefined) {
    console.error(`Unresolved same-repo dependency '${name}'.`)
    process.exit(1)
  }
  if (!args.noDeps) {
    for (const dep of depItems(item)) visit(dep)
  }
  order.push(name)
}
visit(args.item)

const closureFiles = []
for (const name of order) {
  const item = byName.get(name)
  const stripped = { ...item, registryDependencies: externalDeps(item) }
  const file = path.join(buildDir, `closure-${name}.json`)
  writeFileSync(file, JSON.stringify(stripped, null, 2))
  closureFiles.push(file)
}

console.log(`\nClosure for '${args.item}': ${order.join(" -> ")}`)
run(
  shadcnBin(args.cwd),
  [
    "add",
    ...closureFiles,
    ...(args.dryRun ? ["--dry-run"] : ["-y"]),
    ...(args.overwrite ? ["--overwrite"] : []),
  ],
  args.cwd
)

if (args.keep) {
  console.log(`\nKept build dir: ${buildDir}`)
} else {
  rmSync(buildDir, { recursive: true, force: true })
}
