// Verifies the carousel scroll-state derivation logic against a fake Embla API,
// and pins the expressions the simulation mirrors in components/ui/carousel.tsx.
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import path from "node:path"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

function simulate({ slideCount, initialIndex = 0 }) {
  let index = initialIndex
  const listeners = new Map()
  const lastIndex = slideCount - 1

  const api = {
    canScrollNext() {
      return Math.min(index + 1, lastIndex) !== index
    },
    canScrollPrev() {
      return Math.max(index - 1, 0) !== index
    },
    scrollNext() {
      index = Math.min(index + 1, lastIndex)
      listeners.get("select")?.(api)
    },
    on(event, cb) {
      listeners.set(event, cb)
    },
    off(event) {
      listeners.delete(event)
    },
  }

  // First render: api is undefined -> both buttons disabled.
  let render = { canScrollPrev: false, canScrollNext: false, tick: 0 }
  const firstRender = { ...render }

  // After the effect sets api and rAF fires onSelect -> tick increments -> re-render.
  render = {
    canScrollPrev: api.canScrollPrev(),
    canScrollNext: api.canScrollNext(),
    tick: render.tick + 1,
  }
  const afterInit = { ...render }

  // User clicks next.
  api.scrollNext()
  render = {
    canScrollPrev: api.canScrollPrev(),
    canScrollNext: api.canScrollNext(),
    tick: render.tick + 1,
  }
  const afterNext = { ...render }

  return { firstRender, afterInit, afterNext }
}

const multi = simulate({ slideCount: 4 })
const single = simulate({ slideCount: 1 })

const carousel = await readFile(
  path.join(root, "components/ui/carousel.tsx"),
  "utf8",
)

const checks = [
  [
    "multi: first render disables both buttons",
    multi.firstRender.canScrollNext === false &&
      multi.firstRender.canScrollPrev === false,
  ],
  ["multi: after init, next is enabled", multi.afterInit.canScrollNext === true],
  [
    "multi: after init, prev stays disabled",
    multi.afterInit.canScrollPrev === false,
  ],
  [
    "multi: after clicking next, prev becomes enabled",
    multi.afterNext.canScrollPrev === true,
  ],
  [
    "multi: after clicking next, next stays enabled (4 slides)",
    multi.afterNext.canScrollNext === true,
  ],
  [
    "single: after init, next is disabled (1 slide)",
    single.afterInit.canScrollNext === false,
  ],
  ["single: after init, prev is disabled", single.afterInit.canScrollPrev === false],
  // The simulation above is only meaningful while the component keeps the same
  // wiring; pin the expressions it mirrors.
  [
    "carousel.tsx derives canScrollPrev from the Embla api",
    carousel.includes("api?.canScrollPrev() ?? false"),
  ],
  [
    "carousel.tsx derives canScrollNext from the Embla api",
    carousel.includes("api?.canScrollNext() ?? false"),
  ],
  [
    "carousel.tsx disables the previous button when it cannot scroll",
    carousel.includes("disabled={!canScrollPrev}"),
  ],
  [
    "carousel.tsx disables the next button when it cannot scroll",
    carousel.includes("disabled={!canScrollNext}"),
  ],
]

let failed = 0
for (const [label, ok] of checks) {
  if (!ok) failed++
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`)
}
console.log(
  failed === 0
    ? "\nAll carousel state checks passed."
    : `\n${failed} check(s) failed.`,
)
process.exit(failed === 0 ? 0 : 1)
