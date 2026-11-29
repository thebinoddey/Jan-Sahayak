import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../data/languages';
import { SCHEMES } from '../data/schemes';
import type { Scheme } from '../types/assistant';
import { createInitialSession, processUserTurn } from './dialogue';
import { evaluateEligibility } from './eligibility';
import { buildIssueResolutionPlan, matchSchemes } from './matcher';
import { parseUtterance } from './nlu';
import { rankSchemes } from './ranking';
import { validateSchemesCatalog, validateUserProfile } from './validation';

describe('Scheme Database & Validation', () => {
  it('contains at least 10 schemes covering all target user groups and clear verification labels', () => {
    expect(SCHEMES.length).toBeGreaterThanOrEqual(10);
    const categories = new Set(SCHEMES.map((s) => s.category));
    expect(categories).toEqual(
      new Set(['agriculture', 'scholarship', 'women', 'employment', 'welfare'])
    );

    const verifiedCount = SCHEMES.filter(
      (s) => s.verificationStatus === 'verified_official'
    ).length;
    const sampleCount = SCHEMES.filter(
      (s) => s.verificationStatus === 'sample_data'
    ).length;
    expect(verifiedCount).toBeGreaterThanOrEqual(10);
    expect(sampleCount).toBeGreaterThanOrEqual(1);
  });

  it('validates the entire scheme catalog without errors', () => {
    const res = validateSchemesCatalog(SCHEMES);
    expect(res.valid).toBe(true);
    expect(Object.keys(res.errorsBySchemeId)).toHaveLength(0);
  });

  it('rejects invalid user profile values', () => {
    expect(validateUserProfile({ age: -5 }).valid).toBe(false);
    expect(validateUserProfile({ age: 150 }).valid).toBe(false);
    expect(validateUserProfile({ annualIncome: -1000 }).valid).toBe(false);
    expect(validateUserProfile({ state: 'Atlantis' }).valid).toBe(false);
    expect(
      validateUserProfile({ age: 25, annualIncome: 150000, state: 'Rajasthan' }).valid
    ).toBe(true);
  });
});

describe('Multilingual & Dialect NLU', () => {
  it('understands Hinglish code-switching with age, state, and land ownership', () => {
    const parsed = parseUtterance(
      'Main Rajasthan se hoon, kisan hoon, age 34, apni zameen hai'
    );
    expect(parsed.extractedProfile.state).toBe('Rajasthan');
    expect(parsed.extractedProfile.userGroup).toBe('farmer');
    expect(parsed.extractedProfile.age).toBe(34);
    expect(parsed.extractedProfile.landOwner).toBe(true);
  });

  it('detects Rajasthani, Punjabi, Bengali, Tamil, and Hindi inputs with Unicode matras intact', () => {
    const raj = parseUtterance('म्हारो पीएम किसान रो पईसो अटक गयो है');
    expect(raj.detectedScriptLanguage).toBe('raj-IN');
    expect(raj.intent).toBe('issue_help');
    expect(raj.issueStatusType).toBe('stuck');
    expect(raj.mentionedScheme?.id).toBe('pm-kisan');

    const pa = parseUtterance('ਮੈਂ ਪੰਜਾਬ ਤੋਂ ਕਿਸਾਨ ਹਾਂ');
    expect(pa.detectedScriptLanguage).toBe('pa-IN');
    expect(pa.extractedProfile.state).toBe('Punjab');
    expect(pa.extractedProfile.userGroup).toBe('farmer');
    expect(pa.isLowMeaning).toBe(false);

    const bn = parseUtterance('আমি কলেজের ছাত্র, আমার পড়াশোনার জন্য বৃত্তি দরকার');
    expect(bn.detectedScriptLanguage).toBe('bn-IN');
    expect(bn.extractedProfile.userGroup).toBe('student');
    expect(bn.isLowMeaning).toBe(false);

    const ta = parseUtterance('நான் விவசாயி, பயிர் காப்பீடு வேண்டும்');
    expect(ta.detectedScriptLanguage).toBe('ta-IN');
    expect(ta.extractedProfile.userGroup).toBe('farmer');
    expect(ta.isLowMeaning).toBe(false);

    const hi = parseUtterance('मुझे छात्रवृत्ति चाहिए, मैं कॉलेज में पढ़ता हूँ');
    expect(hi.detectedScriptLanguage).toBe('hi-IN');
    expect(hi.extractedProfile.userGroup).toBe('student');
    expect(hi.intent).toBe('discover_schemes');
  });

  it('handles negation, years vs income, and 2-letter state codes safely', () => {
    const negIssue = parseUtterance('My application is not rejected');
    expect(negIssue.issueStatusType).toBeUndefined();
    expect(negIssue.intent).not.toBe('issue_help');

    const negFarmer = parseUtterance('I am not a farmer');
    expect(negFarmer.extractedProfile.userGroup).toBeUndefined();

    const yearText = parseUtterance('I applied in 2024');
    expect(yearText.extractedProfile.annualIncome).toBeUndefined();

    const signUpText = parseUtterance('How do I sign up for this?');
    expect(signUpText.extractedProfile.state).toBeUndefined();
  });

  it('parses Indian income expressions and flags invalid age/income', () => {
    expect(parseUtterance('1.5 lakh').extractedProfile.annualIncome).toBe(150000);
    expect(parseUtterance('around 80 hazar').extractedProfile.annualIncome).toBe(80000);

    const badAge = parseUtterance('My age is -5');
    expect(badAge.invalidEntities.some((e) => e.field === 'age')).toBe(true);
    expect(badAge.uncertainty.isUncertain).toBe(true);
  });
});

describe('Deterministic Eligibility Engine', () => {
  const sampleScheme: Scheme = {
    ...SCHEMES[0],
    id: 'test-strict-scheme',
    eligibilityRules: {
      minAge: 18,
      maxAge: 35,
      maxIncome: 250000,
      allowedStates: ['Rajasthan'],
      requiresStudent: true,
    },
  };

  it('returns eligible when all mandatory criteria are satisfied', () => {
    const res = evaluateEligibility(sampleScheme, {
      age: 22,
      annualIncome: 150000,
      state: 'Rajasthan',
      userGroup: 'student',
      educationLevel: 'college',
    });
    expect(res.status).toBe('eligible');
    expect(res.failedRequirements).toHaveLength(0);
  });

  it('returns ineligible when age, income, or state fails strictly (no tolerances)', () => {
    expect(
      evaluateEligibility(sampleScheme, {
        age: 36,
        annualIncome: 150000,
        state: 'Rajasthan',
        userGroup: 'student',
      }).status
    ).toBe('ineligible');

    expect(
      evaluateEligibility(sampleScheme, {
        age: 22,
        annualIncome: 260000,
        state: 'Rajasthan',
        userGroup: 'student',
      }).status
    ).toBe('ineligible');

    expect(
      evaluateEligibility(sampleScheme, {
        age: 22,
        annualIncome: 150000,
        state: 'Punjab',
        userGroup: 'student',
      }).status
    ).toBe('ineligible');
  });

  it('returns insufficient_information when mandatory fields are missing or rules incomplete', () => {
    const missingRes = evaluateEligibility(sampleScheme, {
      userGroup: 'student',
    });
    expect(missingRes.status).toBe('insufficient_information');
    expect(missingRes.missingInformation.length).toBeGreaterThan(0);

    const incompleteScheme: Scheme = {
      ...sampleScheme,
      eligibilityRules: {},
    };
    expect(
      evaluateEligibility(incompleteScheme, { age: 22, state: 'Rajasthan' }).status
    ).toBe('insufficient_information');
  });

  it('returns potentially_eligible when structured rules pass but unverified portal criteria remain', () => {
    const portalScheme: Scheme = {
      ...sampleScheme,
      eligibilityRules: {
        minAge: 18,
        unverifiedRequirements: ['Not an income-tax payer'],
      },
    };
    const res = evaluateEligibility(portalScheme, { age: 25 });
    expect(res.status).toBe('potentially_eligible');
  });
});

describe('Separated Ranking & Matching', () => {
  it('never returns more than 3 schemes and attaches eligibility evaluation', () => {
    const matches = matchSchemes({
      userGroup: 'women',
      gender: 'female',
      age: 22,
      annualIncome: 120000,
    });
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.length).toBeLessThanOrEqual(3);
    expect(matches[0].eligibility).toBeDefined();
  });

  it('keeps relevant schemes with insufficient_information instead of excluding them', () => {
    const matches = matchSchemes({ userGroup: 'student' });
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].eligibility?.status).toBe('insufficient_information');
  });

  it('prioritizes verified schemes over sample schemes in ranking', () => {
    const ranked = rankSchemes(SCHEMES, { userGroup: 'farmer', landOwner: true });
    expect(ranked[0].scheme.verificationStatus).toBe('verified_official');
  });
});

describe('7-Step Voice Dialogue Flow & Guardrails', () => {
  it('starts with welcome message, asks consent, collects one detail at a time, confirms, and recommends <=3 schemes', () => {
    let state = createInitialSession('en-IN');
    expect(state.messages[0].text).toContain('Namaste, I can help you');

    let res = processUserTurn(state, 'I am a college student looking for scholarship');
    state = res.nextState;
    expect(state.step).toBe('consent');
    expect(state.messages[state.messages.length - 1].cardType).toBe('consent');

    res = processUserTurn(state, 'Yes, I agree');
    state = res.nextState;
    expect(state.consentGiven).toBe(true);
    expect(state.step).toBe('collect_details');
    expect(state.pendingQuestionKey).toBe('state');

    res = processUserTurn(state, 'Rajasthan');
    state = res.nextState;
    expect(state.pendingQuestionKey).toBe('age');

    res = processUserTurn(state, '20');
    state = res.nextState;
    expect(state.pendingQuestionKey).toBe('annualIncome');

    res = processUserTurn(state, '1.5 lakh');
    state = res.nextState;
    expect(state.step).toBe('confirm_details');
    expect(state.messages[state.messages.length - 1].cardType).toBe('confirmation');

    res = processUserTurn(state, 'No, my age is 22');
    state = res.nextState;
    expect(state.step).toBe('confirm_details');
    expect(state.profile.age).toBe(22);

    res = processUserTurn(state, 'Yes, correct');
    state = res.nextState;
    expect(state.step).toBe('recommend_schemes');
    const recMsg = state.messages[state.messages.length - 1];
    expect(recMsg.schemes).toBeDefined();
    expect(recMsg.schemes!.length).toBeGreaterThan(0);
    expect(recMsg.schemes!.length).toBeLessThanOrEqual(3);

    res = processUserTurn(state, 'How to apply for the first one');
    state = res.nextState;
    expect(state.step).toBe('summary');
    const stepMsg = state.messages[state.messages.length - 1];
    expect(stepMsg.cardType).toBe('apply_steps');
    expect(stepMsg.text).toContain(LANGUAGES['en-IN'].closingQuestion);
  });

  it('handles multiple details in one message and rejects invalid age cleanly', () => {
    let state = createInitialSession('en-IN');
    state = processUserTurn(state, 'I am a student').nextState;
    state = processUserTurn(state, 'Yes, I agree').nextState;

    const badRes = processUserTurn(state, 'My age is -5');
    expect(badRes.nextState.profile.age).toBeUndefined();
    expect(badRes.assistantMessages[0].text.toLowerCase()).toContain('valid');

    const multiRes = processUserTurn(
      badRes.nextState,
      'I live in Rajasthan, age 21, income 1.2 lakh'
    );
    expect(multiRes.nextState.profile.state).toBe('Rajasthan');
    expect(multiRes.nextState.profile.age).toBe(21);
    expect(multiRes.nextState.profile.annualIncome).toBe(120000);
    expect(multiRes.nextState.step).toBe('confirm_details');
  });

  it('respects declined consent and still offers general schemes without collecting personal data', () => {
    let state = createInitialSession('en-IN');
    state = processUserTurn(state, 'I am a farmer').nextState;
    expect(state.step).toBe('consent');

    state = processUserTurn(state, 'No, skip personal details').nextState;
    expect(state.consentGiven).toBe(false);
    expect(state.step).toBe('recommend_schemes');
    expect(state.profile.age).toBeUndefined();
    expect(state.profile.annualIncome).toBeUndefined();
  });

  it('handles Step 6 pending/rejected/stuck application issues without unfounded DBT assumptions', () => {
    let state = createInitialSession('en-IN');
    state = processUserTurn(state, 'My NSP scholarship application is pending').nextState;
    const reply = state.messages[state.messages.length - 1];
    expect(reply.cardType).toBe('issue_resolution');
    expect(reply.issueResolution?.schemeName).toContain('Post Matric');
    expect(reply.issueResolution?.actionSteps.length).toBeGreaterThanOrEqual(2);
    expect(reply.text).toContain(LANGUAGES['en-IN'].closingQuestion);

    const genericPlan = buildIssueResolutionPlan({
      statusType: 'pending',
      issueCategory: 'general',
    });
    expect(
      genericPlan.likelyCauses.some((c) => c.toLowerCase().includes('npci'))
    ).toBe(false);
  });

  it('handles background noise / unclear speech politely without corrupting state', () => {
    const initial = createInitialSession('en-IN');
    const res = processUserTurn(initial, '...', {
      speechConfidence: 0.2,
      backgroundNoiseHigh: true,
    });
    expect(res.nextState.step).toBe('welcome');
    expect(res.assistantMessages[0].text).toBe(LANGUAGES['en-IN'].noisePrompt);
  });
});
