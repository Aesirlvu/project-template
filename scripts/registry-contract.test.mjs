#!/usr/bin/env node
// registry-contract.test.mjs — structural contract for registry.json.
//
// Same style as the other *.test.mjs scripts: plain Node ESM, no framework.
// Run with `node scripts/registry-contract.test.mjs` (also wired into `npm test`).

import { readFileSync, existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

const failures = []
function check(name, condition) {
  if (condition) {
    console.log(`PASS  ${name}`)
  } else {
    failures.push(name)
    console.log(`FAIL  ${name}`)
  }
}

const registry = JSON.parse(readFileSync(path.join(root, "registry.json"), "utf8"))
const items = registry.items

// --- expected layer inventory (full restructure, no leftovers) -------------
const expected = [
  "lib-core",
  "theme",
  "ui-core",
  "ui-forms",
  "ui-overlays",
  "ui-navigation",
  "ui-data-display",
  "ui-feedback",
  "shell-core",
  "app-shell",
  "mobile-shell",
  "auth-bricks",
  "ui-primitives",
  "ai-elements",
  "ai-stack",
  "db-stack",
  "auth-stack",
  "dashboard-layout",
  "docs-pack",
  "agent-skills",
  "add-deps",
]
const names = items.map((i) => i.name)
for (const n of expected) check(`declares item '${n}'`, names.includes(n))
check("no leftover 'base-setup'", !names.includes("base-setup"))
check("no leftover 'ui-kit'", !names.includes("ui-kit"))

// --- naming convention -----------------------------------------------------
const legacy = new Set([
  "agent-skills",
  "add-deps",
  "dashboard-layout",
  "ai-elements",
  "auth-bricks",
  "ui-primitives",
  "app-shell",
  "mobile-shell",
])
for (const name of names) {
  const ok =
    name === "theme" ||
    legacy.has(name) ||
    /^(lib-|ui-|shell-|docs-)/.test(name) ||
    /-stack$/.test(name)
  check(`name '${name}' follows the layer convention`, ok)
}

// --- S1: registry:base / theme are never dependencies ----------------------
const depNames = (item) =>
  (item.registryDependencies ?? []).map((d) =>
    d.startsWith("Aesirlvu/project-template/")
      ? d.slice("Aesirlvu/project-template/".length)
      : d,
  )
for (const item of items) {
  for (const dep of depNames(item)) {
    check(`'${item.name}' does not depend on theme`, dep !== "theme")
    check(`'${item.name}' does not depend on base-setup`, dep !== "base-setup")
  }
}
const themeItem = items.find((i) => i.name === "theme")
if (themeItem) {
  check("theme is a registry:base", themeItem.type === "registry:base")
  check("nothing depends on theme", !items.some((i) => depNames(i).includes("theme")))
}

// --- S3: no two items write the same target --------------------------------
const seen = new Map()
let duplicates = 0
for (const item of items) {
  for (const file of item.files ?? []) {
    if (file.target === undefined) continue
    if (seen.has(file.target)) {
      duplicates += 1
      console.log(`      target '${file.target}' written by '${seen.get(file.target)}' and '${item.name}'`)
    } else {
      seen.set(file.target, item.name)
    }
  }
}
check("no duplicate file targets across items", duplicates === 0)

// --- every declared source path exists ------------------------------------
const missing = []
for (const item of items) {
  for (const file of item.files ?? []) {
    const source = file.path
    if (source === undefined) continue
    if (!existsSync(path.join(root, source))) missing.push(`${item.name}:${source}`)
  }
}
check("every declared source path exists", missing.length === 0)
if (missing.length > 0) for (const m of missing) console.log(`      missing ${m}`)

if (failures.length > 0) {
  console.error(`\nregistry contract: ${failures.length} mismatch(es).`)
  process.exit(1)
}
console.log("\nregistry contract checked, 0 mismatch(es).")
