import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

const failures = []

function check(name, condition) {
  if (condition) {
    console.log(`PASS  ${name}`)
  } else {
    console.log(`FAIL  ${name}`)
    failures.push(name)
  }
}

async function read(rel) {
  try {
    return await readFile(path.join(root, rel), "utf8")
  } catch {
    return null
  }
}

const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"))
const version = pkg.version

const docs = [
  "docs/architecture.md",
  "docs/conventions.md",
  "docs/registry.md",
  "docs/bricks.md",
  "docs/ai-elements-icons.md",
]

const headerPattern = /^> Version (\d+\.\d+\.\d+) · Updated \d{4}-\d{2}-\d{2}$/m

for (const doc of docs) {
  const content = await read(doc)
  check(`${doc} exists`, content !== null)
  const match = content === null ? null : content.match(headerPattern)
  check(`${doc} has a version header`, match !== null)
  check(`${doc} version matches package.json`, match !== null && match[1] === version)
}

const readme = await read("docs/README.md")
check("docs/README.md exists", readme !== null)
for (const doc of docs) {
  const name = path.basename(doc)
  check(`docs/README.md indexes ${name}`, readme !== null && readme.includes(name))
}

const changelog = await read("docs/CHANGELOG.md")
check("docs/CHANGELOG.md exists", changelog !== null)
check(
  "docs/CHANGELOG.md starts with # Changelog",
  changelog !== null && changelog.startsWith("# Changelog")
)
check(
  "docs/CHANGELOG.md has an [Unreleased] section",
  changelog !== null && changelog.includes("## [Unreleased]")
)

if (failures.length > 0) {
  console.error(`\n${failures.length} mismatch(es)`)
  process.exit(1)
}
console.log("\ndocs contract checked, 0 mismatch(es).")
