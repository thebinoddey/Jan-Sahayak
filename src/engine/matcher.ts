import { SCHEMES } from '../data/schemes';
import type {
  IssueContext,
  IssueResolutionPlan,
  LanguageCode,
  SchemeMatch,
  UserProfile,
} from '../types/assistant';
import { evaluateEligibility } from './eligibility';
import { buildRecommendationReason } from './explanations';
import { rankSchemes } from './ranking';

export interface MatchOptions {
  language?: LanguageCode;
  includeIneligible?: boolean;
  limit?: number;
}

/**
 * Evaluates eligibility and ranks schemes independently.
 * Never treats relevance score as proof of eligibility, and never excludes
 * potentially relevant schemes solely because user information is incomplete.
 */
export function matchSchemes(
  profile: UserProfile,
  options?: MatchOptions
): SchemeMatch[] {
  const language = options?.language ?? 'en-IN';
  const limit = options?.limit ?? 3;
  const includeIneligible = options?.includeIneligible ?? false;

  const ranked = rankSchemes(SCHEMES, profile);

  const combined = ranked.map((item) => {
    const eligibility = evaluateEligibility(item.scheme, profile);
    return {
      ...item,
      eligibility,
    };
  });

  // Prioritize relevant non-ineligible schemes; keep incomplete-info schemes
  const candidates = includeIneligible
    ? combined
    : combined.filter((c) => c.eligibility.status !== 'ineligible');

  const statusPriority: Record<string, number> = {
    eligible: 3,
    potentially_eligible: 2,
    insufficient_information: 1,
    ineligible: 0,
  };

  candidates.sort((a, b) => {
    if (b.relevanceScore !== a.relevanceScore) {
      return b.relevanceScore - a.relevanceScore;
    }
    return (
      (statusPriority[b.eligibility.status] ?? 0) -
      (statusPriority[a.eligibility.status] ?? 0)
    );
  });

  const relevantOnly = candidates.filter((c) => c.relevanceScore > 0);
  const finalPool = relevantOnly.length > 0 ? relevantOnly : candidates;

  return finalPool.slice(0, limit).map((item) => ({
    scheme: item.scheme,
    relevanceScore: item.relevanceScore,
    eligibility: item.eligibility,
    matchReason: buildRecommendationReason(
      item.scheme,
      item.eligibility,
      item.relevanceReasons,
      language
    ),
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
    const relevant =
      matchedIssues.length > 0 ? matchedIssues : matchedScheme.commonIssues;

    return {
      schemeName: matchedScheme.shortName,
      statusType,
      likelyCauses: relevant.map(
        (i) => `Possible cause (${i.symptom}): ${i.likelyCause}`
      ),
      actionSteps: [
        ...matchedScheme.trackingSteps,
        ...relevant.map((i) => i.nextStep),
        `If unresolved after checking the official portal, contact helpline ${matchedScheme.helpline} or file a grievance on CPGRAMS (pgportal.gov.in).`,
      ],
      portalUrl: matchedScheme.officialUrl,
      portalName: matchedScheme.portalName,
      helpline: matchedScheme.helpline,
      grievancePortal: 'https://pgportal.gov.in/',
    };
  }

  // Cautious, symptom-scoped guidance for unknown schemes (no unfounded DBT/NPCI assumptions)
  const likelyCauses: string[] = [];
  const actionSteps: string[] = [
    'Log in to the official scheme portal using your Application / Registration ID and read the exact status remark.',
  ];

  if (ctx.issueCategory === 'payment_dbt') {
    likelyCauses.push(
      'Possible cause: Bank account DBT/NPCI seeding or PFMS payment processing may still be pending.'
    );
    actionSteps.push(
      'If payment was marked sent, check PFMS (pfms.nic.in) or ask your bank branch whether DBT mapping is active.'
    );
  } else if (ctx.issueCategory === 'aadhaar_ekyc') {
    likelyCauses.push(
      'Possible cause: Aadhaar e-KYC or demographic name/DOB match may require verification.'
    );
    actionSteps.push(
      'Verify whether e-KYC is marked complete on the official scheme portal.'
    );
  } else if (ctx.issueCategory === 'document_verification') {
    likelyCauses.push(
      'Possible cause: An uploaded certificate (income, caste, or land record) may be unclear, expired, or awaiting officer review.'
    );
    actionSteps.push(
      'Check if the portal shows a "Defective" or re-upload prompt and keep original certificates ready.'
    );
  } else if (ctx.issueCategory === 'portal_error') {
    likelyCauses.push(
      'Possible cause: Temporary portal downtime, OTP delay, or session timeout.'
    );
    actionSteps.push(
      'Try again during off-peak hours or visit your nearest CSC (Jan Seva Kendra) for assisted status checking.'
    );
  } else {
    likelyCauses.push(
      'Possible cause: Local officer or department verification may still be in queue.',
      'Possible cause: A required document or portal step may need attention — check the exact remark on the official portal.'
    );
  }

  actionSteps.push(
    'If the remark is unclear or delayed beyond normal timelines, contact the scheme helpline or file a grievance at CPGRAMS (pgportal.gov.in).'
  );

  return {
    schemeName: ctx.schemeName ?? 'Your Government Scheme Application',
    statusType,
    likelyCauses,
    actionSteps,
    portalUrl: 'https://pgportal.gov.in/',
    portalName: 'CPGRAMS / Official Scheme Portal',
    helpline: '1967 / 1800-11-1555 (Check your specific scheme helpline on myscheme.gov.in)',
    grievancePortal: 'https://pgportal.gov.in/',
  };
}
