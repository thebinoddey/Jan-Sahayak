import { LANGUAGES } from '../data/languages';
import { SCHEMES } from '../data/schemes';
import { buildIssueResolutionPlan, matchSchemes } from './matcher';
import { parseUtterance } from './nlu';
import type {
  AssistantSessionState,
  ChatMessage,
  LanguageCode,
  PendingConfirmation,
  QuickReply,
  Scheme,
  UserGroup,
  UserProfile,
} from '../types/assistant';

let msgCounter = 0;
function makeId(prefix: string): string {
  msgCounter += 1;
  return `${prefix}-${Date.now()}-${msgCounter}`;
}

function formatIncome(rupees: number): string {
  if (rupees === 0) return '₹0 (no regular income)';
  return `₹${rupees.toLocaleString('en-IN')}/year`;
}

function formatGroupLabel(group: UserGroup): string {
  const map: Record<UserGroup, string> = {
    student: 'Student',
    farmer: 'Farmer',
    women: 'Women support',
    youth: 'Youth / Job-seeker',
    family: 'Low-income family',
  };
  return map[group];
}

function buildConfirmationSummary(profile: UserProfile): {
  summaryText: string;
  fieldsToConfirm: string[];
} {
  const parts: string[] = [];
  const fields: string[] = [];

  if (profile.userGroup) {
    parts.push(`looking as a ${formatGroupLabel(profile.userGroup)}`);
    fields.push('Category');
  }
  if (profile.state) {
    parts.push(`living in ${profile.state}`);
    fields.push('State');
  }
  if (profile.age !== undefined) {
    parts.push(`age is ${profile.age}`);
    fields.push('Age');
  }
  if (profile.landOwner !== undefined) {
    parts.push(profile.landOwner ? 'you own farmland' : 'farming on leased/no own land');
    fields.push('Land');
  }
  if (profile.annualIncome !== undefined) {
    parts.push(`annual family income is around ${formatIncome(profile.annualIncome)}`);
    fields.push('Income');
  }

  if (parts.length === 1 && profile.age !== undefined) {
    return {
      summaryText: `Did you say your age is ${profile.age}? Please say Yes to confirm, or tell me the correct age.`,
      fieldsToConfirm: fields,
    };
  }

  const joined = parts.join(', ');
  return {
    summaryText: `Just to be sure I heard everything right: ${joined}. Is that correct? Say "Yes" to see matching schemes, or tell me what to change.`,
    fieldsToConfirm: fields,
  };
}

function nextMissingQuestion(
  profile: UserProfile,
  lang: LanguageCode
): { key: keyof UserProfile; prompt: string; quickReplies: QuickReply[] } | null {
  const isHindi = lang === 'hi-IN' || lang === 'hinglish' || lang === 'raj-IN';

  if (!profile.userGroup) {
    return {
      key: 'userGroup',
      prompt: isHindi
        ? 'आप किस तरह की सरकारी मदद ढूँढ रहे हैं — पढ़ाई (छात्र), खेती (किसान), महिला सहायता, रोजगार/लोन, या परिवार की स्वास्थ्य/आवास योजना?'
        : 'First, what kind of support are you looking for today — student scholarship, farming help, women support, youth job/training, or family health/housing?',
      quickReplies: [
        { label: 'Student / Scholarship', value: 'I am a student looking for scholarship' },
        { label: 'Farmer / Agriculture', value: 'I am a farmer' },
        { label: 'Women Support', value: 'Looking for women schemes' },
        { label: 'Youth / Job / Loan', value: 'Unemployed youth looking for job or loan' },
        { label: 'Family Health / House', value: 'Low income family benefits' },
      ],
    };
  }

  if (!profile.state) {
    return {
      key: 'state',
      prompt: isHindi
        ? 'आप किस राज्य में रहते हैं? (जैसे राजस्थान, पंजाब, बंगाल, तमिलनाडु, यूपी...)'
        : 'Which state do you currently live in? (For example: Rajasthan, Punjab, West Bengal, Tamil Nadu, Uttar Pradesh)',
      quickReplies: [
        { label: 'Rajasthan', value: 'Rajasthan' },
        { label: 'Punjab', value: 'Punjab' },
        { label: 'West Bengal', value: 'West Bengal' },
        { label: 'Tamil Nadu', value: 'Tamil Nadu' },
        { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
      ],
    };
  }

  if (profile.age === undefined) {
    return {
      key: 'age',
      prompt: isHindi
        ? 'आपकी उम्र कितने साल है?'
        : 'May I know your age in years?',
      quickReplies: [
        { label: '19 years', value: 'My age is 19' },
        { label: '25 years', value: 'My age is 25' },
        { label: '35 years', value: 'My age is 35' },
        { label: '48 years', value: 'My age is 48' },
      ],
    };
  }

  if (profile.userGroup === 'farmer' && profile.landOwner === undefined) {
    return {
      key: 'landOwner',
      prompt: isHindi
        ? 'क्या खेती की ज़मीन आपके या आपके परिवार के नाम पर है, या आप बटाई/किराये पर खेती करते हैं?'
        : 'Is the farmland registered in your or your family’s name, or do you farm on leased/tenant land?',
      quickReplies: [
        { label: 'Own farmland', value: 'Yes, we have our own land' },
        { label: 'Tenant / No own land', value: 'No land, tenant farmer' },
      ],
    };
  }

  if (
    profile.userGroup !== 'farmer' &&
    profile.annualIncome === undefined
  ) {
    return {
      key: 'annualIncome',
      prompt: isHindi
        ? 'आपके परिवार की सालाना कुल कमाई लगभग कितनी है? (जैसे 1 लाख, 2 लाख, या 80 हजार)'
        : 'Roughly what is your family’s total annual income? (For example: ₹1 lakh, ₹2 lakh, or ₹80,000)',
      quickReplies: [
        { label: 'Under ₹1 lakh', value: 'Around 80 hazar' },
        { label: '₹1.5 lakh / year', value: '1.5 lakh' },
        { label: '₹2.5 lakh / year', value: '2.5 lakh' },
        { label: '₹4 lakh / year', value: '4 lakh' },
      ],
    };
  }

  return null;
}

export function createInitialSession(language: LanguageCode = 'en-IN'): AssistantSessionState {
  const cfg = LANGUAGES[language];
  const welcomeMsg: ChatMessage = {
    id: makeId('msg'),
    role: 'assistant',
    text: cfg.welcomeMessage,
    timestamp: Date.now(),
    language,
    quickReplies: [
      { label: 'Student Scholarship', value: 'I am a student looking for a scholarship' },
      { label: 'Farmer Support', value: 'I am a farmer looking for agriculture support' },
      { label: 'Women Schemes', value: 'I am looking for women support schemes' },
      { label: 'Youth Job / Loan', value: 'I am unemployed youth looking for training or business loan' },
      { label: 'Family Health / House', value: 'Low income family health or housing benefits' },
      { label: 'Pending / Rejected Form', value: 'My government scheme application is pending or stuck' },
    ],
  };

  return {
    language,
    step: 'welcome',
    consentGiven: null,
    profile: {},
    pendingQuestionKey: null,
    pendingConfirmation: null,
    recommendedSchemeIds: [],
    selectedSchemeId: null,
    issueContext: {},
    messages: [welcomeMsg],
    lastUpdated: Date.now(),
  };
}

function buildSchemeRecommendationReply(
  state: AssistantSessionState,
  notePrefix?: string
): { nextState: AssistantSessionState; assistantMessages: ChatMessage[] } {
  const matches = matchSchemes(state.profile);
  const langCfg = LANGUAGES[state.language];

  if (matches.length === 0) {
    const fallbackMatches = SCHEMES.filter(
      (s) => s.verificationStatus === 'verified_official'
    )
      .slice(0, 3)
      .map((scheme) => ({
        scheme,
        matchReason: 'Popular national citizen scheme you may explore.',
        cautionNote: 'Verify exact eligibility rules on the official portal before applying.',
      }));

    const msg: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: `${notePrefix ? `${notePrefix} ` : ''}I could not find an exact match for all filters, so here are 3 major official schemes you can check. Remember, only the official portal confirms final eligibility. ${langCfg.closingQuestion}`,
      timestamp: Date.now(),
      language: state.language,
      cardType: 'schemes',
      schemes: fallbackMatches,
      quickReplies: [
        ...fallbackMatches.map((m, i) => ({
          label: `Explain #${i + 1}: ${m.scheme.shortName}`,
          value: `Explain how to apply for ${m.scheme.shortName}`,
        })),
        { label: 'Start over', value: 'Start over' },
      ],
    };

    return {
      nextState: {
        ...state,
        step: 'recommend_schemes',
        recommendedSchemeIds: fallbackMatches.map((m) => m.scheme.id),
        pendingQuestionKey: null,
        pendingConfirmation: null,
        messages: [...state.messages, msg],
        lastUpdated: Date.now(),
      },
      assistantMessages: [msg],
    };
  }

  const namesList = matches
    .map((m, idx) => `${idx + 1}. ${m.scheme.shortName} — ${m.scheme.benefits}`)
    .join(' ');

  const summaryMsg: ChatMessage = {
    id: makeId('msg'),
    role: 'assistant',
    text: `${notePrefix ? `${notePrefix} ` : ''}Based on what you shared, here are ${matches.length} scheme${matches.length > 1 ? 's' : ''} you may qualify for (final eligibility is always confirmed by the official portal): ${namesList} Tap any card or say its name to hear step-by-step application instructions. ${langCfg.closingQuestion}`,
    timestamp: Date.now(),
    language: state.language,
    cardType: 'schemes',
    schemes: matches,
    quickReplies: [
      ...matches.map((m, i) => ({
        label: `How to apply: #${i + 1} ${m.scheme.shortName}`,
        value: `How to apply for ${m.scheme.shortName}`,
      })),
      { label: 'My form is pending/stuck', value: 'My application is pending' },
    ],
  };

  return {
    nextState: {
      ...state,
      step: 'recommend_schemes',
      recommendedSchemeIds: matches.map((m) => m.scheme.id),
      pendingQuestionKey: null,
      pendingConfirmation: null,
      messages: [...state.messages, summaryMsg],
      lastUpdated: Date.now(),
    },
    assistantMessages: [summaryMsg],
  };
}

function buildApplicationStepsReply(
  state: AssistantSessionState,
  scheme: Scheme
): { nextState: AssistantSessionState; assistantMessages: ChatMessage[] } {
  const langCfg = LANGUAGES[state.language];
  const spokenSteps = scheme.applySteps
    .map((s, i) => `Step ${i + 1}: ${s.title} at ${s.where}.`)
    .join(' ');

  const stepMsg: ChatMessage = {
    id: makeId('msg'),
    role: 'assistant',
    text: `Here is the simple step-by-step guide for ${scheme.shortName}. ${spokenSteps} Keep these documents ready: ${scheme.requiredDocuments.join(', ')}. ${langCfg.closingQuestion}`,
    timestamp: Date.now(),
    language: state.language,
    cardType: 'apply_steps',
    selectedScheme: scheme,
    quickReplies: [
      { label: 'Explain another scheme', value: 'Show other recommended schemes' },
      { label: 'My application is pending', value: `My ${scheme.shortName} application is pending` },
      { label: 'Start new search', value: 'Start over' },
    ],
  };

  return {
    nextState: {
      ...state,
      step: 'summary',
      selectedSchemeId: scheme.id,
      messages: [...state.messages, stepMsg],
      lastUpdated: Date.now(),
    },
    assistantMessages: [stepMsg],
  };
}

export interface TurnInputOptions {
  speechConfidence?: number;
  backgroundNoiseHigh?: boolean;
}

export function processUserTurn(
  state: AssistantSessionState,
  rawUserText: string,
  options?: TurnInputOptions
): { nextState: AssistantSessionState; assistantMessages: ChatMessage[] } {
  const trimmed = rawUserText.trim();
  if (!trimmed) {
    return { nextState: state, assistantMessages: [] };
  }

  const parsed = parseUtterance(trimmed, {
    expectingField: state.pendingQuestionKey,
  });

  // Switch active language if user clearly typed/spoke in a regional script and current language was English/Hinglish
  let activeLanguage = state.language;
  if (
    parsed.detectedScriptLanguage &&
    (state.language === 'en-IN' || state.language === 'hinglish')
  ) {
    activeLanguage = parsed.detectedScriptLanguage;
  }

  const langCfg = LANGUAGES[activeLanguage];

  const userMessage: ChatMessage = {
    id: makeId('user'),
    role: 'user',
    text: trimmed,
    timestamp: Date.now(),
    language: activeLanguage,
    isLowConfidence:
      (options?.speechConfidence !== undefined && options.speechConfidence < 0.55) ||
      parsed.isLowMeaning,
  };

  const baseState: AssistantSessionState = {
    ...state,
    language: activeLanguage,
    messages: [...state.messages, userMessage],
    lastUpdated: Date.now(),
  };

  // Challenge handling: background noise or unclear speech
  if (options?.backgroundNoiseHigh && parsed.isLowMeaning) {
    const noiseReply: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: langCfg.noisePrompt,
      timestamp: Date.now(),
      language: activeLanguage,
    };
    return {
      nextState: { ...baseState, messages: [...baseState.messages, noiseReply] },
      assistantMessages: [noiseReply],
    };
  }

  if (
    parsed.intent === 'unclear' ||
    (options?.speechConfidence !== undefined &&
      options.speechConfidence < 0.45 &&
      Object.keys(parsed.extractedProfile).length === 0 &&
      !parsed.issueStatusType &&
      !parsed.mentionedScheme)
  ) {
    const unclearReply: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: options?.backgroundNoiseHigh ? langCfg.noisePrompt : langCfg.unclearPrompt,
      timestamp: Date.now(),
      language: activeLanguage,
    };
    return {
      nextState: { ...baseState, messages: [...baseState.messages, unclearReply] },
      assistantMessages: [unclearReply],
    };
  }

  // Global reset command
  if (parsed.intent === 'start_over') {
    const fresh = createInitialSession(activeLanguage);
    return {
      nextState: fresh,
      assistantMessages: fresh.messages,
    };
  }

  // Global Step 6 trigger: application pending / rejected / stuck
  if (parsed.intent === 'issue_help' || state.step === 'issue_resolution') {
    const updatedIssue = {
      ...baseState.issueContext,
      statusType: parsed.issueStatusType ?? baseState.issueContext.statusType ?? 'pending',
      schemeId: parsed.mentionedScheme?.id ?? baseState.issueContext.schemeId,
      schemeName: parsed.mentionedScheme?.shortName ?? baseState.issueContext.schemeName,
    };

    // If we don't know which scheme or if user just entered issue flow with generic wording,
    // ask one clarifying question unless they already named a scheme or answered the follow-up.
    if (
      state.step !== 'issue_resolution' &&
      !updatedIssue.schemeId &&
      !parsed.mentionedScheme
    ) {
      const askIssueScheme: ChatMessage = {
        id: makeId('msg'),
        role: 'assistant',
        text: `I understand your application is ${updatedIssue.statusType}. Which scheme did you apply for (for example, PM-KISAN, NSP Scholarship, Ayushman, PMMVY, or Mudra)?`,
        timestamp: Date.now(),
        language: activeLanguage,
        quickReplies: [
          { label: 'PM-KISAN', value: 'PM-KISAN' },
          { label: 'Scholarship (NSP)', value: 'NSP Post Matric Scholarship' },
          { label: 'Ayushman Card', value: 'Ayushman Bharat' },
          { label: 'Other scheme', value: 'Other government scheme' },
        ],
      };

      return {
        nextState: {
          ...baseState,
          step: 'issue_resolution',
          issueContext: updatedIssue,
          messages: [...baseState.messages, askIssueScheme],
        },
        assistantMessages: [askIssueScheme],
      };
    }

    if (!updatedIssue.schemeName && trimmed.length > 2) {
      updatedIssue.schemeName = trimmed;
    }

    const plan = buildIssueResolutionPlan(updatedIssue);
    const issueReply: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: `Here is what usually causes a ${plan.statusType} status for ${plan.schemeName} and the safest official steps to fix it: First, ${plan.actionSteps[0]} Also check ${plan.actionSteps[1] ?? ''} ${langCfg.closingQuestion}`,
      timestamp: Date.now(),
      language: activeLanguage,
      cardType: 'issue_resolution',
      issueResolution: plan,
      quickReplies: [
        { label: 'Find eligible schemes instead', value: 'Start over' },
        { label: 'Explain steps again', value: `Explain ${plan.schemeName}` },
      ],
    };

    return {
      nextState: {
        ...baseState,
        step: 'summary',
        issueContext: updatedIssue,
        messages: [...baseState.messages, issueReply],
      },
      assistantMessages: [issueReply],
    };
  }

  // Selecting a scheme from recommendations or by name (Step 5)
  if (
    parsed.mentionedScheme &&
    (parsed.intent === 'explain_steps' ||
      state.step === 'recommend_schemes' ||
      state.step === 'summary')
  ) {
    return buildApplicationStepsReply(baseState, parsed.mentionedScheme);
  }

  if (
    parsed.mentionedSchemeIndex !== undefined &&
    state.recommendedSchemeIds[parsed.mentionedSchemeIndex]
  ) {
    const picked = SCHEMES.find(
      (s) => s.id === state.recommendedSchemeIds[parsed.mentionedSchemeIndex!]
    );
    if (picked) {
      return buildApplicationStepsReply(baseState, picked);
    }
  }

  // Re-explain / show recommendations again from summary
  if (
    parsed.intent === 'repeat_or_reexplain' &&
    (state.step === 'summary' || state.step === 'application_steps')
  ) {
    if (state.selectedSchemeId) {
      const prevScheme = SCHEMES.find((s) => s.id === state.selectedSchemeId);
      if (prevScheme && !/other|all/i.test(trimmed)) {
        return buildApplicationStepsReply(baseState, prevScheme);
      }
    }
    return buildSchemeRecommendationReply(baseState, 'Here are those recommendations again.');
  }

  if (/show other recommended/i.test(trimmed) && state.recommendedSchemeIds.length > 0) {
    return buildSchemeRecommendationReply(baseState);
  }

  // Handle Consent step
  if (state.step === 'consent') {
    if (parsed.intent === 'affirmative' || Object.keys(parsed.extractedProfile).length > 0) {
      const mergedProfile: UserProfile = {
        ...baseState.profile,
        ...parsed.extractedProfile,
      };
      const nextQ = nextMissingQuestion(mergedProfile, activeLanguage);
      if (!nextQ) {
        const conf = buildConfirmationSummary(mergedProfile);
        const pendingConfirmation: PendingConfirmation = {
          summaryText: conf.summaryText,
          proposedUpdates: mergedProfile,
          fieldsToConfirm: conf.fieldsToConfirm,
        };
        const confirmMsg: ChatMessage = {
          id: makeId('msg'),
          role: 'assistant',
          text: conf.summaryText,
          timestamp: Date.now(),
          language: activeLanguage,
          cardType: 'confirmation',
          confirmation: pendingConfirmation,
          quickReplies: [
            { label: 'Yes, that is correct', value: 'Yes, correct' },
            { label: 'Change something', value: 'No, I want to change a detail' },
          ],
        };
        return {
          nextState: {
            ...baseState,
            consentGiven: true,
            step: 'confirm_details',
            profile: mergedProfile,
            pendingConfirmation,
            messages: [...baseState.messages, confirmMsg],
          },
          assistantMessages: [confirmMsg],
        };
      }

      const askMsg: ChatMessage = {
        id: makeId('msg'),
        role: 'assistant',
        text: `Thank you! ${nextQ.prompt}`,
        timestamp: Date.now(),
        language: activeLanguage,
        quickReplies: nextQ.quickReplies,
      };
      return {
        nextState: {
          ...baseState,
          consentGiven: true,
          step: 'collect_details',
          profile: mergedProfile,
          pendingQuestionKey: nextQ.key,
          messages: [...baseState.messages, askMsg],
        },
        assistantMessages: [askMsg],
      };
    }

    if (parsed.intent === 'negative') {
      return buildSchemeRecommendationReply(
        { ...baseState, consentGiven: false },
        'No problem at all — I will not ask for personal details. Here are general schemes based only on your topic:'
      );
    }

    const clarifyConsent: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: `${langCfg.consentPrompt} Please say Yes to continue or No to browse general schemes.`,
      timestamp: Date.now(),
      language: activeLanguage,
      cardType: 'consent',
      quickReplies: [
        { label: 'Yes, I agree', value: 'Yes, I agree' },
        { label: 'No, browse generally', value: 'No, skip personal details' },
      ],
    };
    return {
      nextState: { ...baseState, messages: [...baseState.messages, clarifyConsent] },
      assistantMessages: [clarifyConsent],
    };
  }

  // Handle Confirmation step (misheard protection)
  if (state.step === 'confirm_details') {
    // If user gave corrected entities in the same sentence (e.g., "No, my age is 22")
    if (Object.keys(parsed.extractedProfile).length > 0) {
      const correctedProfile: UserProfile = {
        ...baseState.profile,
        ...parsed.extractedProfile,
      };
      const conf = buildConfirmationSummary(correctedProfile);
      const pendingConfirmation: PendingConfirmation = {
        summaryText: conf.summaryText,
        proposedUpdates: correctedProfile,
        fieldsToConfirm: conf.fieldsToConfirm,
      };
      const reconfirmMsg: ChatMessage = {
        id: makeId('msg'),
        role: 'assistant',
        text: `Got it, updated! ${conf.summaryText}`,
        timestamp: Date.now(),
        language: activeLanguage,
        cardType: 'confirmation',
        confirmation: pendingConfirmation,
        quickReplies: [
          { label: 'Yes, correct now', value: 'Yes, correct' },
          { label: 'Change again', value: 'No, change details' },
        ],
      };
      return {
        nextState: {
          ...baseState,
          profile: correctedProfile,
          pendingConfirmation,
          messages: [...baseState.messages, reconfirmMsg],
        },
        assistantMessages: [reconfirmMsg],
      };
    }

    if (parsed.intent === 'affirmative') {
      return buildSchemeRecommendationReply(baseState);
    }

    if (parsed.intent === 'negative') {
      const askFix: ChatMessage = {
        id: makeId('msg'),
        role: 'assistant',
        text: 'Sure, let us fix that. Please tell me the corrected detail — for example, "My age is 24", "State is Punjab", or "Income is 1.2 lakh".',
        timestamp: Date.now(),
        language: activeLanguage,
      };
      return {
        nextState: {
          ...baseState,
          messages: [...baseState.messages, askFix],
        },
        assistantMessages: [askFix],
      };
    }
  }

  // Merge newly extracted profile fields
  const mergedProfile: UserProfile = {
    ...baseState.profile,
    ...parsed.extractedProfile,
  };

  // Step 1/2 -> Ask consent before collecting personal details
  if (
    (state.step === 'welcome' || state.step === 'understand_need') &&
    baseState.consentGiven === null
  ) {
    // If user already named a specific scheme and asked how to apply, show steps directly
    if (parsed.mentionedScheme && parsed.intent === 'explain_steps') {
      return buildApplicationStepsReply(baseState, parsed.mentionedScheme);
    }

    const needAck = mergedProfile.userGroup
      ? `I would be glad to help with ${formatGroupLabel(mergedProfile.userGroup).toLowerCase()} schemes. `
      : 'I can help you find schemes that fit your situation. ';

    const consentMsg: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: `${needAck}${langCfg.consentPrompt}`,
      timestamp: Date.now(),
      language: activeLanguage,
      cardType: 'consent',
      quickReplies: [
        { label: 'Yes, I agree', value: 'Yes, I agree' },
        { label: 'No, browse generally', value: 'No, browse generally' },
      ],
    };

    return {
      nextState: {
        ...baseState,
        step: 'consent',
        profile: mergedProfile,
        messages: [...baseState.messages, consentMsg],
      },
      assistantMessages: [consentMsg],
    };
  }

  // Step 3: Collect one question at a time
  const nextQ = nextMissingQuestion(mergedProfile, activeLanguage);
  if (nextQ) {
    // Acknowledge any newly heard detail gently
    let ack = '';
    if (parsed.extractedProfile.state) {
      ack = `Got it — ${parsed.extractedProfile.state}. `;
    } else if (parsed.extractedProfile.age !== undefined) {
      ack = `Okay, age ${parsed.extractedProfile.age}. `;
    } else if (parsed.extractedProfile.landOwner !== undefined) {
      ack = parsed.extractedProfile.landOwner
        ? 'Okay, own farmland. '
        : 'Okay, tenant/leased farming. ';
    }

    const askMsg: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: `${ack}${nextQ.prompt}`,
      timestamp: Date.now(),
      language: activeLanguage,
      quickReplies: nextQ.quickReplies,
    };

    return {
      nextState: {
        ...baseState,
        step: 'collect_details',
        profile: mergedProfile,
        pendingQuestionKey: nextQ.key,
        messages: [...baseState.messages, askMsg],
      },
      assistantMessages: [askMsg],
    };
  }

  // All basic details collected -> repeat important details and ask to confirm!
  const conf = buildConfirmationSummary(mergedProfile);
  const pendingConfirmation: PendingConfirmation = {
    summaryText: conf.summaryText,
    proposedUpdates: mergedProfile,
    fieldsToConfirm: conf.fieldsToConfirm,
  };
  const confirmMsg: ChatMessage = {
    id: makeId('msg'),
    role: 'assistant',
    text: conf.summaryText,
    timestamp: Date.now(),
    language: activeLanguage,
    cardType: 'confirmation',
    confirmation: pendingConfirmation,
    quickReplies: [
      { label: 'Yes, that is correct', value: 'Yes, correct' },
      { label: 'Change a detail', value: 'No, I want to change a detail' },
    ],
  };

  return {
    nextState: {
      ...baseState,
      step: 'confirm_details',
      profile: mergedProfile,
      pendingQuestionKey: null,
      pendingConfirmation,
      messages: [...baseState.messages, confirmMsg],
    },
    assistantMessages: [confirmMsg],
  };
}
