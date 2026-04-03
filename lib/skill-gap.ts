function computeSkillGaps(
    userSkills: string[],
    requiredSkills: string[]
): string[] {
    const userSkillsLower = userSkills.map(s => s.toLowerCase())
    return requiredSkills.filter(
        req => !userSkillsLower.includes(req.toLowerCase())
    )
}