import { createClient } from '@supabase/supabase-js'
import { generateEmbedding } from '@/lib/embeddings'
import { NextResponse } from 'next/server'

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST() {
    const { data: internships } = await supabase
        .from('internships').select('id, title, company, description, required_skills')

    let done = 0
    for (const i of internships ?? []) {
        const text = `${i.title} ${i.company} ${(i.required_skills ?? []).join(' ')} ${i.description ?? ''}`
        const embedding = await generateEmbedding(text)
        await supabase.from('internships').update({ embedding }).eq('id', i.id)
        done++
    }

    return NextResponse.json({ success: true, embedded: done })
}