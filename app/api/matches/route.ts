import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
      },
    }
  )

  const { searchParams } = new URL(req.url)
  const guestId = searchParams.get('userId')

  const {
    data: { user },
  } = await supabase.auth.getUser()
  const targetUserId = user?.id || guestId

  if (!targetUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const base = admin
    .from('matches')
    .select(
      `
      similarity_score,
      skill_gaps,
      internships (
        id, title, company, location, required_skills, description
      )
    `
    )
    .order('similarity_score', { ascending: false })

  const { data, error } = user
    ? await base.eq('user_id', user.id)
    : await base.eq('session_id', guestId!)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
