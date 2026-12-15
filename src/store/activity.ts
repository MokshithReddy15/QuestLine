export type ActivityDays = Record<number, { xp: number; tasks: number }>

export function changeDay(days: ActivityDays, date: number, xp: number, tasks: number) {
  const next = { ...days }
  const entry = {
    xp: Math.max(0, (days[date]?.xp ?? 0) + xp),
    tasks: Math.max(0, (days[date]?.tasks ?? 0) + tasks)
  }
  if (entry.xp || entry.tasks) next[date] = entry
  else delete next[date]
  return next
}

export function activityYear(days: ActivityDays, today: number) {
  let active = 0, longest = 0, run = 0, totalXP = 0, totalTasks = 0
  const cells = Array.from({ length: 365 }, (_, i) => {
    const date = today - 364 + i
    const { xp, tasks } = days[date] ?? { xp: 0, tasks: 0 }
    run = xp || tasks ? run + 1 : 0
    if (run) active++
    longest = Math.max(longest, run)
    totalXP += xp
    totalTasks += tasks
    const level = !run ? 0 : xp >= 500 ? 4 : xp >= 250 ? 3 : xp >= 100 ? 2 : 1
    return { date, xp, tasks, level }
  })
  return { cells, active, longest, totalXP, totalTasks }
}
