export type RoadmapResourceType = 'youtube' | 'docs'

export interface RoadmapResource {
  type: RoadmapResourceType
  title: string
  url: string
}

export interface RoadmapWeek {
  week: number
  skills: string[]
  hours: number
  resources: RoadmapResource[]
  project: string
  completed: boolean
  /** How to approach the week (rule-based). */
  guideline?: string
  /** Short bullets for orientation. */
  key_points?: string[]
}
