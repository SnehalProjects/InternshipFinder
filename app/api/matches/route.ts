import { createServerClient } from '@supabase/ssr'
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
    
    const { data: { user } } = await supabase.auth.getUser()
    const targetUserId = user?.id || guestId
    
    if (!targetUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data, error } = await supabase
        .from('matches')
        .select(`
          similarity_score,
          skill_gaps,
          internships (
            id, title, company, location, required_skills, description
          )
        `)
        .eq('user_id', targetUserId)
        .order('similarity_score', { ascending: false })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
}