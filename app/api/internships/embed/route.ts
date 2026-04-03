import { createClient } from '@supabase/supabase-js'
import { generateEmbedding } from '@/lib/embeddings'
import { normalizeRequiredSkills } from '@/lib/internship-hybrid-match'
import { NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST() {
  const { data: internships, error } = await supabase
    .from('internships')
    .select('id, title, company, description, required_skills')

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }

  let done = 0
  for (const i of internships ?? []) {
    const skills = normalizeRequiredSkills(i.required_skills).join(' ')
    const text = `${i.title ?? ''} ${i.company ?? ''} ${skills} ${i.description ?? ''}`.trim()
    const embedding = await generateEmbedding(text || 'internship')
    const { error: upErr } = await supabase.from('internships').update({ embedding }).eq('id', i.id)
    if (!upErr) done++
  }

  return NextResponse.json({ success: true, embedded: done, total: internships?.length ?? 0 })
}