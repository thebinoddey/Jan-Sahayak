import { SCHEMES } from '../data/schemes';
import type {
  IssueContext,
  IssueResolutionPlan,
  Scheme,
  SchemeMatch,
  UserProfile,
} from '../types/assistant';

/**
 * Matches up to 3 potentially relevant government schemes from the database.
 * Never guarantees eligibility and always surfaces clear verification cautions.
 */
export function matchSchemes(profile: UserProfile): SchemeMatch[] {
  const scored: { scheme: Scheme; score: number; reason: string }[] = [];

  for (const scheme of SCHEMES) {
    let score = 0;
    const reasons: string[] = [];

    // Hard exclusions first (avoid showing obviously mismatched schemes)
    if (
      scheme.eligibilityRules.gender === 'female' &&
      profile.gender === 'male'
    ) {
      continue;
    }
    if (
      scheme.eligibilityRules.maxAge !== undefined &&
      profile.age !== undefined &&
      profile.age > scheme.eligibilityRules.maxAge + 2
    ) {
      continue;
    }
    if (
      scheme.eligibilityRules.minAge !== undefined &&
      profile.age !== undefined &&
      profile.age < scheme.eligibilityRules.minAge - 1
    ) {
      continue;
    }
    if (
      scheme.eligibilityRules.maxIncome !== undefined &&
      profile.annualIncome !== undefined &&
      profile.annualIncome > scheme.eligibilityRules.maxIncome * 1.25
    ) {
      continue;
    }

    // Group affinity
    if (profile.userGroup && scheme.targetGroups.includes(profile.userGroup)) {
      score += 40;
      const groupLabels: Record<string, string> = {
        student: 'designed for students',
        farmer: 'made for farmers',
        women: 'supports women',
        youth: 'built for youth & job-seekers',
        family: 'helps low-income households',
      };
      reasons.push(groupLabels[profile.userGroup] ?? 'matches your need');
    }

    // Gender match boost for women-specific schemes
    if (profile.gender === 'female' && scheme.eligibilityRules.gender === 'female') {
      score += 20;
      reasons.push('specifically supports women applicants');
    }

    // Income fit
    if (
      profile.annualIncome !== undefined &&
      scheme.eligibilityRules.maxIncome !== undefined &&
      profile.annualIncome <= scheme.eligibilityRules.maxIncome
    ) {
      score += 18;
      reasons.push(
        `family income (₹${profile.annualIncome.toLocaleString('en-IN')}) falls within the typical scheme limit`
      );
    }

    // Land fit for farmers
    if (profile.landOwner === true && scheme.eligibilityRules.requiresLand) {
      score += 15;
      reasons.push('fits landholding farmers');
    } else if (profile.landOwner === false && scheme.eligibilityRules.requiresLand) {
      // Tenant farmers are still covered in PMFBY/KCC, less so PM-KISAN
      if (scheme.id === 'pm-kisan') {
        score -= 25;
      }
    }

    // Student education match
    if (
      profile.educationLevel &&
      ['school', 'college', 'graduate'].includes(profile.educationLevel) &&
      scheme.eligibilityRules.requiresStudent
    ) {
      score += 15;
    }

    // Prefer verified official schemes slightly over illustrative sample data when scores tie
    if (scheme.verificationStatus === 'verified_official') {
      score += 8;
    }

    if (score > 10) {
      const matchReason =
        reasons.length > 0
          ? `Suggested because it ${reasons.join(' and ')}.`
          : 'Potentially relevant based on your profile.';
      scored.push({ scheme, score, reason: matchReason });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((item) => ({
    scheme: item.scheme,
    matchReason: item.reason,
    cautionNote:
      item.scheme.verificationStatus === 'verified_official'
        ? 'Potential match only — final eligibility is verified by the official portal/department.'
        : 'Sample prototype scheme for demonstration — verify real state rules on your state portal.',
  }));
}

export function buildIssueResolutionPlan(ctx: IssueContext): IssueResolutionPlan {
  const statusType = ctx.statusType ?? 'pending';
  const matchedScheme =
    (ctx.schemeId ? SCHEMES.find((s) => s.id === ctx.schemeId) : undefined) ??
    (ctx.schemeName
      ? SCHEMES.find(
          (s) =>
            s.shortName.toLowerCase().includes(ctx.schemeName!.toLowerCase()) ||
            s.name.toLowerCase().includes(ctx.schemeName!.toLowerCase())
        )
      : undefined);

  if (matchedScheme) {
    const matchedIssues = matchedScheme.commonIssues.filter(
      (i) => i.statusType === statusType
    );
    const fallbackIssues = matchedScheme.commonIssues;
    const relevant = matchedIssues.length > 0 ? matchedIssues : fallbackIssues;

    return {
      schemeName: matchedScheme.shortName,
      statusType,
      likelyCauses: relevant.map((i) => `${i.symptom}: ${i.likelyCause}`),
      actionSteps: [
        ...matchedScheme.trackingSteps,
        ...relevant.map((i) => i.nextStep),
        `If unresolved after checking the portal, contact helpline ${matchedScheme.helpline} or file a grievance on CPGRAMS (pgportal.gov.in).`,
      ],
      portalUrl: matchedScheme.officialUrl,
      portalName: matchedScheme.portalName,
      helpline: matchedScheme.helpline,
      grievancePortal: 'https://pgportal.gov.in/',
    };
  }

  return {
    schemeName: ctx.schemeName ?? 'Your Government Scheme Application',
    statusType,
    likelyCauses: [
      'Aadhaar e-KYC or bank account NPCI DBT seeding may be incomplete.',
      'Local officer (College / Patwari / Block / Panchayat) verification may still be in queue.',
      'A uploaded certificate (income, caste, or land record) may be blurry or expired.',
    ],
    actionSteps: [
      'Log in to the official scheme portal using your Application / Registration ID and read the exact remark.',
      'Visit your bank branch and ask them to verify that "Aadhaar NPCI DBT Mapper" is active on your account.',
      'If payment is sent but not received, check status on PFMS (pfms.nic.in -> Know Your Payment).',
      'Visit your nearest CSC (Jan Seva Kendra) or Block/District Nodal Officer with your application slip, or file a grievance at pgportal.gov.in.',
    ],
    portalUrl: 'https://pgportal.gov.in/',
    portalName: 'CPGRAMS / Official Scheme Portal',
    helpline: '1967 / 1800-11-1555 (Check your specific scheme helpline on myscheme.gov.in)',
    grievancePortal: 'https://pgportal.gov.in/',
  };
}
