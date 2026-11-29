import type {
  EligibilityEvaluation,
  LanguageCode,
  Scheme,
} from '../types/assistant';

/**
 * Generates transparent, citizen-friendly explanations grounded strictly in
 * actual eligibility evaluation results and relevance signals.
 */
export function buildEligibilityExplanation(
  evaluation: EligibilityEvaluation,
  language: LanguageCode = 'en-IN'
): string {
  const isHindi = language === 'hi-IN' || language === 'raj-IN';
  const isHinglish = language === 'hinglish';

  if (evaluation.status === 'ineligible') {
    const failed = evaluation.failedRequirements.join('; ');
    if (isHindi) {
      return `यह योजना अभी पात्र नहीं दिखती: ${failed}।`;
    }
    if (isHinglish) {
      return `Abhi ke details ke hisaab se yeh scheme eligible nahi lagti: ${failed}.`;
    }
    return `Not eligible based on your details: ${failed}.`;
  }

  if (evaluation.status === 'insufficient_information') {
    const missing = evaluation.missingInformation.join(', ');
    if (isHindi) {
      return `सही पात्रता जांचने के लिए यह जानकारी चाहिए: ${missing}।`;
    }
    if (isHinglish) {
      return `Exact eligibility check karne ke liye yeh details chahiye: ${missing}.`;
    }
    return `Additional details needed to check eligibility: ${missing}.`;
  }

  if (evaluation.status === 'potentially_eligible') {
    const matched = evaluation.matchedRequirements.join('; ');
    if (isHindi) {
      return `आपकी दी गई जानकारी (${matched}) मेल खाती है, लेकिन अंतिम पात्रता आधिकारिक पोर्टल पर सत्यापित होगी।`;
    }
    if (isHinglish) {
      return `Aapke details (${matched}) match karte hain, lekin final verification official portal par hoga.`;
    }
    return `Your details (${matched}) match known criteria, while final checks remain on the official portal.`;
  }

  const matched = evaluation.matchedRequirements.join('; ');
  if (isHindi) {
    return `दी गई सभी अनिवार्य शर्तें पूरी होती हैं (${matched})।`;
  }
  if (isHinglish) {
    return `Diye gaye sabhi mandatory criteria match karte hain (${matched}).`;
  }
  return `All checked mandatory criteria are satisfied (${matched}).`;
}

export function buildRecommendationReason(
  scheme: Scheme,
  evaluation: EligibilityEvaluation,
  relevanceReasons: string[],
  language: LanguageCode = 'en-IN'
): string {
  const relevancePart =
    relevanceReasons.length > 0
      ? `Suggested because it ${relevanceReasons.join(' and ')}.`
      : `Relevant ${scheme.category} scheme.`;
  const eligPart = buildEligibilityExplanation(evaluation, language);
  return `${relevancePart} ${eligPart}`;
}
