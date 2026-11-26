import { readFile, writeFile } from "node:fs/promises"
import { normalizeContributions } from "../src/lib/github-contributions.js"

const calendarUrl = "https://github.com/users/IsaackMD/contributions"
const output = new URL("../src/data/github-contributions.snapshot.json", import.meta.url)
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]))

const html = process.argv[2]
  ? await readFile(process.argv[2], "utf8")
  : await fetch(calendarUrl, { signal: AbortSignal.timeout(20_000), headers: { "Accept-Language": "en-US" } }).then((response) => {
    if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`)
    return response.text()
  })

const labels = new Map()
for (const [, tag, text] of html.matchAll(/<tool-tip\b([^>]*)>([^<]+)<\/tool-tip>/g)) {
  const count = text.trim().match(/^(No|[\d,]+) contributions? on\s/)
  if (count) labels.set(attributes(tag).for, count[1] === "No" ? 0 : Number(count[1].replaceAll(",", "")))
}

const rawDays = []
for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
  const { id, "data-date": date, "data-level": level } = attributes(tag)
  if (labels.has(id)) rawDays.push({ date, level, count: labels.get(id) })
}

const activity = normalizeContributions(rawDays)
const reported = html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\b/)
if (!activity || activity.contributions.length < 360 || (reported && Number(reported[1].replaceAll(",", "")) !== activity.total)) {
  throw new Error("GitHub did not return a complete calendar with daily contribution counts")
}
try {
  const previous = JSON.parse(await readFile(output, "utf8"))
  if (previous.at(-1)?.date > activity.end) throw new Error("GitHub returned an older calendar than the current snapshot")
} catch (error) {
  if (error.code !== "ENOENT") throw error
}

await writeFile(output, `[\n${activity.contributions.map((day) => `  ${JSON.stringify(day)}`).join(",\n")}\n]\n`)
console.log(`Saved ${activity.contributions.length} days through ${activity.end} (${activity.total} contributions).`)
