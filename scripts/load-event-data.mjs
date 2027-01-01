import fs from "node:fs"
import ts from "typescript"

// Share the browser's event and calendar helpers with static artifacts and checks.
async function loadModule(relativePath, replacements = {}) {
  let source = fs.readFileSync(new URL(relativePath, import.meta.url), "utf8")
  for (const [from, to] of Object.entries(replacements)) {
    source = source.replaceAll(from, to)
  }
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  })

  const dataUrl = `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
  return { mod: await import(dataUrl), dataUrl }
}

const eventLoaded = await loadModule("../src/data/events.ts")
const calendarLoaded = await loadModule("../src/lib/event-calendar.ts")
const organizerLoaded = await loadModule("../src/lib/meetup-organizer.ts", {
  'from "./event-calendar"': `from "${calendarLoaded.dataUrl}"`,
})

export const eventData = eventLoaded.mod
export const calendarData = calendarLoaded.mod
export const organizerData = organizerLoaded.mod
