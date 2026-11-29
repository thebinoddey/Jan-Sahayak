import type {
  Scheme,
  UserProfile,
  ValidationIssue,
  ValidationResult,
} from '../types/assistant';

export const VALID_INDIAN_STATES = new Set<string>([
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]);

const VALID_GENDERS = new Set(['female', 'male', 'other']);
const VALID_EDUCATION = new Set(['school', 'college', 'graduate', 'none']);

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateUserProfile(profile: UserProfile): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (profile.age !== undefined) {
    if (typeof profile.age !== 'number' || !Number.isFinite(profile.age)) {
      issues.push({
        field: 'age',
        code: 'invalid_type',
        message: 'Age must be a valid number.',
      });
    } else if (profile.age < 0 || profile.age > 120) {
      issues.push({
        field: 'age',
        code: 'out_of_range',
        message: 'Age must be between 0 and 120 years.',
      });
    }
  }

  if (profile.annualIncome !== undefined) {
    if (
      typeof profile.annualIncome !== 'number' ||
      !Number.isFinite(profile.annualIncome)
    ) {
      issues.push({
        field: 'annualIncome',
        code: 'invalid_type',
        message: 'Annual income must be a valid number.',
      });
    } else if (profile.annualIncome < 0 || profile.annualIncome > 100_000_000) {
      issues.push({
        field: 'annualIncome',
        code: 'out_of_range',
        message: 'Annual income cannot be negative or unrealistically high.',
      });
    }
  }

  if (profile.state !== undefined) {
    if (typeof profile.state !== 'string' || !profile.state.trim()) {
      issues.push({
        field: 'state',
        code: 'invalid_type',
        message: 'State must be a non-empty string.',
      });
    } else if (!VALID_INDIAN_STATES.has(profile.state.trim())) {
      issues.push({
        field: 'state',
        code: 'unsupported_value',
        message: `Unrecognized Indian state or UT: "${profile.state}".`,
      });
    }
  }

  if (profile.gender !== undefined && !VALID_GENDERS.has(profile.gender)) {
    issues.push({
      field: 'gender',
      code: 'unsupported_value',
      message: 'Gender must be female, male, or other.',
    });
  }

  if (
    profile.educationLevel !== undefined &&
    !VALID_EDUCATION.has(profile.educationLevel)
  ) {
    issues.push({
      field: 'educationLevel',
      code: 'unsupported_value',
      message: 'Unsupported education level.',
    });
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function validateSchemeRecord(scheme: Scheme): ValidationResult {
  const issues: ValidationIssue[] = [];

  const requiredStrings: (keyof Scheme)[] = [
    'id',
    'name',
    'shortName',
    'department',
    'purpose',
    'benefits',
    'officialUrl',
    'portalName',
  ];

  for (const key of requiredStrings) {
    const val = scheme[key];
    if (typeof val !== 'string' || !val.trim()) {
      issues.push({
        field: key,
        code: 'missing_required',
        message: `Scheme is missing mandatory field "${key}".`,
      });
    }
  }

  if (scheme.officialUrl && !isValidHttpUrl(scheme.officialUrl)) {
    issues.push({
      field: 'officialUrl',
      code: 'invalid_url',
      message: `Invalid officialUrl "${scheme.officialUrl}".`,
    });
  }

  const rules = scheme.eligibilityRules;
  if (!rules || typeof rules !== 'object') {
    issues.push({
      field: 'eligibilityRules',
      code: 'missing_required',
      message: 'Scheme is missing eligibilityRules.',
    });
  } else {
    if (rules.minAge !== undefined && rules.minAge < 0) {
      issues.push({
        field: 'eligibilityRules.minAge',
        code: 'out_of_range',
        message: 'minAge cannot be negative.',
      });
    }
    if (rules.maxAge !== undefined && rules.maxAge < 0) {
      issues.push({
        field: 'eligibilityRules.maxAge',
        code: 'out_of_range',
        message: 'maxAge cannot be negative.',
      });
    }
    if (
      rules.minAge !== undefined &&
      rules.maxAge !== undefined &&
      rules.minAge > rules.maxAge
    ) {
      issues.push({
        field: 'eligibilityRules',
        code: 'conflicting_rules',
        message: 'minAge cannot exceed maxAge.',
      });
    }
    if (rules.maxIncome !== undefined && rules.maxIncome < 0) {
      issues.push({
        field: 'eligibilityRules.maxIncome',
        code: 'out_of_range',
        message: 'maxIncome cannot be negative.',
      });
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function validateSchemesCatalog(schemes: Scheme[]): {
  valid: boolean;
  errorsBySchemeId: Record<string, ValidationIssue[]>;
} {
  const errorsBySchemeId: Record<string, ValidationIssue[]> = {};
  let valid = true;

  for (const scheme of schemes) {
    const res = validateSchemeRecord(scheme);
    if (!res.valid) {
      valid = false;
      errorsBySchemeId[scheme.id || '(unknown)'] = res.issues;
    }
  }

  return { valid, errorsBySchemeId };
}
