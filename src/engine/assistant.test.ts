import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../data/languages';
import { SCHEMES } from '../data/schemes';
import { createInitialSession, processUserTurn } from './dialogue';
import { matchSchemes } from './matcher';
import { parseUtterance } from './nlu';

describe('Scheme Database', () => {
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

  it('detects Rajasthani, Punjabi, Bengali, Tamil, and Hindi inputs', () => {
    const raj = parseUtterance('म्हारो पीएम किसान रो पईसो अटक गयो है');
    expect(raj.detectedScriptLanguage).toBe('raj-IN');
    expect(raj.intent).toBe('issue_help');
    expect(raj.issueStatusType).toBe('stuck');
    expect(raj.mentionedScheme?.id).toBe('pm-kisan');

    const pa = parseUtterance('ਮੈਂ ਪੰਜਾਬ ਤੋਂ ਕਿਸਾਨ ਹਾਂ');
    expect(pa.detectedScriptLanguage).toBe('pa-IN');
    expect(pa.extractedProfile.state).toBe('Punjab');
    expect(pa.extractedProfile.userGroup).toBe('farmer');

    const bn = parseUtterance('আমি কলেজের ছাত্র, আমার পড়াশোনার জন্য বৃত্তি দরকার');
    expect(bn.detectedScriptLanguage).toBe('bn-IN');
    expect(bn.extractedProfile.userGroup).toBe('student');

    const ta = parseUtterance('நான் விவசாயி, பயிர் காப்பீடு வேண்டும்');
    expect(ta.detectedScriptLanguage).toBe('ta-IN');
    expect(ta.extractedProfile.userGroup).toBe('farmer');
  });

  it('parses Indian income expressions like 1.5 lakh and 80 hazar', () => {
    expect(parseUtterance('1.5 lakh').extractedProfile.annualIncome).toBe(150000);
    expect(parseUtterance('around 80 hazar').extractedProfile.annualIncome).toBe(80000);
  });
});

describe('7-Step Voice Dialogue Flow & Guardrails', () => {
  it('starts with welcome message, asks consent, collects one detail at a time, confirms, and recommends <=3 schemes', () => {
    let state = createInitialSession('en-IN');
    expect(state.messages[0].text).toContain('Namaste, I can help you');

    // Step 2: Express student need
    let res = processUserTurn(state, 'I am a college student looking for scholarship');
    state = res.nextState;
    expect(state.step).toBe('consent');
    expect(state.messages[state.messages.length - 1].cardType).toBe('consent');

    // Consent accepted -> asks one question (State)
    res = processUserTurn(state, 'Yes, I agree');
    state = res.nextState;
    expect(state.consentGiven).toBe(true);
    expect(state.step).toBe('collect_details');
    expect(state.pendingQuestionKey).toBe('state');

    // Give state -> asks age
    res = processUserTurn(state, 'Rajasthan');
    state = res.nextState;
    expect(state.pendingQuestionKey).toBe('age');

    // Give age -> asks income
    res = processUserTurn(state, '20');
    state = res.nextState;
    expect(state.pendingQuestionKey).toBe('annualIncome');

    // Give income -> enters confirmation step
    res = processUserTurn(state, '1.5 lakh');
    state = res.nextState;
    expect(state.step).toBe('confirm_details');
    expect(state.messages[state.messages.length - 1].cardType).toBe('confirmation');

    // Misheard correction: fix age to 22
    res = processUserTurn(state, 'No, my age is 22');
    state = res.nextState;
    expect(state.step).toBe('confirm_details');
    expect(state.profile.age).toBe(22);

    // Confirm details -> up to 3 scheme recommendations
    res = processUserTurn(state, 'Yes, correct');
    state = res.nextState;
    expect(state.step).toBe('recommend_schemes');
    const recMsg = state.messages[state.messages.length - 1];
    expect(recMsg.schemes).toBeDefined();
    expect(recMsg.schemes!.length).toBeGreaterThan(0);
    expect(recMsg.schemes!.length).toBeLessThanOrEqual(3);

    // Step 5 & 7: Select first scheme for step-by-step guide
    res = processUserTurn(state, 'How to apply for the first one');
    state = res.nextState;
    expect(state.step).toBe('summary');
    const stepMsg = state.messages[state.messages.length - 1];
    expect(stepMsg.cardType).toBe('apply_steps');
    expect(stepMsg.text).toContain(LANGUAGES['en-IN'].closingQuestion);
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

  it('handles Step 6 pending/rejected/stuck application issues with actionable next steps', () => {
    let state = createInitialSession('en-IN');
    state = processUserTurn(state, 'My NSP scholarship application is pending').nextState;
    const reply = state.messages[state.messages.length - 1];
    expect(reply.cardType).toBe('issue_resolution');
    expect(reply.issueResolution?.schemeName).toContain('Post Matric');
    expect(reply.issueResolution?.actionSteps.length).toBeGreaterThanOrEqual(2);
    expect(reply.text).toContain(LANGUAGES['en-IN'].closingQuestion);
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

  it('never returns more than 3 schemes from matcher', () => {
    const matches = matchSchemes({
      userGroup: 'women',
      gender: 'female',
      age: 22,
      annualIncome: 120000,
    });
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.length).toBeLessThanOrEqual(3);
  });
});
