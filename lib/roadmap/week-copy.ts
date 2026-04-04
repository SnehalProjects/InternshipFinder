/** Rule-based copy for roadmap weeks (no AI). */

export function guidelineForWeek(skills: string[]): string {
  if (skills.length === 0) {
    return 'Work through the resources in order, then complete the mini project to reinforce what you learned.'
  }
  const focus = skills.slice(0, 3).join(', ')
  const extra = skills.length > 3 ? ` (+${skills.length - 3} more)` : ''
  return `This week centers on ${focus}${extra}. Skim the official docs first for vocabulary and mental model, then use the videos for walkthroughs. Finish with the mini project while ideas are fresh.`
}

export function keyPointsForWeek(skills: string[]): string[] {
  const lower = skills.join(' ').toLowerCase()
  const points: string[] = [
    'Block distraction-free time; shallow reading without practice rarely sticks.',
    'Type along with examples instead of only watching — muscle memory matters.',
    'If something breaks, read the error message and search the doc for that term.',
  ]

  if (/react|next/.test(lower)) {
    points.unshift('Know components, props, and state before advanced patterns (hooks, context).')
  }
  if (/tailwind|css/.test(lower)) {
    points.unshift('Use the framework’s search: look up class names instead of guessing.')
  }
  if (/node|express|api|rest|graphql/.test(lower)) {
    points.unshift('Test endpoints with a simple client (fetch/Thunder) before wiring a UI.')
  }
  if (/sql|postgres|mongo|database/.test(lower)) {
    points.unshift('Draw a tiny ER sketch: tables/relations before writing complex queries.')
  }
  if (/git/.test(lower)) {
    points.unshift('Commit small, meaningful chunks; write messages you could read in six months.')
  }

  return [...new Set(points)].slice(0, 5)
}

export function enrichWeekCopy(skills: string[]) {
  return {
    guideline: guidelineForWeek(skills),
    key_points: keyPointsForWeek(skills),
  }
}
