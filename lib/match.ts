async function findMatchingInternships(
    supabase: any,
    resumeEmbedding: number[]
) {
    const { data, error } = await supabase.rpc('match_internships', {
        query_embedding: resumeEmbedding,
        match_threshold: 0.5,
        match_count: 10
    })
    if (error) throw error
    return data
}