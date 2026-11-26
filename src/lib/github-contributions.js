const dayMs = 86_400_000
const datePattern = /^\d{4}-\d{2}-\d{2}$/

export function parseContributionDate(date) {
  if (typeof date !== "string" || !datePattern.test(date)) return NaN
  const timestamp = Date.parse(`${date}T00:00:00Z`)
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().startsWith(date) ? timestamp : NaN
}

export function normalizeContributions(contributions) {
  if (!Array.isArray(contributions)) return null

  const days = new Map()
  for (const day of contributions) {
    if (!day || !Number.isFinite(parseContributionDate(day.date))) continue
    if (!(typeof day.count === "number" || (typeof day.count === "string" && /^\d+$/.test(day.count)))) continue
    const count = Number(day.count)
    if (!Number.isSafeInteger(count) || count < 0) continue

    const level = [1, 2, 3, 4].includes(Number(day.level)) ? Number(day.level) : 1
    days.set(day.date, { date: day.date, count, level: count === 0 ? 0 : level })
  }

  const sorted = [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
  if (!sorted.length) return null
  const end = sorted.at(-1).date
  const cutoff = parseContributionDate(end) - 366 * dayMs
  const period = sorted.filter(({ date }) => parseContributionDate(date) >= cutoff)

  return { contributions: period, end, total: period.reduce((total, day) => total + day.count, 0) }
}

export function buildCalendarWeeks(contributions) {
  const first = parseContributionDate(contributions[0].date)
  const offset = new Date(first).getUTCDay()
  const last = parseContributionDate(contributions.at(-1).date)
  const slots = Array(offset + (last - first) / dayMs + 1).fill(null)

  for (const day of contributions) {
    slots[offset + (parseContributionDate(day.date) - first) / dayMs] = day
  }

  const weeks = []
  for (let index = 0; index < slots.length; index += 7) weeks.push(slots.slice(index, index + 7))
  return weeks
}
