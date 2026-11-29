import { LANGUAGES } from '../data/languages';
import { SCHEMES } from '../data/schemes';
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
import { evaluateEligibility } from './eligibility';
import { buildEligibilityExplanation } from './explanations';
import { buildIssueResolutionPlan, matchSchemes } from './matcher';
import { parseUtterance } from './nlu';
import { validateUserProfile } from './validation';

let msgCounter = 0;
function makeId(prefix: string): string {
  msgCounter += 1;
  return `${prefix}-${Date.now()}-${msgCounter}`;
}

function localize(
  lang: LanguageCode,
  copy: { en: string; hi: string; hinglish: string }
): string {
  if (lang === 'hi-IN' || lang === 'raj-IN') return copy.hi;
  if (lang === 'hinglish') return copy.hinglish;
  return copy.en;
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

function buildConfirmationSummary(
  profile: UserProfile,
  lang: LanguageCode
): {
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
    parts.push(
      profile.landOwner ? 'you own farmland' : 'farming on leased/no own land'
    );
    fields.push('Land');
  }
  if (profile.annualIncome !== undefined) {
    parts.push(`annual family income is around ${formatIncome(profile.annualIncome)}`);
    fields.push('Income');
  }

  if (parts.length === 1 && profile.age !== undefined) {
    return {
      summaryText: localize(lang, {
        en: `Did you say your age is ${profile.age}? Please say Yes to confirm, or tell me the correct age.`,
        hi: `क्या आपने अपनी उम्र ${profile.age} साल बताई? कृपया पुष्टि करने के लिए "हाँ" कहें, या सही उम्र बताएं।`,
        hinglish: `Kya aapne apni age ${profile.age} batayi? Confirm karne ke liye "Yes" bolein, ya sahi age batayein.`,
      }),
      fieldsToConfirm: fields,
    };
  }

  const joined = parts.join(', ');
  return {
    summaryText: localize(lang, {
      en: `Just to be sure I heard everything right: ${joined}. Is that correct? Say "Yes" to see matching schemes, or tell me what to change.`,
      hi: `कृपया पुष्टि करें कि मैंने सब सही समझा: ${joined}। क्या यह सही है? योजनाएं देखने के लिए "हाँ" कहें, या जो बदलना हो वह बताएं।`,
      hinglish: `Ek baar confirm kar lete hain: ${joined}. Kya yeh sahi hai? Schemes dekhne ke liye "Yes" bolein, ya jo change karna ho batayein.`,
    }),
    fieldsToConfirm: fields,
  };
}

function nextMissingQuestion(
  profile: UserProfile,
  lang: LanguageCode
): { key: keyof UserProfile; prompt: string; quickReplies: QuickReply[] } | null {
  if (!profile.userGroup) {
    return {
      key: 'userGroup',
      prompt: localize(lang, {
        en: 'First, what kind of support are you looking for today — student scholarship, farming help, women support, youth job/training, or family health/housing?',
        hi: 'आप किस तरह की सरकारी मदद ढूँढ रहे हैं — पढ़ाई (छात्र), खेती (किसान), महिला सहायता, रोजगार/लोन, या परिवार की स्वास्थ्य/आवास योजना?',
        hinglish:
          'Aap kis tarah ki government help dhoondh rahe hain — student scholarship, farming, women support, youth job/loan, ya family health/housing?',
      }),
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
      prompt: localize(lang, {
        en: 'Which state do you currently live in? (For example: Rajasthan, Punjab, West Bengal, Tamil Nadu, Uttar Pradesh)',
        hi: 'आप किस राज्य में रहते हैं? (जैसे राजस्थान, पंजाब, बंगाल, तमिलनाडु, यूपी...)',
        hinglish:
          'Aap abhi kis state mein rehte hain? (Jaise Rajasthan, Punjab, West Bengal, Tamil Nadu, UP)',
      }),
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
      prompt: localize(lang, {
        en: 'May I know your age in years?',
        hi: 'आपकी उम्र कितने साल है?',
        hinglish: 'Aapki age kitne saal hai?',
      }),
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
      prompt: localize(lang, {
        en: 'Is the farmland registered in your or your family’s name, or do you farm on leased/tenant land?',
        hi: 'क्या खेती की ज़मीन आपके या आपके परिवार के नाम पर है, या आप बटाई/किराये पर खेती करते हैं?',
        hinglish:
          'Kya kheti ki zameen aapke ya family ke naam par hai, ya aap kiraye/batai par kheti karte hain?',
      }),
      quickReplies: [
        { label: 'Own farmland', value: 'Yes, we have our own land' },
        { label: 'Tenant / No own land', value: 'No land, tenant farmer' },
      ],
    };
  }

  if (profile.userGroup !== 'farmer' && profile.annualIncome === undefined) {
    return {
      key: 'annualIncome',
      prompt: localize(lang, {
        en: 'Roughly what is your family’s total annual income? (For example: ₹1 lakh, ₹2 lakh, or ₹80,000)',
        hi: 'आपके परिवार की सालाना कुल कमाई लगभग कितनी है? (जैसे 1 लाख, 2 लाख, या 80 हजार)',
        hinglish:
          'Aapki family ki annual income lagbhag kitni hai? (Jaise 1 lakh, 2 lakh, ya 80 hazar)',
      }),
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

export function createInitialSession(
  language: LanguageCode = 'en-IN'
): AssistantSessionState {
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
  const matches = matchSchemes(state.profile, { language: state.language });
  const langCfg = LANGUAGES[state.language];

  if (matches.length === 0) {
    const fallbackMatches = SCHEMES.filter(
      (s) => s.verificationStatus === 'verified_official'
    )
      .slice(0, 3)
      .map((scheme) => ({
        scheme,
        eligibility: evaluateEligibility(scheme, state.profile),
        matchReason: 'Popular national citizen scheme you may explore.',
        cautionNote:
          'Verify exact eligibility rules on the official portal before applying.',
      }));

    const msg: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: `${notePrefix ? `${notePrefix} ` : ''}${localize(state.language, {
        en: 'I could not find an exact match for all filters, so here are 3 major official schemes you can check. Remember, only the official portal confirms final eligibility.',
        hi: 'सभी शर्तों के लिए सटीक मिलान नहीं मिला, इसलिए यहाँ 3 प्रमुख आधिकारिक योजनाएं दी गई हैं। अंतिम पात्रता केवल आधिकारिक पोर्टल ही तय करता है।',
        hinglish:
          'Sabhi filters ke liye exact match nahi mila, isliye yeh 3 major official schemes check kar sakte hain. Final eligibility sirf official portal confirm karta hai.',
      })} ${langCfg.closingQuestion}`,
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
    text: `${notePrefix ? `${notePrefix} ` : ''}${localize(state.language, {
      en: `Based on what you shared, here are ${matches.length} scheme${matches.length > 1 ? 's' : ''} you may qualify for (final eligibility is always confirmed by the official portal): ${namesList} Tap any card or say its name to hear step-by-step application instructions.`,
      hi: `आपकी जानकारी के आधार पर यहाँ ${matches.length} योजनाएं हैं जिनके लिए आप पात्र हो सकते हैं (अंतिम पात्रता आधिकारिक पोर्टल द्वारा तय होती है): ${namesList} आवेदन के चरण जानने के लिए किसी भी कार्ड पर टैप करें।`,
      hinglish: `Aapki details ke hisaab se yeh ${matches.length} schemes relevant hain (final eligibility official portal confirm karta hai): ${namesList} Apply steps dekhne ke liye kisi bhi card par tap karein.`,
    })} ${langCfg.closingQuestion}`,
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
    text: `${localize(state.language, {
      en: `Here is the simple step-by-step guide for ${scheme.shortName}. ${spokenSteps} Keep these documents ready: ${scheme.requiredDocuments.join(', ')}.`,
      hi: `${scheme.shortName} के लिए आसान आवेदन प्रक्रिया यहाँ है: ${spokenSteps} ये दस्तावेज़ तैयार रखें: ${scheme.requiredDocuments.join(', ')}।`,
      hinglish: `${scheme.shortName} ke liye simple step-by-step guide: ${spokenSteps} Yeh documents ready rakhein: ${scheme.requiredDocuments.join(', ')}.`,
    })} ${langCfg.closingQuestion}`,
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

  // Switch active language only from English/Hinglish when regional script is detected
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

  // Invalid entity check (do not silently accept negative/impossible age or income)
  if (parsed.invalidEntities.length > 0) {
    const invalidMsg: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: localize(activeLanguage, {
        en: `That does not look valid: ${parsed.invalidEntities[0].message} Please enter a valid value.`,
        hi: `यह जानकारी सही नहीं लग रही: ${parsed.invalidEntities[0].message} कृपया सही मान दर्ज करें।`,
        hinglish: `Yeh detail valid nahi lag rahi: ${parsed.invalidEntities[0].message} Please sahi value batayein.`,
      }),
      timestamp: Date.now(),
      language: activeLanguage,
    };
    return {
      nextState: { ...baseState, messages: [...baseState.messages, invalidMsg] },
      assistantMessages: [invalidMsg],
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
      statusType:
        parsed.issueStatusType ?? baseState.issueContext.statusType ?? 'pending',
      issueCategory:
        parsed.issueCategory ?? baseState.issueContext.issueCategory ?? 'general',
      schemeId: parsed.mentionedScheme?.id ?? baseState.issueContext.schemeId,
      schemeName:
        parsed.mentionedScheme?.shortName ?? baseState.issueContext.schemeName,
    };

    if (
      state.step !== 'issue_resolution' &&
      !updatedIssue.schemeId &&
      !parsed.mentionedScheme
    ) {
      const askIssueScheme: ChatMessage = {
        id: makeId('msg'),
        role: 'assistant',
        text: localize(activeLanguage, {
          en: `I understand your application is ${updatedIssue.statusType}. Which scheme did you apply for (for example, PM-KISAN, NSP Scholarship, Ayushman, PMMVY, or Mudra)?`,
          hi: `मैं समझता हूँ कि आपका आवेदन ${updatedIssue.statusType} है। आपने किस योजना के लिए आवेदन किया था (जैसे पीएम-किसान, NSP छात्रवृत्ति, आयुष्मान, PMMVY, या मुद्रा)?`,
          hinglish: `Samajh gaya aapka form ${updatedIssue.statusType} hai. Aapne kis scheme ke liye apply kiya tha (jaise PM-KISAN, NSP Scholarship, Ayushman, PMMVY, ya Mudra)?`,
        }),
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
      text: `${localize(activeLanguage, {
        en: `Here are possible official steps to check a ${plan.statusType} status for ${plan.schemeName}: First, ${plan.actionSteps[0]}`,
        hi: `${plan.schemeName} की ${plan.statusType} स्थिति जांचने के लिए संभावित आधिकारिक कदम: पहले, ${plan.actionSteps[0]}`,
        hinglish: `${plan.schemeName} ke ${plan.statusType} status ke liye possible official steps: Pehle, ${plan.actionSteps[0]}`,
      })} ${langCfg.closingQuestion}`,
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

  // Direct eligibility check for a specific scheme
  if (parsed.intent === 'check_eligibility' && parsed.mentionedScheme) {
    const mergedForCheck: UserProfile = {
      ...baseState.profile,
      ...parsed.extractedProfile,
    };
    const evalResult = evaluateEligibility(parsed.mentionedScheme, mergedForCheck);
    const explanation = buildEligibilityExplanation(evalResult, activeLanguage);
    const eligMsg: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: `${parsed.mentionedScheme.shortName}: ${explanation}`,
      timestamp: Date.now(),
      language: activeLanguage,
      quickReplies: [
        {
          label: `How to apply: ${parsed.mentionedScheme.shortName}`,
          value: `How to apply for ${parsed.mentionedScheme.shortName}`,
        },
        { label: 'Find all matching schemes', value: 'Find eligible schemes' },
      ],
    };
    return {
      nextState: {
        ...baseState,
        profile: mergedForCheck,
        selectedSchemeId: parsed.mentionedScheme.id,
        messages: [...baseState.messages, eligMsg],
      },
      assistantMessages: [eligMsg],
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
    return buildSchemeRecommendationReply(
      baseState,
      localize(activeLanguage, {
        en: 'Here are those recommendations again.',
        hi: 'यहाँ वे सुझाव फिर से दिए गए हैं।',
        hinglish: 'Yeh rahe aapke scheme recommendations dobara.',
      })
    );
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
        const conf = buildConfirmationSummary(mergedProfile, activeLanguage);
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
        text: `${localize(activeLanguage, {
          en: 'Thank you!',
          hi: 'धन्यवाद!',
          hinglish: 'Thank you!',
        })} ${nextQ.prompt}`,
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
        localize(activeLanguage, {
          en: 'No problem at all — I will not ask for personal details. Here are general schemes based only on your topic:',
          hi: 'कोई बात नहीं — मैं व्यक्तिगत जानकारी नहीं पूछूँगा। आपके विषय के आधार पर सामान्य योजनाएं यहाँ हैं:',
          hinglish:
            'Koi baat nahi — main personal details nahi poochunga. Aapke topic ke hisaab se general schemes yeh hain:',
        })
      );
    }

    const clarifyConsent: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: `${langCfg.consentPrompt} ${localize(activeLanguage, {
        en: 'Please say Yes to continue or No to browse general schemes.',
        hi: 'जारी रखने के लिए "हाँ" कहें या सामान्य योजनाएं देखने के लिए "नहीं" कहें।',
        hinglish: 'Continue karne ke liye "Yes" ya general schemes ke liye "No" bolein.',
      })}`,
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

  // Handle Confirmation step (misheard protection & corrections)
  if (state.step === 'confirm_details') {
    if (Object.keys(parsed.extractedProfile).length > 0) {
      const correctedProfile: UserProfile = {
        ...baseState.profile,
        ...parsed.extractedProfile,
      };
      const conf = buildConfirmationSummary(correctedProfile, activeLanguage);
      const pendingConfirmation: PendingConfirmation = {
        summaryText: conf.summaryText,
        proposedUpdates: correctedProfile,
        fieldsToConfirm: conf.fieldsToConfirm,
      };
      const reconfirmMsg: ChatMessage = {
        id: makeId('msg'),
        role: 'assistant',
        text: `${localize(activeLanguage, {
          en: 'Got it, updated!',
          hi: 'ठीक है, जानकारी अपडेट कर दी गई है!',
          hinglish: 'Samajh gaya, update kar diya!',
        })} ${conf.summaryText}`,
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
        text: localize(activeLanguage, {
          en: 'Sure, let us fix that. Please tell me the corrected detail — for example, "My age is 24", "State is Punjab", or "Income is 1.2 lakh".',
          hi: 'बिल्कुल, आइए इसे सुधारें। कृपया सही विवरण बताएं — जैसे "मेरी उम्र 24 है", "राज्य पंजाब", या "आय 1.2 लाख"।',
          hinglish:
            'Zaroor, sahi detail batayein — jaise "My age is 24", "State is Punjab", ya "Income is 1.2 lakh".',
        }),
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

  // Merge newly extracted profile fields and validate
  const mergedProfile: UserProfile = {
    ...baseState.profile,
    ...parsed.extractedProfile,
  };
  const profileValidation = validateUserProfile(mergedProfile);
  if (!profileValidation.valid) {
    const errText = profileValidation.issues.map((i) => i.message).join(' ');
    const valReply: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: errText,
      timestamp: Date.now(),
      language: activeLanguage,
    };
    return {
      nextState: { ...baseState, messages: [...baseState.messages, valReply] },
      assistantMessages: [valReply],
    };
  }

  // Step 1/2 -> Ask consent before collecting personal details
  if (
    (state.step === 'welcome' || state.step === 'understand_need') &&
    baseState.consentGiven === null
  ) {
    if (parsed.mentionedScheme && parsed.intent === 'explain_steps') {
      return buildApplicationStepsReply(baseState, parsed.mentionedScheme);
    }

    const needAck = mergedProfile.userGroup
      ? localize(activeLanguage, {
          en: `I would be glad to help with ${formatGroupLabel(mergedProfile.userGroup).toLowerCase()} schemes. `,
          hi: `मैं ${formatGroupLabel(mergedProfile.userGroup)} योजनाओं में आपकी मदद करने के लिए तैयार हूँ। `,
          hinglish: `Main ${formatGroupLabel(mergedProfile.userGroup).toLowerCase()} schemes mein aapki help karne ke liye ready hoon. `,
        })
      : localize(activeLanguage, {
          en: 'I can help you find schemes that fit your situation. ',
          hi: 'मैं आपकी स्थिति के अनुसार सही योजनाएं खोजने में मदद कर सकता हूँ। ',
          hinglish: 'Main aapki situation ke hisaab se schemes dhundhne mein help kar sakta hoon. ',
        });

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
  const conf = buildConfirmationSummary(mergedProfile, activeLanguage);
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
