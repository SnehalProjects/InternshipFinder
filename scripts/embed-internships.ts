import fetch from 'node-fetch';
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

// ─── ENV VALIDATION ────────────────────────────────────────────────
const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY!;
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY!;

if (!SUPABASE_URL || !SUPABASE_KEY || !RAPIDAPI_KEY) {
    throw new Error('Missing environment variables in .env file');
}

// ─── TYPES ─────────────────────────────────────────────────────────
type Job = {
    job_id: string;
    job_title?: string;
    employer_name?: string;
    job_description?: string;
    job_city?: string;
    job_state?: string;
    job_country?: string;
    job_is_remote?: boolean;
    job_min_salary?: number;
    job_max_salary?: number;
    job_salary_currency?: string;
    job_salary_period?: string;
    job_apply_link?: string;
    job_google_link?: string;
};

type Internship = {
    title: string;
    company: string;
    role: string;
    mode: 'remote' | 'hybrid' | 'on-site';
    location: string | null;
    description: string;
    required_skills: string[];
    stipend: string | null;
    duration: string;
    apply_url: string | null;
    source: string;
    embedding: null;
};

// ─── SUPABASE ──────────────────────────────────────────────────────
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ─── FETCH INTERNSHIPS ─────────────────────────────────────────────
async function fetchInternships(): Promise<Job[]> {
    const queries: string[] = [
        'software intern India',
        'data science intern India',
        'frontend intern India',
        'backend intern India',
        'machine learning intern India',
        'UI UX intern India',
        'marketing intern India',
        'business analyst intern India',
    ];

    const allJobs: Job[] = [];

    for (const query of queries) {
        console.log(`Fetching: "${query}"...`);

        const url = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(query)}&employment_types=INTERN&num_pages=1&date_posted=month`;

        const res = await fetch(url, {
            headers: {
                'X-RapidAPI-Key': RAPIDAPI_KEY,
                'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
            },
        });

        const data = await res.json() as { data?: Job[] };

        if (data.data && data.data.length > 0) {
            allJobs.push(...data.data);
            console.log(`  Found ${data.data.length} results`);
        } else {
            console.log(`  No results for this query`);
        }

        await sleep(500);
    }

    // Remove duplicates
    const seen = new Set<string>();
    const unique: Job[] = allJobs.filter((job: Job) => {
        if (seen.has(job.job_id)) return false;
        seen.add(job.job_id);
        return true;
    });

    console.log(`\nTotal unique internships: ${unique.length}`);
    return unique;
}

// ─── DETECT MODE ───────────────────────────────────────────────────
function detectMode(job: Job): 'remote' | 'hybrid' | 'on-site' {
    if (job.job_is_remote) return 'remote';

    const text = (job.job_description || '').toLowerCase();
    if (text.includes('hybrid')) return 'hybrid';
    if (text.includes('remote')) return 'remote';

    return 'on-site';
}

// ─── SKILLS EXTRACTION ─────────────────────────────────────────────
const SKILL_KEYWORDS: string[] = [
    'python', 'javascript', 'typescript', 'react', 'node.js', 'nodejs',
    'sql', 'java', 'c++', 'machine learning', 'deep learning', 'tensorflow',
    'pytorch', 'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'figma',
    'html', 'css', 'mongodb', 'postgresql', 'redis', 'git', 'linux',
    'flutter', 'swift', 'kotlin', 'excel', 'tableau', 'power bi',
    'vue', 'angular', 'django', 'fastapi', 'flask', 'rust', 'go',
    'graphql', 'next.js', 'tailwind', 'communication', 'leadership'
];

function extractSkills(description: string = ''): string[] {
    const lower = description.toLowerCase();
    return SKILL_KEYWORDS.filter((skill: string) => lower.includes(skill));
}

// ─── TRANSFORM JOB ─────────────────────────────────────────────────
function transformJob(job: Job): Internship {
    const description = job.job_description || '';

    const locationParts = [
        job.job_city,
        job.job_state,
        job.job_country
    ].filter(Boolean);

    const location = job.job_is_remote
        ? null
        : (locationParts.join(', ') || null);

    let stipend: string | null = null;

    if (job.job_min_salary && job.job_max_salary) {
        stipend = `${job.job_salary_currency || '$'}${job.job_min_salary}–${job.job_max_salary}/${job.job_salary_period || 'yr'}`;
    }

    return {
        title: job.job_title || 'Internship',
        company: job.employer_name || 'Unknown',
        role: job.job_title || 'Internship',
        mode: detectMode(job),
        location,
        description,
        required_skills: extractSkills(description),
        stipend,
        duration: '3–6 months',
        apply_url: job.job_apply_link || job.job_google_link || null,
        source: 'jsearch',
        embedding: null,
    };
}

// ─── INSERT INTO SUPABASE ──────────────────────────────────────────
async function insertBatch(records: Internship[]): Promise<void> {
    const valid = records.filter((r: Internship) => r.apply_url);

    if (valid.length === 0) {
        console.log('  Skipped batch — no valid apply_urls');
        return;
    }

    const { error } = await supabase
        .from('internships')
        .upsert(valid, { onConflict: 'apply_url' });

    if (error) {
        console.error('  Insert error:', error.message);
    } else {
        console.log(`  Inserted/updated ${valid.length} records`);
    }
}

// ─── MAIN ──────────────────────────────────────────────────────────
async function main(): Promise<void> {
    const { error: deleteError } = await supabase
        .from('internships')
        .delete()
        .eq('source', 'remoteok');

    if (deleteError) {
        console.error('Delete error:', deleteError.message);
    } else {
        console.log('Cleared old remoteok rows\n');
    }

    const jobs = await fetchInternships();

    const BATCH_SIZE = 20;

    for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
        const batch = jobs.slice(i, i + BATCH_SIZE).map(transformJob);
        await insertBatch(batch);
        console.log(`Progress: ${Math.min(i + BATCH_SIZE, jobs.length)}/${jobs.length}`);
    }

    console.log('\nSeeding complete!');

    const { count } = await supabase
        .from('internships')
        .select('*', { count: 'exact', head: true });

    console.log(`Total internships in DB: ${count}`);
}

// ─── UTILITY ───────────────────────────────────────────────────────
function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

main().catch(console.error);