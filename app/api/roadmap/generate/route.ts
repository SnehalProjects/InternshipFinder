import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import {
  buildRoadmapWeeks,
  normalizeSkillKey,
  type SkillResourceRow,
} from '@/lib/roadmap/build-weeks'
import type { RoadmapResource } from '@/lib/roadmap/types'

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

function parseResources(raw: unknown): RoadmapResource[] {
  if (!Array.isArray(raw)) return []
  const out: RoadmapResource[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const type = o.type === 'youtube' ? 'youtube' : 'docs'
    const title = typeof o.title === 'string' ? o.title : 'Resource'
    const url = typeof o.url === 'string' ? o.url : ''
    if (!url) continue
    out.push({ type, title, url })
  }
  return out
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const match_id = typeof body.match_id === 'string' ? body.match_id.trim() : ''
    const hours_per_week = Number(body.hours_per_week)
    const session_id =
      typeof body.session_id === 'string' && body.session_id.length > 0 ? body.session_id : null

    if (!match_id) {
      return NextResponse.json({ error: 'match_id is required' }, { status: 400 })
    }
    if (!Number.isFinite(hours_per_week) || hours_per_week < 1 || hours_per_week > 80) {
      return NextResponse.json(
        { error: 'hours_per_week must be between 1 and 80' },
        { status: 400 }
      )
    }

    const cookieStore = await cookies()
    const supabaseAuth = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll() {},
        },
      }
    )

    const {
      data: { user },
    } = await supabaseAuth.auth.getUser()

    if (!user && !session_id) {
      return NextResponse.json(
        { error: 'Sign in or pass session_id for guest roadmaps' },
        { status: 401 }
      )
    }

    let matchQuery = admin
      .from('matches')
      .select('skill_gaps, internship_id')
      .eq('internship_id', match_id)
      .order('created_at', { ascending: false })
      .limit(1)

    if (user?.id) {
      matchQuery = matchQuery.eq('user_id', user.id)
    } else {
      matchQuery = matchQuery.eq('session_id', session_id!)
    }

    const { data: matchList, error: matchErr } = await matchQuery

    if (matchErr) {
      return NextResponse.json({ error: matchErr.message }, { status: 500 })
    }

    const matchRow = matchList?.[0] as {
      skill_gaps?: string[]
      internship_id?: string
    } | undefined
    if (!matchRow) {
      return NextResponse.json(
        {
          error: 'match_not_found',
          message: 'No saved match for this internship. Run analysis again from upload.',
        },
        { status: 404 }
      )
    }

    const internshipId = matchRow.internship_id ? String(matchRow.internship_id) : ''
    if (!internshipId) {
      return NextResponse.json(
        { error: 'Match row missing internship_id', message: 'Re-run resume analysis from upload.' },
        { status: 500 }
      )
    }

    const gaps = (matchRow.skill_gaps ?? []) as string[]
    if (!gaps.length) {
      return NextResponse.json(
        {
          error: 'no_missing_skills',
          message: 'No missing skills for this match. Try another internship or refresh your analysis.',
          weeks: [],
        },
        { status: 422 }
      )
    }

    const keys = [...new Set(gaps.map(normalizeSkillKey).filter(Boolean))]
    if (!keys.length) {
      return NextResponse.json(
        {
          error: 'no_missing_skills',
          message: 'No usable missing skills for this match.',
          weeks: [],
        },
        { status: 422 }
      )
    }

    const { data: resourceRows, error: resErr } = await admin
      .from('skill_resources')
      .select('skill, estimated_hours, resources, project')
      .in('skill', keys)

    if (resErr) {
      return NextResponse.json({ error: resErr.message }, { status: 500 })
    }

    const map = new Map<string, SkillResourceRow>()
    for (const row of resourceRows ?? []) {
      const k = normalizeSkillKey(String(row.skill))
      map.set(k, {
        skill: k,
        estimated_hours: Number(row.estimated_hours) || 6,
        resources: parseResources(row.resources),
        project: typeof row.project === 'string' ? row.project : '',
      })
    }

    const weeks = buildRoadmapWeeks(gaps, hours_per_week, map)

    if (weeks.length === 0) {
      return NextResponse.json(
        { error: 'Could not build a roadmap from skill gaps.' },
        { status: 422 }
      )
    }

    const row = {
      user_id: user?.id ?? null,
      session_id: user?.id ? null : session_id,
      match_id: internshipId,
      hours_per_week: Math.round(hours_per_week),
      weeks,
      generated_at: new Date().toISOString(),
    }

    if (user?.id) {
      await admin.from('roadmaps').delete().eq('user_id', user.id).eq('match_id', internshipId)
    } else {
      await admin.from('roadmaps').delete().eq('session_id', session_id!).eq('match_id', internshipId)
    }

    const { data: inserted, error: insErr } = await admin
      .from('roadmaps')
      .insert(row)
      .select('id, weeks, hours_per_week, generated_at')
      .single()

    if (insErr) {
      return NextResponse.json({ error: insErr.message ?? 'Insert failed' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      roadmap: inserted,
      weeks,
    })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unexpected error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
