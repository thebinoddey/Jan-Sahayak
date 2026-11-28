import { SCHEMES } from '../data/schemes';
import type {
  LanguageCode,
  Scheme,
  UserGroup,
  UserProfile,
} from '../types/assistant';

export type DetectedIntent =
  | 'issue_help'
  | 'explain_steps'
  | 'discover_schemes'
  | 'affirmative'
  | 'negative'
  | 'repeat_or_reexplain'
  | 'start_over'
  | 'provide_info'
  | 'unclear';

export interface ParsedUtterance {
  raw: string;
  normalized: string;
  intent: DetectedIntent;
  detectedScriptLanguage?: LanguageCode;
  extractedProfile: Partial<UserProfile>;
  mentionedScheme?: Scheme;
  mentionedSchemeIndex?: number; // 0, 1, 2
  issueStatusType?: 'pending' | 'rejected' | 'stuck';
  isLowMeaning: boolean;
}

const INDIAN_STATES: { canonical: string; patterns: string[] }[] = [
  { canonical: 'Rajasthan', patterns: ['rajasthan', 'rj', 'jaipur', 'jodhpur', 'udaipur', 'marwar', 'mewar', 'राजस्थान'] },
  { canonical: 'Punjab', patterns: ['punjab', 'pb', 'ludhiana', 'amritsar', 'patiala', 'पंजाब', 'ਪੰਜਾਬ'] },
  { canonical: 'West Bengal', patterns: ['west bengal', 'bengal', 'wb', 'kolkata', 'howrah', 'बंगाल', 'পশ্চিমবঙ্গ', 'বাংলা'] },
  { canonical: 'Tamil Nadu', patterns: ['tamil nadu', 'tamilnadu', 'tn', 'chennai', 'madurai', 'coimbatore', 'தமிழ்நாடு', 'तमिलनाडु'] },
  { canonical: 'Uttar Pradesh', patterns: ['uttar pradesh', 'up', 'lucknow', 'varanasi', 'kanpur', 'उत्तर प्रदेश', 'यूपी'] },
  { canonical: 'Bihar', patterns: ['bihar', 'patna', 'gaya', 'बिहार'] },
  { canonical: 'Maharashtra', patterns: ['maharashtra', 'mh', 'mumbai', 'pune', 'nagpur', 'महाराष्ट्र'] },
  { canonical: 'Madhya Pradesh', patterns: ['madhya pradesh', 'mp', 'bhopal', 'indore', 'मध्य प्रदेश'] },
  { canonical: 'Gujarat', patterns: ['gujarat', 'gj', 'ahmedabad', 'surat', 'गुजरात'] },
  { canonical: 'Haryana', patterns: ['haryana', 'hr', 'rohtak', 'hisar', 'हरियाणा'] },
  { canonical: 'Odisha', patterns: ['odisha', 'orissa', 'bhubaneswar', 'ओडिशा'] },
  { canonical: 'Karnataka', patterns: ['karnataka', 'ka', 'bengaluru', 'bangalore', 'कर्नाटक'] },
  { canonical: 'Kerala', patterns: ['kerala', 'kl', 'kochi', 'thiruvananthapuram', 'केरल'] },
  { canonical: 'Assam', patterns: ['assam', 'guwahati', 'असम'] },
  { canonical: 'Jharkhand', patterns: ['jharkhand', 'ranchi', 'झारखंड'] },
  { canonical: 'Chhattisgarh', patterns: ['chhattisgarh', 'raipur', 'छत्तीसगढ़'] },
  { canonical: 'Telangana', patterns: ['telangana', 'hyderabad', 'तेलंगाना'] },
  { canonical: 'Andhra Pradesh', patterns: ['andhra pradesh', 'andhra', 'ap', 'vijayawada', 'आंध्र प्रदेश'] },
  { canonical: 'Delhi', patterns: ['delhi', 'new delhi', 'दिल्ली'] },
  { canonical: 'Uttarakhand', patterns: ['uttarakhand', 'dehradun', 'उत्तराखंड'] },
  { canonical: 'Himachal Pradesh', patterns: ['himachal', 'shimla', 'हिमाचल'] },
];

const GROUP_KEYWORDS: { group: UserGroup; words: string[] }[] = [
  {
    group: 'student',
    words: [
      'student', 'scholarship', 'college', 'school', 'study', 'studying', 'university',
      'iti', 'diploma', 'degree', 'padhai', 'padhna', 'padhta', 'padhti', 'padhba',
      'chhatravritti', 'छात्र', 'छात्रा', 'छात्रवृत्ति', 'पढ़ाई', 'पढ़बा', 'स्कॉलरशिप',
      'कॉलेज', 'स्कूल', 'छोरी', 'ਵਜ਼ੀਫ਼ਾ', 'ਵਿਦਿਆਰਥੀ', 'ਪੜ੍ਹਾਈ', 'ਕਾਲਜ',
      'ছাত্র', 'ছাত্রী', 'বৃত্তি', 'পড়াশোনা', 'কলেজ', 'மாணவர்', 'மாணவி',
      'கல்வி', 'உதவித்தொகை', 'கல்லூரி',
    ],
  },
  {
    group: 'farmer',
    words: [
      'farmer', 'farming', 'agriculture', 'crop', 'crops', 'kisan', 'kisaan', 'kheti',
      'fasal', 'khet', 'krishi', 'irrigation', 'solar pump', 'kcc', 'किसान', 'खेती',
      'फसल', 'कृषि', 'खेत', 'पंप', 'सोलर', 'ਖੇਤੀ', 'ਕਿਸਾਨ', 'ਫ਼ਸਲ',
      'কৃষক', 'চাষ', 'চাষি', 'ফসল', 'விவசாயி', 'விவசாயம்', 'பயிர்',
    ],
  },
  {
    group: 'women',
    words: [
      'woman', 'women', 'female', 'girl', 'pregnant', 'pregnancy', 'mother', 'maternity',
      'mahila', 'aurat', 'lugai', 'shg', 'self help', 'lakhpati', 'widow', 'wife',
      'महिला', 'औरत', 'लुगाई', 'गर्भवती', 'माता', 'स्वयं सहायता', 'ਔਰਤ', 'ਮਹਿਲਾ',
      'মহিলা', 'নারী', 'স্বনির্ভর', 'গর্ভবতী', 'பெண்', 'பெண்கள்', 'மகளிர்',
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
      'parivar', 'ilaaj', 'मकान', 'घर', 'आवास', 'परिवार', 'राशन', 'इलाज', 'अस्पताल',
      'आयुष्मान', 'गरीब', 'ਪਰਿਵਾਰ', 'ਘਰ', 'ਇਲਾਜ', 'পরিবার', 'বাড়ি', 'চিকিৎসা',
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
      'atkaa', 'atkyo', 'ruka', 'ruk gaya', 'nahi aaya', 'nahi mila', 'अटका',
      'अटक', 'अटक्यो', 'रुका', 'रुक गया', 'नहीं आया', 'रुक', 'আটকে', 'বন্ধ', 'தடை',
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
  { id: 'nsp-post-matric', patterns: ['nsp', 'post matric', 'national scholarship', 'पोस्ट मैट्रिक', 'छात्रवृत्ति'] },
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
    // Check Rajasthani dialect markers inside Devanagari
    if (/(म्हाने|म्हारो|म्हारी|थारो|थाने|कांई|खातर|चाहीजे|कोनी|अटक्यो|घणो|छोरी)/.test(text)) {
      return 'raj-IN';
    }
    return 'hi-IN';
  }
  return undefined;
}

function includesToken(normalized: string, phrase: string): boolean {
  if (/[\u0900-\u0DFF]/.test(phrase)) {
    return normalized.includes(phrase);
  }
  if (phrase.includes(' ')) {
    return normalized.includes(phrase);
  }
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|\\b)${escaped}(\\b|$)`, 'i').test(normalized);
}

export function extractIncomeRupees(normalized: string): number | undefined {
  if (/(no income|zero income|kuch nahi|कोई आय नहीं|ਆਮਦਨ ਨਹੀਂ)/.test(normalized)) {
    return 0;
  }

  // Match "1.5 lakh", "2 lac", "2.5 लाख"
  const lakhMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|लाख|ਲੱਖ|লক্ষ|লাখ|லட்சம்)/i);
  if (lakhMatch) {
    const val = parseFloat(lakhMatch[1]);
    if (!Number.isNaN(val)) return Math.round(val * 100000);
  }

  // Match "50 hazar", "80k", "50 thousand", "50 हजार"
  const hazarMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:k|hazar|hazaar|thousand|हजार|हज़ार|ਹਜ਼ਾਰ|হাজার|ஆயிரம்)/i);
  if (hazarMatch) {
    const val = parseFloat(hazarMatch[1]);
    if (!Number.isNaN(val)) return Math.round(val * 1000);
  }

  // Match explicit currency / large numeric amounts (e.g. ₹120000 or 1,50,000)
  const cleanDigits = normalized.replace(/,/g, '');
  const bigNumMatch = cleanDigits.match(/(?:₹|rs\.?|inr|income|aay|salary|आमदनी|आय)?\s*(\d{4,7})/i);
  if (bigNumMatch) {
    const val = parseInt(bigNumMatch[1], 10);
    if (!Number.isNaN(val) && val >= 1000 && val <= 5000000) {
      return val;
    }
  }

  return undefined;
}

export function extractAge(normalized: string, expectingAge: boolean): number | undefined {
  // Explicit age context
  const ageExplicit = normalized.match(
    /(?:age\s*(?:is)?|umar|umr|उमर|उम्र|ਉਮਰ|বয়স|வயது)\s*[:=-]?\s*(\d{1,2})|(\d{1,2})\s*(?:years?|yrs?|saal|sal|साल|वर्ष|ਸਾਲ|বছর|வயது)/i
  );
  if (ageExplicit) {
    const num = parseInt(ageExplicit[1] ?? ageExplicit[2], 10);
    if (num >= 10 && num <= 99) return num;
  }

  // Standalone 2-digit number when assistant just asked for age
  if (expectingAge) {
    const stripped = normalized.replace(/,/g, '');
    const standalone = stripped.match(/^\s*(\d{1,2})\s*$/);
    if (standalone) {
      const num = parseInt(standalone[1], 10);
      if (num >= 10 && num <= 99) return num;
    }
    const inline = stripped.match(/\b(\d{2})\b/);
    if (inline && !/(lakh|lac|hazar|k\b|thousand)/i.test(stripped)) {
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

  // Detect empty / noise-only / gibberish utterances
  const strippedNoise = normalized.replace(/[^a-z0-9\u0900-\u0DFF]/g, '');
  const isLowMeaning =
    strippedNoise.length < 2 ||
    /^(um+|uh+|hmm+|er+|aaa+|noise|background|\.\.\.+)$/i.test(normalized);

  const extractedProfile: Partial<UserProfile> = {};

  // State extraction
  for (const st of INDIAN_STATES) {
    if (st.patterns.some((p) => includesToken(normalized, p))) {
      extractedProfile.state = st.canonical;
      break;
    }
  }

  // User group extraction
  for (const entry of GROUP_KEYWORDS) {
    if (entry.words.some((w) => includesToken(normalized, w))) {
      extractedProfile.userGroup = entry.group;
      break;
    }
  }

  // Gender extraction
  if (
    ['female', 'woman', 'women', 'girl', 'pregnant', 'mother', 'mahila', 'aurat', 'lugai', 'chhori', 'ladki', 'wife', 'महिला', 'औरत', 'लुगाई', 'छोरी', 'ਔਰਤ', 'ਮਹਿਲਾ', 'মহিলা', 'பெண்'].some(
      (w) => includesToken(normalized, w)
    )
  ) {
    extractedProfile.gender = 'female';
  } else if (
    ['male', 'man', 'boy', 'ladka', 'purush', 'पुरुष', 'लड़का'].some((w) =>
      includesToken(normalized, w)
    )
  ) {
    extractedProfile.gender = 'male';
  }

  // Education extraction
  if (/(college|b\.?a|b\.?sc|b\.?tech|degree|university|graduation|कॉलेज|ਕਾਲਜ|কলেজ|கல்லூரி)/.test(normalized)) {
    extractedProfile.educationLevel = 'college';
  } else if (/(11th|12th|school|class 10|class 12|iti|diploma|स्कूल|पढ़ाई)/.test(normalized)) {
    extractedProfile.educationLevel = 'school';
  } else if (/(graduate|post graduate|masters|m\.?a|m\.?sc)/.test(normalized)) {
    extractedProfile.educationLevel = 'graduate';
  }

  // Land ownership extraction
  if (
    /(no land|landless|tenant|rented land|kiraye|bina zameen|जमीन नहीं|भूमिहीन)/.test(normalized)
  ) {
    extractedProfile.landOwner = false;
  } else if (
    /(own land|my land|landowner|bigha|acre|hectare|jamabandi|khatauni|khet hai|apni zameen|अपनी जमीन|खेती की जमीन|खेत है)/.test(
      normalized
    )
  ) {
    extractedProfile.landOwner = true;
  }

  // Age and income extraction
  const expectingAge = options?.expectingField === 'age';
  const expectingIncome = options?.expectingField === 'annualIncome';
  const age = extractAge(normalized, expectingAge);
  if (age !== undefined) extractedProfile.age = age;

  let income = extractIncomeRupees(normalized);
  if (income === undefined && expectingIncome) {
    const plain = normalized.replace(/,/g, '').match(/^\s*(\d{1,3})\s*$/);
    if (plain) {
      // User answered "2" when asked for annual income in lakhs/rupees? Treat <= 15 as lakhs only if small, else uncertain
      const n = parseInt(plain[1], 10);
      if (n >= 1 && n <= 15) {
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
  if (/(first|1st|option 1|number 1|pehla|pahla|पहला|ਪਹਿਲਾ|প্রথম|முதல்|^\s*1\s*$)/i.test(normalized)) {
    mentionedSchemeIndex = 0;
  } else if (/(second|2nd|option 2|number 2|doosra|dusra|दूसरा|ਦੂਜਾ|দ্বিতীয়|இரண்டாவது|^\s*2\s*$)/i.test(normalized)) {
    mentionedSchemeIndex = 1;
  } else if (/(third|3rd|option 3|number 3|teesra|tisra|तीसरा|ਤੀਜਾ|তৃতীয়|மூன்றாவது|^\s*3\s*$)/i.test(normalized)) {
    mentionedSchemeIndex = 2;
  }

  // Issue status extraction
  let issueStatusType: 'pending' | 'rejected' | 'stuck' | undefined;
  for (const ik of ISSUE_KEYWORDS) {
    if (ik.words.some((w) => includesToken(normalized, w))) {
      issueStatusType = ik.status;
      break;
    }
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

  return {
    raw,
    normalized,
    intent,
    detectedScriptLanguage,
    extractedProfile,
    mentionedScheme,
    mentionedSchemeIndex,
    issueStatusType,
    isLowMeaning,
  };
}
