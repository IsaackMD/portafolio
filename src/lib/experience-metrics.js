const monthLabel = new Intl.DateTimeFormat("es-MX", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})
const currentMonthLabel = new Intl.DateTimeFormat("en-CA", {
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Mexico_City",
})
const pluralRules = new Intl.PluralRules("es-MX")

export function formatExperienceMonth(month) {
  const formatted = monthLabel.format(new Date(`${month}-01T00:00:00Z`))
  return formatted[0].toLocaleUpperCase("es-MX") + formatted.slice(1)
}

function monthIndex(month) {
  const [year, number] = month.split("-").map(Number)
  return year * 12 + number - 1
}

function normalize(value) {
  return value.normalize("NFKC").trim().toLocaleLowerCase("es-MX").replace(/\s+/g, " ")
}

export function getExperienceMetrics(experiences, today = new Date()) {
  const calendar = currentMonthLabel.formatToParts(today)
  const currentYear = calendar.find(({ type }) => type === "year").value
  const currentMonth = calendar.find(({ type }) => type === "month").value
  const current = monthIndex(`${currentYear}-${currentMonth}`)
  const workedMonths = new Set()
  const roles = new Set()
  const technologies = new Set()

  for (const experience of experiences) {
    const start = monthIndex(experience.startMonth)
    // Recorded closing months are inclusive. The ongoing month is still in progress.
    const end = experience.endMonth ? Math.min(monthIndex(experience.endMonth) + 1, current + 1) : current
    for (let month = start; month < end; month += 1) workedMonths.add(month)

    roles.add(normalize(experience.role))
    for (const technology of experience.technologies) {
      const name = normalize(technology).replace(/\s/g, "")
      // Versions of .NET count as one platform. Frameworks listed separately retain their identity.
      if (name) technologies.add(/^\.net\d+(?:\.\d+)*$/.test(name) ? ".net" : name)
    }
  }

  const years = Math.floor(workedMonths.size / 12)
  const months = workedMonths.size % 12
  const duration = [
    years ? `${years} ${pluralRules.select(years) === "one" ? "año" : "años"}` : "",
    months || !years ? `${months} ${pluralRules.select(months) === "one" ? "mes" : "meses"}` : "",
  ].filter(Boolean).join(" y ")

  return { duration, roles: roles.size, technologies: technologies.size }
}
