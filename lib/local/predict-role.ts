export interface RolePrediction {
  predicted_role: string
  confidence: number
  alternate_roles: string[]
}

const RULES: { test: (skills: string[]) => boolean; role: string; alt: string[] }[] = [
  {
    test: (s) => hasAny(s, ['Flutter', 'React', 'HTML', 'CSS', 'Tailwind CSS', 'Bootstrap']) && !hasAny(s, ['Node.js', 'Spring Boot']),
    role: 'Frontend Developer',
    alt: ['UI Engineer', 'Full-Stack Developer'],
  },
  {
    test: (s) => hasAny(s, ['Node.js', 'Express.js', 'Spring Boot', 'REST API', 'GraphQL', 'PostgreSQL', 'MongoDB']) && !hasAny(s, ['React', 'Flutter']),
    role: 'Backend Developer',
    alt: ['API Engineer', 'Full-Stack Developer'],
  },
  {
    test: (s) => hasAny(s, ['Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Artificial Intelligence']),
    role: 'ML Engineer',
    alt: ['Data Scientist', 'AI Engineer'],
  },
  {
    test: (s) => hasAny(s, ['Flutter', 'Android', 'iOS', 'Swift', 'Kotlin']),
    role: 'Mobile Developer',
    alt: ['Flutter Developer', 'Full-Stack Developer'],
  },
  {
    test: (s) => hasAny(s, ['React', 'Node.js', 'Next.js', 'TypeScript', 'JavaScript']),
    role: 'Full-Stack Developer',
    alt: ['Frontend Developer', 'Software Engineer'],
  },
  {
    test: (s) => hasAny(s, ['Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Linux']),
    role: 'DevOps Engineer',
    alt: ['Cloud Engineer', 'SRE'],
  },
  {
    test: (s) => hasAny(s, ['Python', 'SQL', 'Machine Learning']),
    role: 'Data Engineer',
    alt: ['ML Engineer', 'Backend Developer'],
  },
]

function hasAny(skills: string[], needles: string[]): boolean {
  const set = new Set(skills.map((x) => x.toLowerCase()))
  return needles.some((n) => set.has(n.toLowerCase()))
}

export function predictRole(skills: string[]): RolePrediction {
  for (const rule of RULES) {
    if (rule.test(skills)) {
      return {
        predicted_role: rule.role,
        confidence: 78,
        alternate_roles: rule.alt,
      }
    }
  }
  return {
    predicted_role: 'Software Engineer',
    confidence: 65,
    alternate_roles: ['Full-Stack Developer', 'Backend Developer'],
  }
}
