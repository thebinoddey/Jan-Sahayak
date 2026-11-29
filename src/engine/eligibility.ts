import type {
  EligibilityEvaluation,
  EligibilityStatus,
  Scheme,
  UserProfile,
} from '../types/assistant';
import { validateSchemeRecord, validateUserProfile } from './validation';

/**
 * Deterministically evaluates a user's eligibility against a scheme's structured rules.
 * Never uses arbitrary age/income tolerances and never treats missing information as a failure.
 */
export function evaluateEligibility(
  scheme: Scheme,
  profile: UserProfile
): EligibilityEvaluation {
  const matchedRequirements: string[] = [];
  const failedRequirements: string[] = [];
  const missingInformation: string[] = [];
  const unverifiedRequirements: string[] = [
    ...(scheme.eligibilityRules.unverifiedRequirements ?? []),
  ];
  const ruleSources: string[] = [scheme.portalName, scheme.officialUrl].filter(Boolean);

  const schemeCheck = validateSchemeRecord(scheme);
  if (!schemeCheck.valid) {
    return {
      schemeId: scheme.id,
      status: 'insufficient_information',
      matchedRequirements,
      failedRequirements,
      missingInformation: ['Scheme eligibility rules are incomplete or invalid.'],
      unverifiedRequirements,
      explanation:
        'This scheme record has incomplete eligibility rules and cannot be evaluated reliably.',
      ruleSources,
    };
  }

  const profileCheck = validateUserProfile(profile);
  if (!profileCheck.valid) {
    return {
      schemeId: scheme.id,
      status: 'insufficient_information',
      matchedRequirements,
      failedRequirements,
      missingInformation: profileCheck.issues.map((i) => i.message),
      unverifiedRequirements,
      explanation: `Please correct invalid profile details: ${profileCheck.issues
        .map((i) => i.message)
        .join(' ')}`,
      ruleSources,
    };
  }

  const rules = scheme.eligibilityRules;
  const hasAnyStructuredRule =
    rules.minAge !== undefined ||
    rules.maxAge !== undefined ||
    rules.maxIncome !== undefined ||
    rules.gender === 'female' ||
    rules.requiresLand === true ||
    rules.requiresStudent === true ||
    rules.requiresRuralResidence === true ||
    Boolean(rules.stateScope) ||
    Boolean(rules.allowedStates?.length) ||
    Boolean(rules.requiredOccupations?.length);

  if (!hasAnyStructuredRule) {
    return {
      schemeId: scheme.id,
      status: 'insufficient_information',
      matchedRequirements,
      failedRequirements,
      missingInformation: ['Structured eligibility rules are not defined for this scheme.'],
      unverifiedRequirements,
      explanation:
        'Structured eligibility criteria are not available; please verify directly on the official portal.',
      ruleSources,
    };
  }

  // 1. Gender
  if (rules.gender === 'female') {
    if (profile.gender === undefined) {
      missingInformation.push('Gender (scheme is for women/female applicants)');
    } else if (profile.gender === 'female') {
      matchedRequirements.push('Applicant is female');
    } else {
      failedRequirements.push('Scheme is restricted to female applicants');
    }
  }

  // 2. Age (strict bounds, no tolerances)
  if (rules.minAge !== undefined || rules.maxAge !== undefined) {
    if (profile.age === undefined) {
      missingInformation.push('Age');
    } else {
      let ageOk = true;
      if (rules.minAge !== undefined && profile.age < rules.minAge) {
        failedRequirements.push(
          `Age (${profile.age}) is below the minimum age of ${rules.minAge}`
        );
        ageOk = false;
      }
      if (rules.maxAge !== undefined && profile.age > rules.maxAge) {
        failedRequirements.push(
          `Age (${profile.age}) exceeds the maximum age of ${rules.maxAge}`
        );
        ageOk = false;
      }
      if (ageOk) {
        const rangeText =
          rules.minAge !== undefined && rules.maxAge !== undefined
            ? `${rules.minAge}–${rules.maxAge} years`
            : rules.minAge !== undefined
              ? `${rules.minAge}+ years`
              : `up to ${rules.maxAge} years`;
        matchedRequirements.push(`Age (${profile.age}) is within ${rangeText}`);
      }
    }
  }

  // 3. Annual family income (strict cap, no tolerances)
  if (rules.maxIncome !== undefined) {
    if (profile.annualIncome === undefined) {
      missingInformation.push('Annual family income');
    } else if (profile.annualIncome <= rules.maxIncome) {
      matchedRequirements.push(
        `Annual income (₹${profile.annualIncome.toLocaleString('en-IN')}) is within ₹${rules.maxIncome.toLocaleString('en-IN')}`
      );
    } else {
      failedRequirements.push(
        `Annual income (₹${profile.annualIncome.toLocaleString('en-IN')}) exceeds the ₹${rules.maxIncome.toLocaleString('en-IN')} limit`
      );
    }
  }

  // 4. State / geographical restrictions
  const allowedStates =
    rules.allowedStates && rules.allowedStates.length > 0
      ? rules.allowedStates
      : rules.stateScope
        ? [rules.stateScope]
        : undefined;

  if (allowedStates && allowedStates.length > 0) {
    if (!profile.state) {
      missingInformation.push(`State of residence (restricted to ${allowedStates.join(', ')})`);
    } else if (
      allowedStates.some((s) => s.toLowerCase() === profile.state!.toLowerCase())
    ) {
      matchedRequirements.push(`State (${profile.state}) is covered`);
    } else {
      failedRequirements.push(
        `Scheme is restricted to ${allowedStates.join(', ')}, not ${profile.state}`
      );
    }
  }

  // 5. Land ownership
  if (rules.requiresLand) {
    if (profile.landOwner === undefined) {
      missingInformation.push('Farmland ownership status');
    } else if (profile.landOwner === true) {
      matchedRequirements.push('Owns cultivable farmland');
    } else {
      failedRequirements.push('Requires own cultivable farmland');
    }
  }

  // 6. Student status / education
  if (rules.requiresStudent) {
    const isStudent =
      profile.userGroup === 'student' ||
      profile.occupation === 'student' ||
      (profile.educationLevel !== undefined && profile.educationLevel !== 'none');

    if (
      profile.userGroup === undefined &&
      profile.occupation === undefined &&
      profile.educationLevel === undefined
    ) {
      missingInformation.push('Student / education enrollment status');
    } else if (isStudent) {
      matchedRequirements.push('Student / education enrollment indicated');
    } else {
      failedRequirements.push('Requires active student enrollment');
    }
  }

  // 7. Occupation
  if (rules.requiredOccupations && rules.requiredOccupations.length > 0) {
    if (!profile.occupation) {
      missingInformation.push('Occupation');
    } else if (rules.requiredOccupations.includes(profile.occupation)) {
      matchedRequirements.push(`Occupation (${profile.occupation}) matches`);
    } else {
      failedRequirements.push(
        `Requires occupation in: ${rules.requiredOccupations.join(', ')}`
      );
    }
  }

  // 8. Rural residence
  if (rules.requiresRuralResidence) {
    if (profile.isRural === undefined) {
      missingInformation.push('Rural / urban residence status');
    } else if (profile.isRural) {
      matchedRequirements.push('Rural residence indicated');
    } else {
      failedRequirements.push('Scheme is restricted to rural households');
    }
  }

  if (scheme.verificationStatus === 'sample_data') {
    unverifiedRequirements.push(
      'Sample prototype scheme — verify actual state rules on your official state portal'
    );
  }

  let status: EligibilityStatus;
  if (failedRequirements.length > 0) {
    status = 'ineligible';
  } else if (missingInformation.length > 0) {
    status = 'insufficient_information';
  } else if (unverifiedRequirements.length > 0) {
    status = 'potentially_eligible';
  } else {
    status = 'eligible';
  }

  let explanation: string;
  if (status === 'ineligible') {
    explanation = `Not eligible based on provided details: ${failedRequirements.join('; ')}.`;
  } else if (status === 'insufficient_information') {
    explanation = `More information is needed to check eligibility: ${missingInformation.join(', ')}.`;
  } else if (status === 'potentially_eligible') {
    explanation = `Provided details match known criteria, though official portal checks remain (${unverifiedRequirements[0]}).`;
  } else {
    explanation = 'All available mandatory profile criteria are satisfied.';
  }

  return {
    schemeId: scheme.id,
    status,
    matchedRequirements,
    failedRequirements,
    missingInformation,
    unverifiedRequirements,
    explanation,
    ruleSources,
  };
}
