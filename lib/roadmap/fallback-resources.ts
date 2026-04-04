import type { RoadmapResource } from '@/lib/roadmap/types'

export function genericResources(skillKey: string): RoadmapResource[] {
  const q = encodeURIComponent(`${skillKey} tutorial`)
  return [
    {
      type: 'docs',
      title: 'MDN Web Docs (general)',
      url: 'https://developer.mozilla.org/en-US/docs/Learn',
    },
    {
      type: 'youtube',
      title: `Learn ${skillKey} (search)`,
      url: `https://www.youtube.com/results?search_query=${q}`,
    },
  ]
}

export function genericProject(skillKey: string): string {
  return `Mini project: build a focused exercise that practices ${skillKey} using the resources above`
}
