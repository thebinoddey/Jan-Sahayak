import type { Scheme, UserProfile } from '../types/assistant';

export interface RankedScheme {
  scheme: Scheme;
  relevanceScore: number;
  relevanceReasons: string[];
}

const GROUP_LABELS: Record<string, string> = {
  student: 'designed for students',
  farmer: 'made for farmers',
  women: 'supports women',
  youth: 'built for youth & job-seekers',
  family: 'helps low-income households',
};

/**
 * Ranks schemes purely by relevance to the user's stated need, profile, and data quality.
 * Does NOT make eligibility decisions.
 */
export function rankSchemes(
  schemes: Scheme[],
  profile: UserProfile
): RankedScheme[] {
  const ranked: RankedScheme[] = [];

  for (const scheme of schemes) {
    let score = 0;
    const reasons: string[] = [];

    if (profile.userGroup && scheme.targetGroups.includes(profile.userGroup)) {
      score += 40;
      reasons.push(GROUP_LABELS[profile.userGroup] ?? 'matches your stated need');
    }

    if (profile.occupation && scheme.targetGroups.includes(profile.occupation as never)) {
      score += 10;
    }

    if (profile.gender === 'female' && scheme.eligibilityRules.gender === 'female') {
      score += 18;
      reasons.push('specifically supports women applicants');
    }

    if (
      profile.state &&
      scheme.eligibilityRules.allowedStates?.some(
        (s) => s.toLowerCase() === profile.state!.toLowerCase()
      )
    ) {
      score += 15;
      reasons.push(`available in ${profile.state}`);
    }

    if (profile.landOwner === true && scheme.eligibilityRules.requiresLand) {
      score += 12;
      reasons.push('relevant for landholding farmers');
    }

    if (
      profile.educationLevel &&
      ['school', 'college', 'graduate'].includes(profile.educationLevel) &&
      scheme.eligibilityRules.requiresStudent
    ) {
      score += 12;
      reasons.push('aligns with your education level');
    }

    if (profile.isRural && scheme.eligibilityRules.ruralPriority) {
      score += 8;
      reasons.push('prioritizes rural households');
    }

    if (scheme.verificationStatus === 'verified_official') {
      score += 10;
    }

    ranked.push({
      scheme,
      relevanceScore: score,
      relevanceReasons: reasons,
    });
  }

  ranked.sort((a, b) => b.relevanceScore - a.relevanceScore);
  return ranked;
}
