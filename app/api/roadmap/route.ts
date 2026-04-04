import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import type { RoadmapWeek } from '@/lib/roadmap/types'

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function getAuthedUser() {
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
  return user
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const match_id = searchParams.get('match_id')
    const session_id = searchParams.get('session_id')

    if (!match_id) {
      return NextResponse.json({ error: 'match_id is required' }, { status: 400 })
    }

    const user = await getAuthedUser()
    if (!user && !session_id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let q = admin.from('roadmaps').select('id, weeks, hours_per_week, generated_at').eq('match_id', match_id)

    if (user?.id) {
      q = q.eq('user_id', user.id)
    } else {
      q = q.eq('session_id', session_id!)
    }

    const { data, error } = await q.maybeSingle()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data ?? null)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unexpected error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const match_id = typeof body.match_id === 'string' ? body.match_id : ''
    const weekNum = Number(body.week)
    const completed = Boolean(body.completed)
    const session_id =
      typeof body.session_id === 'string' && body.session_id.length > 0 ? body.session_id : null

    if (!match_id || !Number.isFinite(weekNum) || weekNum < 1) {
      return NextResponse.json({ error: 'match_id and valid week are required' }, { status: 400 })
    }

    const user = await getAuthedUser()
    if (!user && !session_id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let q = admin.from('roadmaps').select('id, weeks').eq('match_id', match_id)
    if (user?.id) {
      q = q.eq('user_id', user.id)
    } else {
      q = q.eq('session_id', session_id!)
    }

    const { data: row, error: fetchErr } = await q.maybeSingle()
    if (fetchErr) {
      return NextResponse.json({ error: fetchErr.message }, { status: 500 })
    }
    if (!row) {
      return NextResponse.json({ error: 'Roadmap not found' }, { status: 404 })
    }

    const weeks = Array.isArray(row.weeks) ? ([...row.weeks] as RoadmapWeek[]) : []
    const idx = weeks.findIndex((w) => w.week === weekNum)
    if (idx === -1) {
      return NextResponse.json({ error: 'Week not found' }, { status: 404 })
    }
    weeks[idx] = { ...weeks[idx], completed }

    const { error: upErr } = await admin.from('roadmaps').update({ weeks }).eq('id', row.id)
    if (upErr) {
      return NextResponse.json({ error: upErr.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, weeks })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unexpected error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
