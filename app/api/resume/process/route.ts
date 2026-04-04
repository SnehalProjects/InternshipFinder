import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { extractResumeText } from '@/lib/pdf-parser'
import { extractSkillsFromText } from '@/lib/local/extract-skills'
import { predictRole } from '@/lib/local/predict-role'
import { buildMatchAnalyses, buildRoadmap, type InternshipRow } from '@/lib/local/match-analysis'
import { getEmbedding } from '@/lib/local/minilm'
import { computeSkillGaps } from '@/lib/embeddings'
import { parsePgVector } from '@/lib/vector-utils'
import { rankInternshipsHybrid, type InternshipDbRow } from '@/lib/internship-hybrid-match'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const INTERNSHIP_FETCH_LIMIT = 500
const MATCH_ROWS_INSERT = 10
const ANALYSIS_TOP = 5

export async function POST(req: NextRequest) {
  try {
    // 1. Check for missing environment variables
    const checkKeys = ['SUPABASE_SERVICE_ROLE_KEY', 'OPENAI_API_KEY', 'GROQ_API_KEY']
    for (const key of checkKeys) {
      if (!process.env[key]) {
        console.error(`Missing Environment Variable: ${key}`)
        return NextResponse.json({ error: `Environment Error: ${key} is not configured.` }, { status: 400 })
      }
    }

    const { userId, sessionId, filePath } = await req.json()
    console.log(`Processing Resume: ${filePath} (User: ${userId}, Session: ${sessionId})`)

    if (!filePath) {
      return NextResponse.json({ error: 'filePath is required' }, { status: 400 })
    }

    const { data: fileData, error: dlError } = await supabase.storage
      .from('resumes')
      .download(filePath)
    if (dlError || !fileData) {
      return NextResponse.json({ error: dlError?.message || 'File download failed' }, { status: 500 })
    }

    const buffer = Buffer.from(await fileData.arrayBuffer())
    const baseName = filePath.split('/').pop() || 'resume.pdf'

    let resumeText: string
    try {
      resumeText = await extractResumeText(buffer, baseName)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to read resume file.'
      return NextResponse.json({ error: msg }, { status: 500 })
    }

    const extracted = await extractSkillsFromText(resumeText)
    const role = predictRole(extracted.skills)
    const embeddingInput = [...extracted.skills, ...extracted.domains].join(' ')
    const embedding = await getEmbedding(embeddingInput)

    const effectiveUserId = userId ?? null

    const { data: internshipRowsRaw, error: internErr } = await supabase
      .from('internships')
      .select('id, title, company, location, required_skills, description, embedding')
      .limit(INTERNSHIP_FETCH_LIMIT)

    if (internErr) {
      return NextResponse.json({ error: internErr.message }, { status: 500 })
    }

    const pool = (internshipRowsRaw ?? []) as InternshipDbRow[]
    const ranked = rankInternshipsHybrid(pool, extracted.skills, embedding, {
      limit: Math.max(MATCH_ROWS_INSERT, ANALYSIS_TOP + 5),
      vectorWeight: 0.45,
    })

    const topForDb = ranked.slice(0, MATCH_ROWS_INSERT)
    const topForAnalysis = ranked.slice(0, ANALYSIS_TOP)

    const embMap = new Map<string, number[]>()
    for (const r of topForAnalysis) {
      const p = parsePgVector(r.embedding)
      if (p?.length) embMap.set(String(r.id), p)
    }

    const internshipRows: InternshipRow[] = topForAnalysis.map((r) => ({
      id: String(r.id),
      title: r.title ?? '',
      company: r.company ?? '',
      location: r.location ?? null,
      required_skills: r.normalizedRequired,
      description: r.description ?? null,
      similarity: r.hybridScore,
    }))

    let analyses = buildMatchAnalyses(extracted.skills, internshipRows, embedding, embMap).sort(
      (a, b) => b.overall_pct - a.overall_pct
    )
    const topAnalyses = analyses.slice(0, ANALYSIS_TOP)
    const first = topAnalyses[0]
    const roadmap = buildRoadmap(first?.missing_skills ?? [], first?.title ?? 'this internship')
    analyses = topAnalyses

    const analysisPayload = {
      detected_role: role.predicted_role,
      confidence: role.confidence,
      alternate_roles: role.alternate_roles,
      summary: extracted.summary,
      skills: extracted.skills,
      domains: extracted.domains,
      experience_level: extracted.experience_level,
      matches: analyses,
      roadmap,
    }

    if (effectiveUserId) {
      const payload = {
        id: effectiveUserId,
        skills: extracted.skills ?? [],
        experience_level: extracted.experience_level ?? 'Software',
        resume_text: resumeText,
        resume_embedding: embedding,
        predicted_role: role.predicted_role,
        resume_summary: extracted.summary,
        role_confidence: role.confidence,
        alternate_roles: role.alternate_roles || [],
        analysis_payload: analysisPayload,
        updated_at: new Date().toISOString(),
      }
      const { error: profileErr } = await supabase.from('profiles').upsert(payload)
      if (profileErr) {
        return NextResponse.json({ error: profileErr.message }, { status: 500 })
      }
    } else {
      const guestPayload = {
        session_id: sessionId ?? null,
        is_guest: true,
        user_id: null,
        resume_text: resumeText,
        resume_embedding: embedding,
        skills: extracted.skills ?? [],
        experience_level: extracted.experience_level ?? 'Software',
        predicted_role: role.predicted_role,
        resume_summary: extracted.summary,
        role_confidence: role.confidence,
        alternate_roles: role.alternate_roles || [],
        analysis_payload: analysisPayload,
        created_at: new Date().toISOString(),
      }
      const { error: resumeErr } = await supabase.from('resumes').insert(guestPayload)
      if (resumeErr) {
        return NextResponse.json({ error: resumeErr.message }, { status: 500 })
      }
    }

    if (effectiveUserId) {
      await supabase.from('matches').delete().eq('user_id', effectiveUserId)
    } else if (sessionId) {
      await supabase.from('matches').delete().eq('session_id', sessionId)
    }

    const matchRows = topForDb.map((r) => ({
      user_id: effectiveUserId,
      session_id: effectiveUserId ? null : sessionId,
      internship_id: r.id,
      similarity_score: r.hybridScore,
      skill_gaps: computeSkillGaps(extracted.skills ?? [], r.normalizedRequired),
    }))

    if (matchRows.length > 0) {
      const { error: rowsErr } = await supabase.from('matches').insert(matchRows)
      if (rowsErr) {
        return NextResponse.json({ error: rowsErr.message }, { status: 500 })
      }
    }

    return NextResponse.json({
      success: true,
      detected_role: role.predicted_role,
      confidence: role.confidence,
      alternate_roles: role.alternate_roles,
      summary: extracted.summary,
      skills: extracted.skills,
      experience_level: extracted.experience_level,
      domains: extracted.domains,
      matches_count: topForDb.length,
      analysis: {
        matches: analyses,
        roadmap,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
