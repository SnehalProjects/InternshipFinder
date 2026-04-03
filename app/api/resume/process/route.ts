import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { extractTextFromPDF } from '@/lib/pdf-parser'
import { extractSkillsFromResume } from '@/lib/claude'
import { generateEmbedding, computeSkillGaps } from '@/lib/embeddings'

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
    const { userId, filePath } = await req.json()

    // 1. Download the PDF from Supabase Storage
    const { data: fileData, error: dlError } = await supabase.storage
        .from('resumes').download(filePath)
    if (dlError) return NextResponse.json({ error: dlError.message }, { status: 500 })

    // 2. Parse text contents (handle PDF vs TXT)
    const buffer = Buffer.from(await fileData.arrayBuffer())
    let resumeText = ''
    
    if (filePath.endsWith('.pdf')) {
        resumeText = await extractTextFromPDF(buffer)
    } else {
        resumeText = buffer.toString('utf8')
    }

    // 3. Claude extracts skills
    const extracted = await extractSkillsFromResume(resumeText)

    // 4. Generate embedding
    const embeddingInput = [...extracted.skills, ...extracted.domains].join(' ')
    const embedding = await generateEmbedding(embeddingInput)

    // 5. Save to profiles (Upsert for guests/users)
    const { error: upsertErr } = await supabase.from('profiles').upsert({
        id: userId,
        skills: extracted.skills,
        experience_level: extracted.experience_level,
        resume_text: resumeText,
        resume_embedding: embedding,
        updated_at: new Date().toISOString(),
    })
    if (upsertErr) return NextResponse.json({ error: upsertErr.message }, { status: 500 })

    // 6. Find matching internships via pgvector RPC
    const { data: matches, error: matchErr } = await supabase.rpc('match_internships', {
        query_embedding: embedding,
        match_threshold: 0.4,
        match_count: 10,
    })
    if (matchErr) return NextResponse.json({ error: matchErr.message }, { status: 500 })

    // 7. Compute skill gaps + store matches
    await supabase.from('matches').delete().eq('user_id', userId)
    const rows = matches.map((m: any) => ({
        user_id: userId,
        internship_id: m.id,
        similarity_score: m.similarity,
        skill_gaps: computeSkillGaps(extracted.skills, m.required_skills ?? []),
    }))
    await supabase.from('matches').insert(rows)

    return NextResponse.json({
        success: true,
        skills: extracted.skills,
        matches_count: matches.length,
    })
}