import { SCHEMES } from '../data/schemes';
import type {
  IssueContext,
  LanguageCode,
  OccupationType,
  Scheme,
  UserGroup,
  UserProfile,
} from '../types/assistant';

export type DetectedIntent =
  | 'issue_help'
  | 'check_eligibility'
  | 'explain_steps'
  | 'discover_schemes'
  | 'affirmative'
  | 'negative'
  | 'repeat_or_reexplain'
  | 'start_over'
  | 'provide_info'
  | 'unclear';

export interface InvalidEntitySignal {
  field: keyof UserProfile;
  rawValue: string;
  message: string;
}

export interface UncertaintyInfo {
  isUncertain: boolean;
  reason?: string;
  ambiguousFields: string[];
}

export interface ParsedUtterance {
  raw: string;
  normalized: string;
  intent: DetectedIntent;
  detectedScriptLanguage?: LanguageCode;
  extractedProfile: Partial<UserProfile>;
  invalidEntities: InvalidEntitySignal[];
  mentionedScheme?: Scheme;
  mentionedSchemeIndex?: number; // 0, 1, 2
  issueStatusType?: 'pending' | 'rejected' | 'stuck';
  issueCategory?: IssueContext['issueCategory'];
  isLowMeaning: boolean;
  uncertainty: UncertaintyInfo;
}

const INDIAN_STATES: {
  canonical: string;
  patterns: string[];
  shortCodes?: string[];
}[] = [
  { canonical: 'Rajasthan', patterns: ['rajasthan', 'jaipur', 'jodhpur', 'udaipur', 'marwar', 'mewar', 'राजस्थान'], shortCodes: ['rj'] },
  { canonical: 'Punjab', patterns: ['punjab', 'ludhiana', 'amritsar', 'patiala', 'पंजाब', 'ਪੰਜਾਬ'], shortCodes: ['pb'] },
  { canonical: 'West Bengal', patterns: ['west bengal', 'bengal', 'kolkata', 'howrah', 'बंगाल', 'পশ্চিমবঙ্গ', 'বাংলা'], shortCodes: ['wb'] },
  { canonical: 'Tamil Nadu', patterns: ['tamil nadu', 'tamilnadu', 'chennai', 'madurai', 'coimbatore', 'தமிழ்நாடு', 'तमिलनाडु'], shortCodes: ['tn'] },
  { canonical: 'Uttar Pradesh', patterns: ['uttar pradesh', 'lucknow', 'varanasi', 'kanpur', 'उत्तर प्रदेश', 'यूपी'], shortCodes: ['up'] },
  { canonical: 'Bihar', patterns: ['bihar', 'patna', 'gaya', 'बिहार'] },
  { canonical: 'Maharashtra', patterns: ['maharashtra', 'mumbai', 'pune', 'nagpur', 'महाराष्ट्र'], shortCodes: ['mh'] },
  { canonical: 'Madhya Pradesh', patterns: ['madhya pradesh', 'bhopal', 'indore', 'मध्य प्रदेश'], shortCodes: ['mp'] },
  { canonical: 'Gujarat', patterns: ['gujarat', 'ahmedabad', 'surat', 'गुजरात'], shortCodes: ['gj'] },
  { canonical: 'Haryana', patterns: ['haryana', 'rohtak', 'hisar', 'हरियाणा'], shortCodes: ['hr'] },
  { canonical: 'Odisha', patterns: ['odisha', 'orissa', 'bhubaneswar', 'ओडिशा'] },
  { canonical: 'Karnataka', patterns: ['karnataka', 'bengaluru', 'bangalore', 'कर्नाटक'], shortCodes: ['ka'] },
  { canonical: 'Kerala', patterns: ['kerala', 'kochi', 'thiruvananthapuram', 'केरल'], shortCodes: ['kl'] },
  { canonical: 'Assam', patterns: ['assam', 'guwahati', 'असम'] },
  { canonical: 'Jharkhand', patterns: ['jharkhand', 'ranchi', 'झारखंड'] },
  { canonical: 'Chhattisgarh', patterns: ['chhattisgarh', 'raipur', 'छत्तीसगढ़'] },
  { canonical: 'Telangana', patterns: ['telangana', 'hyderabad', 'तेलंगाना'] },
  { canonical: 'Andhra Pradesh', patterns: ['andhra pradesh', 'andhra', 'vijayawada', 'आंध्र प्रदेश'], shortCodes: ['ap'] },
  { canonical: 'Delhi', patterns: ['delhi', 'new delhi', 'दिल्ली'] },
  { canonical: 'Uttarakhand', patterns: ['uttarakhand', 'dehradun', 'उत्तराखंड'] },
  { canonical: 'Himachal Pradesh', patterns: ['himachal pradesh', 'himachal', 'shimla', 'हिमाचल'] },
];

const GROUP_KEYWORDS: { group: UserGroup; words: string[] }[] = [
  {
    group: 'student',
    words: [
      'student', 'scholarship', 'college', 'school', 'study', 'studying', 'university',
      'iti', 'diploma', 'degree', 'padhai', 'padhna', 'padhta', 'padhti', 'padhba',
      'vidyarthi', 'chhatravritti', 'छात्र', 'छात्रा', 'छात्रवृत्ति', 'पढ़ाई', 'पढ़बा',
      'स्कॉलरशिप', 'कॉलेज', 'स्कूल', 'छोरी', 'ਵਜ਼ੀਫ਼ਾ', 'ਵਿਦਿਆਰਥੀ', 'ਪੜ੍ਹਾਈ', 'ਕਾਲਜ',
      'ছাত্র', 'ছাত্রী', 'বৃত্তি', 'পড়াশোনা', 'কলেজ', 'மாணவர்', 'மாணவி',
      'கல்வி', 'உதவித்தொகை', 'கல்லூரி',
    ],
  },
  {
    group: 'farmer',
    words: [
      'farmer', 'farming', 'agriculture', 'crop', 'crops', 'kisan', 'kisaan', 'kheti',
      'khetibadi', 'fasal', 'khet', 'krishi', 'irrigation', 'solar pump', 'kcc',
      'किसान', 'खेती', 'फसल', 'कृषि', 'खेत', 'पंप', 'सोलर', 'ਖੇਤੀ', 'ਕਿਸਾਨ', 'ਫ਼ਸਲ',
      'কৃষক', 'চাষ', 'চাষি', 'ফসল', 'விவசாயி', 'விவசாயம்', 'பயிர்',
    ],
  },
  {
    group: 'women',
    words: [
      'woman', 'women', 'female', 'girl', 'pregnant', 'pregnancy', 'mother', 'maternity',
      'mahila', 'aurat', 'lugai', 'shg', 'self help', 'lakhpati', 'widow', 'wife',
      'garbhvati', 'महिला', 'औरत', 'लुगाई', 'गर्भवती', 'माता', 'स्वयं सहायता',
      'ਔਰਤ', 'ਮਹਿਲਾ', 'মহিলা', 'নারী', 'স্বনির্ভর', 'গর্ভবতী', 'பெண்', 'பெண்கள்', 'மகளிர்',
    ],
  },
  {
    group: 'youth',
    words: [
      'unemployed', 'youth', 'job', 'employment', 'apprentice', 'apprenticeship', 'skill',
      'training', 'business', 'startup', 'loan', 'mudra', 'kaushal', 'rozgar', 'berozgar',
      'kaam', 'naukri', 'dhandha', 'बेरोजगार', 'रोजगार', 'नौकरी', 'काम', 'नौजवान',
      'लोन', 'कौशल', 'ट्रेनिंग', 'ਬੇਰੁਜ਼ਗਾਰ', 'ਨੌਜਵਾਨ', 'ਰੁਜ਼ਗਾਰ', 'ਟ੍ਰੇਨਿੰਗ', 'ਲੋਨ',
      'বেকার', 'চাকরি', 'কাজ', 'প্রশিক্ষণ', 'வேலை', 'வேலையில்லா', 'இளைஞர்', 'பயிற்சி',
    ],
  },
  {
    group: 'family',
    words: [
      'family', 'household', 'low income', 'poor', 'bpl', 'ration', 'house', 'housing',
      'home', 'health', 'hospital', 'medical', 'treatment', 'ayushman', 'awas', 'ghar',
      'parivar', 'ilaaj', 'swasthya', 'मकान', 'घर', 'आवास', 'परिवार', 'राशन', 'इलाज',
      'अस्पताल', 'आयुष्मान', 'गरीब', 'ਪਰਿਵਾਰ', 'ਘਰ', 'ਇਲਾਜ', 'পরিবার', 'বাড়ি', 'চিকিৎসা',
      'குடும்பம்', 'வீடு', 'மருத்துவம்', 'ரேஷன்',
    ],
  },
];

const ISSUE_KEYWORDS: { status: 'pending' | 'rejected' | 'stuck'; words: string[] }[] = [
  {
    status: 'rejected',
    words: [
      'rejected', 'reject', 'declined', 'cancelled', 'failed', 'defective', 'refused',
      'निरस्त', 'रिजेक्ट', 'रद्द', 'अस्वीकार', 'ਰੱਦ', 'বাতিল', 'நிராகரிக்க',
    ],
  },
  {
    status: 'stuck',
    words: [
      'stuck', 'blocked', 'stopped', 'frozen', 'not coming', 'not received', 'atka',
      'atkaa', 'atkyo', 'ruka', 'ruk gaya', 'nahi aaya', 'nahi mila', 'अटक', 'अटका',
      'अटक्यो', 'रुका', 'रुक गया', 'नहीं आया', 'रुक', 'আটকে', 'বন্ধ', 'தடை',
    ],
  },
  {
    status: 'pending',
    words: [
      'pending', 'waiting', 'delay', 'delayed', 'under process', 'in progress',
      'verification', 'track', 'status', 'check status', 'पेंडिंग', 'पैंडिंग', 'प्रतीक्षा',
      'रुका हुआ', 'ਪੈਂਡਿੰਗ', 'পেন্ডিং', 'বাকি', 'நிலுவை', 'தாமதம்',
    ],
  },
];

const NEGATION_TOKENS = new Set([
  'not', 'never', 'no', 'neither', "don't", 'dont', "didn't", 'didnt', "isn't", 'isnt',
  'nahi', 'nahin', 'na', 'mat', 'koni', 'नहीं', 'ना', 'कोनी', 'ਨਹੀਂ', 'না', 'இல்லை',
]);

const AFFIRMATIVE_WORDS = [
  'yes', 'yeah', 'yep', 'yup', 'ok', 'okay', 'sure', 'correct', 'right', 'agree',
  'confirm', 'confirmed', 'proceed', 'go ahead', 'haan', 'han', 'ha', 'haanji',
  'hanji', 'ji', 'theek', 'thik', 'sahi', 'bilkul', 'karo', 'chalta', 'chalega',
  'हाँ', 'हां', 'जी', 'ठीक', 'सही', 'बिल्कुल', 'ਹਾਂ', 'ਠੀਕ', 'ਜੀ', 'হ্যাঁ', 'ঠিক',
  'ஆமாம்', 'சரி', 'ஆம்',
];

const NEGATIVE_WORDS = [
  'no', 'nope', 'nah', 'wrong', 'incorrect', 'change', 'edit', 'decline', 'dont',
  "don't", 'nahi', 'na', 'mat', 'galat', 'badlo', 'नहीं', 'ना', 'गलत', 'कोनी',
  'ਨਹੀਂ', 'ਨਾ', 'ਗਲਤ', 'না', 'ভুল', 'இல்லை', 'தவறு',
];

const REPEAT_WORDS = [
  'explain again', 'repeat', 'again', 'dubara', 'dobara', 'phir se', 'pachi',
  'samjhao', 'samjha', 'फिर से', 'दोबारा', 'ਦੁਬਾਰਾ', 'আবার', 'மீண்டும்',
];

const START_OVER_WORDS = [
  'start over', 'reset', 'new search', 'fresh', 'nayi shuruat', 'shuru se',
  'नए सिरे से', 'ਸ਼ੁਰੂ ਤੋਂ', 'নতুন করে', 'புதிதாக',
];

const ELIGIBILITY_WORDS = [
  'eligible', 'eligibility', 'qualify', 'can i apply', 'am i eligible', 'patra', 'patrata',
  'yogyata', 'पात्र', 'पात्रता', 'योग्य', 'योग्यता', 'ਯੋਗ', 'যোগ্য', 'தகுதி',
];

const APPLY_WORDS = [
  'how to apply', 'apply', 'application process', 'steps', 'step by step', 'documents',
  'where to apply', 'kaise apply', 'kaise bhare', 'kahan bhare', 'form kaise',
  'process batao', 'कैसे आवेदन', 'कैसे भरें', 'दस्तावेज', 'प्रक्रिया', 'ਕਿਵੇਂ ਅਪਲਾਈ',
  'কীভাবে আবেদন', 'எப்படி விண்ணப்பிக்க',
];

const SCHEME_PATTERNS: { id: string; patterns: string[] }[] = [
  { id: 'pm-kisan', patterns: ['pm kisan', 'pm-kisan', 'kisan samman', 'पीएम किसान', 'किसान सम्मान', '6000'] },
  { id: 'pmfby', patterns: ['pmfby', 'fasal bima', 'crop insurance', 'फसल बीमा', 'पयिर् काप्पीडु'] },
  { id: 'kcc', patterns: ['kcc', 'kisan credit', 'किसान क्रेडिट'] },
  { id: 'nsp-post-matric', patterns: ['nsp', 'post matric', 'national scholarship', 'पोस्ट मैट्रिक'] },
  { id: 'pm-usp-csss', patterns: ['pm-usp', 'pm usp', 'central sector', 'csss', 'college scholarship'] },
  { id: 'pmmvy', patterns: ['pmmvy', 'matru vandana', 'maternity', 'मातृ वंदना'] },
  { id: 'day-nrlm-lakhpati', patterns: ['lakhpati', 'nrlm', 'shg', 'self help', 'self-help', 'aajeevika', 'लखपति दीदी'] },
  { id: 'pm-mudra', patterns: ['mudra', 'pmmy', 'shishu', 'kishore', 'मुद्रा'] },
  { id: 'pmkvy', patterns: ['pmkvy', 'kaushal vikas', 'skill india', 'कौशल विकास'] },
  { id: 'naps-apprenticeship', patterns: ['naps', 'apprentice', 'apprenticeship'] },
  { id: 'ayushman-bharat', patterns: ['ayushman', 'pm-jay', 'pmjay', 'आयुष्मान'] },
  { id: 'pmay-housing', patterns: ['pmay', 'awas', 'awaas', 'आवास'] },
  { id: 'sample-state-solar-pump', patterns: ['solar pump', 'kusum', 'सोलर पंप'] },
  { id: 'sample-state-girls-scholarship', patterns: ['scooty', 'girls college', 'छोरी'] },
];

export function detectScriptLanguage(text: string): LanguageCode | undefined {
  if (/[\u0A00-\u0A7F]/.test(text)) return 'pa-IN'; // Gurmukhi
  if (/[\u0980-\u09FF]/.test(text)) return 'bn-IN'; // Bengali
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN'; // Tamil
  if (/[\u0900-\u097F]/.test(text)) {
    if (/(म्हाने|म्हारो|म्हारी|थारो|थाने|कांई|खातर|चाहीजे|कोनी|अटक्यो|घणो|छोरी)/.test(text)) {
      return 'raj-IN';
    }
    return 'hi-IN';
  }
  return undefined;
}

function includesToken(normalized: string, phrase: string): boolean {
  if (/[^\x00-\x7F]/u.test(phrase) || phrase.includes(' ')) {
    return normalized.includes(phrase);
  }
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}([^\\p{L}\\p{N}]|$)`, 'iu').test(
    normalized
  );
}

/**
 * Checks whether a matched keyword/phrase is directly negated nearby
 * (e.g., "not rejected", "reject nahi hua", "not a farmer").
 */
function hasNegationNear(normalized: string, phrase: string): boolean {
  const idx = normalized.indexOf(phrase);
  if (idx === -1) return false;

  const before = normalized.slice(Math.max(0, idx - 32), idx).trim();
  const after = normalized
    .slice(idx + phrase.length, idx + phrase.length + 24)
    .trim();

  const beforeWords = before.split(/\s+/).filter(Boolean).slice(-3);
  const afterWords = after.split(/\s+/).filter(Boolean).slice(0, 2);

  return (
    beforeWords.some((w) => NEGATION_TOKENS.has(w)) ||
    afterWords.some((w) => NEGATION_TOKENS.has(w))
  );
}

export function extractIncomeRupees(
  normalized: string,
  invalidEntities: InvalidEntitySignal[]
): number | undefined {
  if (/(no income|zero income|kuch nahi|कोई आय नहीं|ਆਮਦਨ ਨਹੀਂ)/u.test(normalized)) {
    return 0;
  }

  // Detect explicit negative income
  const negIncome = normalized.match(
    /(?:income|aay|salary|₹|rs\.?|inr)\s*(?:is|=|:)?\s*(-\d+(?:\.\d+)?)/iu
  );
  if (negIncome) {
    invalidEntities.push({
      field: 'annualIncome',
      rawValue: negIncome[1],
      message: 'Annual income cannot be negative.',
    });
    return undefined;
  }

  // Match "1.5 lakh", "2 lac", "2.5 लाख"
  const lakhMatch = normalized.match(
    /(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|लाख|ਲੱਖ|লক্ষ|লাখ|லட்சம்)/iu
  );
  if (lakhMatch) {
    const val = parseFloat(lakhMatch[1]);
    if (!Number.isNaN(val)) return Math.round(val * 100000);
  }

  // Match "50 hazar", "80k", "50 thousand", "50 हजार"
  const hazarMatch = normalized.match(
    /(\d+(?:\.\d+)?)\s*(?:k|hazar|hazaar|thousand|हजार|हज़ार|ਹਜ਼ਾਰ|হাজার|ஆயிரம்)/iu
  );
  if (hazarMatch) {
    const val = parseFloat(hazarMatch[1]);
    if (!Number.isNaN(val)) return Math.round(val * 1000);
  }

  // Match explicit currency / large numeric amounts, avoiding 4-digit calendar years (2000-2035)
  const cleanDigits = normalized.replace(/,/g, '');
  const explicitCurrencyMatch = cleanDigits.match(
    /(?:₹|rs\.?|inr|income|aay|salary|आमदनी|आय)\s*[:=-]?\s*(\d{4,7})/iu
  );
  if (explicitCurrencyMatch) {
    const val = parseInt(explicitCurrencyMatch[1], 10);
    if (!Number.isNaN(val) && val >= 1000 && val <= 10000000) {
      return val;
    }
  }

  const standaloneBig = cleanDigits.match(/^\s*(\d{4,7})\s*$/);
  if (standaloneBig) {
    const val = parseInt(standaloneBig[1], 10);
    if (!(val >= 2000 && val <= 2035) && val >= 1000 && val <= 10000000) {
      return val;
    }
  }

  return undefined;
}

export function extractAge(
  normalized: string,
  expectingAge: boolean,
  invalidEntities: InvalidEntitySignal[]
): number | undefined {
  // Explicit age context (including invalid/negative values so validation can prompt)
  const ageExplicit = normalized.match(
    /(?:age\s*(?:is)?|umar|umr|उमर|उम्र|ਉਮਰ|বয়স|வயது)\s*[:=]?\s*(-?\d{1,3})|(-?\d{1,3})\s*(?:years?|yrs?|saal|sal|साल|वर्ष|ਸਾਲ|বছর|வயது)/iu
  );
  if (ageExplicit) {
    const rawNum = ageExplicit[1] ?? ageExplicit[2];
    const num = parseInt(rawNum, 10);
    if (num < 0 || num > 120) {
      invalidEntities.push({
        field: 'age',
        rawValue: rawNum,
        message: 'Age must be between 0 and 120 years.',
      });
      return undefined;
    }
    return num;
  }

  if (expectingAge) {
    const stripped = normalized.replace(/,/g, '');
    const standalone = stripped.match(/^\s*(-?\d{1,3})\s*$/);
    if (standalone) {
      const num = parseInt(standalone[1], 10);
      if (num < 0 || num > 120) {
        invalidEntities.push({
          field: 'age',
          rawValue: standalone[1],
          message: 'Age must be between 0 and 120 years.',
        });
        return undefined;
      }
      return num;
    }
    const inline = stripped.match(/\b(\d{2})\b/);
    if (
      inline &&
      !/(lakh|lac|hazar|k\b|thousand|class|standard|acre|bigha|hectare|month|mahine)/i.test(
        stripped
      )
    ) {
      const num = parseInt(inline[1], 10);
      if (num >= 10 && num <= 99) return num;
    }
  }

  return undefined;
}

export function parseUtterance(
  rawText: string,
  options?: { expectingField?: keyof UserProfile | null }
): ParsedUtterance {
  const raw = rawText.trim();
  const normalized = raw.toLowerCase().replace(/\s+/g, ' ');
  const detectedScriptLanguage = detectScriptLanguage(raw);
  const invalidEntities: InvalidEntitySignal[] = [];

  // Unicode-aware meaningful character count (preserves all Indic letters & digits)
  const meaningfulChars = raw.match(/[\p{L}\p{N}]/gu) ?? [];
  const isLowMeaning =
    meaningfulChars.length < 2 ||
    /^(um+|uh+|hmm+|er+|aaa+|noise|background|\.\.\.+)$/iu.test(normalized);

  const extractedProfile: Partial<UserProfile> = {};

  // State extraction (contextual guard for 2-letter codes like "up", "ap", "mp")
  for (const st of INDIAN_STATES) {
    const longMatch = st.patterns.some((p) => includesToken(normalized, p));
    const shortMatch =
      st.shortCodes?.some((code) => {
        const ctxRegex = new RegExp(
          `(?:^|\\b(?:from|in|of|state|se|में|तੋਂ|থেকে)\\s+)${code}(?:$|[^\\p{L}\\p{N}])`,
          'iu'
        );
        return ctxRegex.test(normalized);
      }) ?? false;

    if (longMatch || shortMatch) {
      extractedProfile.state = st.canonical;
      break;
    }
  }

  // User group & occupation extraction (respecting negation)
  for (const entry of GROUP_KEYWORDS) {
    const matchedWord = entry.words.find((w) => includesToken(normalized, w));
    if (matchedWord && !hasNegationNear(normalized, matchedWord)) {
      extractedProfile.userGroup = entry.group;
      const occMap: Record<UserGroup, OccupationType | undefined> = {
        student: 'student',
        farmer: 'farmer',
        youth: 'unemployed',
        women: undefined,
        family: undefined,
      };
      if (occMap[entry.group]) {
        extractedProfile.occupation = occMap[entry.group];
      }
      break;
    }
  }

  // Gender extraction
  if (
    [
      'female', 'woman', 'women', 'girl', 'pregnant', 'mother', 'mahila', 'aurat',
      'lugai', 'chhori', 'ladki', 'wife', 'महिला', 'औरत', 'लुगाई', 'छोरी', 'ਔਰਤ',
      'ਮਹਿਲਾ', 'মহিলা', 'பெண்',
    ].some((w) => includesToken(normalized, w) && !hasNegationNear(normalized, w))
  ) {
    extractedProfile.gender = 'female';
  } else if (
    ['male', 'man', 'boy', 'ladka', 'purush', 'पुरुष', 'लड़का'].some(
      (w) => includesToken(normalized, w) && !hasNegationNear(normalized, w)
    )
  ) {
    extractedProfile.gender = 'male';
  }

  // Education extraction
  if (/(college|b\.?a|b\.?sc|b\.?tech|degree|university|graduation|कॉलेज|ਕਾਲਜ|কলেজ|கல்லூரி)/iu.test(normalized)) {
    extractedProfile.educationLevel = 'college';
  } else if (/(11th|12th|school|class 10|class 12|iti|diploma|स्कूल|पढ़ाई)/iu.test(normalized)) {
    extractedProfile.educationLevel = 'school';
  } else if (/(graduate|post graduate|masters|m\.?a|m\.?sc)/iu.test(normalized)) {
    extractedProfile.educationLevel = 'graduate';
  }

  // Rural residence extraction
  if (/(rural|village|gaon|gram|panchayat|ग्रामीण|गाँव|गांव|ਪਿੰਡ|গ্রাম|கிராமம்)/iu.test(normalized)) {
    extractedProfile.isRural = true;
  }

  // Land ownership extraction (check negative/tenant phrasing before positive)
  if (
    /(no land|no own land|don't own land|do not own land|landless|tenant|rented land|leased|kiraye|bina zameen|apni zameen nahi|जमीन नहीं|भूमिहीन)/iu.test(
      normalized
    )
  ) {
    extractedProfile.landOwner = false;
  } else if (
    /(own land|own farmland|my land|landowner|bigha|acre|hectare|jamabandi|khatauni|khet hai|apni zameen|अपनी जमीन|खेती की जमीन|खेत है)/iu.test(
      normalized
    )
  ) {
    extractedProfile.landOwner = true;
  }

  // Age and income extraction
  const expectingAge = options?.expectingField === 'age';
  const expectingIncome = options?.expectingField === 'annualIncome';
  const age = extractAge(normalized, expectingAge, invalidEntities);
  if (age !== undefined) extractedProfile.age = age;

  let income = extractIncomeRupees(normalized, invalidEntities);
  if (income === undefined && expectingIncome) {
    const plain = normalized.replace(/,/g, '').match(/^\s*(-?\d{1,3})\s*$/);
    if (plain) {
      const n = parseInt(plain[1], 10);
      if (n < 0) {
        invalidEntities.push({
          field: 'annualIncome',
          rawValue: plain[1],
          message: 'Annual income cannot be negative.',
        });
      } else if (n >= 1 && n <= 15) {
        income = n * 100000;
      }
    }
  }
  if (income !== undefined) extractedProfile.annualIncome = income;

  // Scheme reference extraction
  let mentionedScheme: Scheme | undefined;
  for (const sp of SCHEME_PATTERNS) {
    if (sp.patterns.some((p) => includesToken(normalized, p))) {
      mentionedScheme = SCHEMES.find((s) => s.id === sp.id);
      if (mentionedScheme) break;
    }
  }

  let mentionedSchemeIndex: number | undefined;
  if (/(first|1st|option 1|number 1|pehla|pahla|पहला|ਪਹਿਲਾ|প্রথম|முதல்|^\s*1\s*$)/iu.test(normalized)) {
    mentionedSchemeIndex = 0;
  } else if (/(second|2nd|option 2|number 2|doosra|dusra|दूसरा|ਦੂਜਾ|দ্বিতীয়|இரண்டாவது|^\s*2\s*$)/iu.test(normalized)) {
    mentionedSchemeIndex = 1;
  } else if (/(third|3rd|option 3|number 3|teesra|tisra|तीसरा|ਤੀਜਾ|তৃতীয়|மூன்றாவது|^\s*3\s*$)/iu.test(normalized)) {
    mentionedSchemeIndex = 2;
  }

  // Issue status extraction (respecting negation like "not rejected")
  let issueStatusType: 'pending' | 'rejected' | 'stuck' | undefined;
  for (const ik of ISSUE_KEYWORDS) {
    const matched = ik.words.find((w) => includesToken(normalized, w));
    if (matched && !hasNegationNear(normalized, matched)) {
      issueStatusType = ik.status;
      break;
    }
  }

  // Issue category extraction
  let issueCategory: IssueContext['issueCategory'];
  if (/(payment|paisa|paise|money|pfms|dbt|bank|installment|पैसा|पईसो)/iu.test(normalized)) {
    issueCategory = 'payment_dbt';
  } else if (/(aadhaar|aadhar|ekyc|e-kyc|npci|आधार)/iu.test(normalized)) {
    issueCategory = 'aadhaar_ekyc';
  } else if (/(document|certificate|marksheet|income certificate|caste|blurry|दस्तावेज)/iu.test(normalized)) {
    issueCategory = 'document_verification';
  } else if (/(portal|website|login|otp|server|error|साइट|पोर्टल)/iu.test(normalized)) {
    issueCategory = 'portal_error';
  } else if (issueStatusType) {
    issueCategory = 'general';
  }

  // Intent determination
  let intent: DetectedIntent = 'provide_info';
  if (isLowMeaning) {
    intent = 'unclear';
  } else if (START_OVER_WORDS.some((w) => includesToken(normalized, w))) {
    intent = 'start_over';
  } else if (REPEAT_WORDS.some((w) => includesToken(normalized, w))) {
    intent = 'repeat_or_reexplain';
  } else if (issueStatusType) {
    intent = 'issue_help';
  } else if (ELIGIBILITY_WORDS.some((w) => includesToken(normalized, w))) {
    intent = 'check_eligibility';
  } else if (
    APPLY_WORDS.some((w) => includesToken(normalized, w)) ||
    mentionedScheme !== undefined ||
    mentionedSchemeIndex !== undefined
  ) {
    intent = 'explain_steps';
  } else if (
    NEGATIVE_WORDS.some((w) => includesToken(normalized, w)) &&
    Object.keys(extractedProfile).length === 0
  ) {
    intent = 'negative';
  } else if (
    AFFIRMATIVE_WORDS.some((w) => includesToken(normalized, w)) &&
    Object.keys(extractedProfile).length === 0
  ) {
    intent = 'affirmative';
  } else if (extractedProfile.userGroup) {
    intent = 'discover_schemes';
  }

  const ambiguousFields: string[] = [];
  if (invalidEntities.length > 0) {
    ambiguousFields.push(...invalidEntities.map((e) => e.field));
  }

  const isUncertain =
    intent === 'unclear' ||
    invalidEntities.length > 0 ||
    (intent === 'provide_info' &&
      Object.keys(extractedProfile).length === 0 &&
      !mentionedScheme &&
      mentionedSchemeIndex === undefined);

  return {
    raw,
    normalized,
    intent,
    detectedScriptLanguage,
    extractedProfile,
    invalidEntities,
    mentionedScheme,
    mentionedSchemeIndex,
    issueStatusType,
    issueCategory,
    isLowMeaning,
    uncertainty: {
      isUncertain,
      reason:
        invalidEntities.length > 0
          ? invalidEntities[0].message
          : isUncertain
            ? 'Could not confidently extract intent or profile details.'
            : undefined,
      ambiguousFields,
    },
  };
}
