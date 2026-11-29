export type LanguageCode =
  | 'en-IN'
  | 'hi-IN'
  | 'hinglish'
  | 'raj-IN'
  | 'pa-IN'
  | 'bn-IN'
  | 'ta-IN';

export type UserGroup = 'student' | 'farmer' | 'women' | 'youth' | 'family';

export type OccupationType =
  | 'student'
  | 'farmer'
  | 'unemployed'
  | 'self_employed'
  | 'salaried'
  | 'homemaker'
  | 'other';

export type EligibilityStatus =
  | 'eligible'
  | 'potentially_eligible'
  | 'ineligible'
  | 'insufficient_information';

export type SchemeCategory =
  | 'scholarship'
  | 'agriculture'
  | 'women'
  | 'employment'
  | 'welfare';

export type VerificationStatus = 'verified_official' | 'sample_data';

export type FlowStep =
  | 'welcome'
  | 'understand_need'
  | 'consent'
  | 'collect_details'
  | 'confirm_details'
  | 'recommend_schemes'
  | 'application_steps'
  | 'issue_resolution'
  | 'summary';

export interface EligibilityRules {
  minAge?: number;
  maxAge?: number;
  maxIncome?: number;
  gender?: 'female' | 'any';
  requiresLand?: boolean;
  requiresStudent?: boolean;
  ruralPriority?: boolean;
  requiresRuralResidence?: boolean;
  stateScope?: string;
  allowedStates?: string[];
  requiredOccupations?: OccupationType[];
  unverifiedRequirements?: string[];
}

export interface ApplyStep {
  title: string;
  where: string;
  detail: string;
}

export interface CommonIssueGuide {
  statusType: 'pending' | 'rejected' | 'stuck';
  symptom: string;
  likelyCause: string;
  nextStep: string;
}

export interface Scheme {
  id: string;
  name: string;
  shortName: string;
  department: string;
  category: SchemeCategory;
  targetGroups: UserGroup[];
  verificationStatus: VerificationStatus;
  verificationNote: string;
  purpose: string;
  simpleEligibility: string[];
  eligibilityRules: EligibilityRules;
  benefits: string;
  requiredDocuments: string[];
  deadlineInfo: string;
  officialUrl: string;
  portalName: string;
  helpline: string;
  applySteps: ApplyStep[];
  trackingSteps: string[];
  commonIssues: CommonIssueGuide[];
}

export interface EligibilityEvaluation {
  schemeId: string;
  status: EligibilityStatus;
  matchedRequirements: string[];
  failedRequirements: string[];
  missingInformation: string[];
  unverifiedRequirements: string[];
  explanation: string;
  ruleSources: string[];
}

export interface ValidationIssue {
  field: string;
  message: string;
  code:
    | 'invalid_type'
    | 'out_of_range'
    | 'missing_required'
    | 'conflicting_rules'
    | 'invalid_url'
    | 'unsupported_value';
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface SchemeMatch {
  scheme: Scheme;
  matchReason: string;
  cautionNote: string;
  eligibility?: EligibilityEvaluation;
  relevanceScore?: number;
}

export interface UserProfile {
  userGroup?: UserGroup;
  occupation?: OccupationType;
  state?: string;
  age?: number;
  annualIncome?: number;
  gender?: 'female' | 'male' | 'other';
  educationLevel?: 'school' | 'college' | 'graduate' | 'none';
  landOwner?: boolean;
  isRural?: boolean;
  hasBankAadhaar?: boolean;
}

export interface PendingConfirmation {
  summaryText: string;
  proposedUpdates: Partial<UserProfile>;
  fieldsToConfirm: string[];
}

export interface IssueContext {
  schemeId?: string;
  schemeName?: string;
  statusType?: 'pending' | 'rejected' | 'stuck';
  issueCategory?:
    | 'payment_dbt'
    | 'aadhaar_ekyc'
    | 'document_verification'
    | 'portal_error'
    | 'general';
  durationNote?: string;
  errorNote?: string;
}

export interface IssueResolutionPlan {
  schemeName: string;
  statusType: 'pending' | 'rejected' | 'stuck';
  likelyCauses: string[];
  actionSteps: string[];
  portalUrl: string;
  portalName: string;
  helpline: string;
  grievancePortal: string;
}

export interface QuickReply {
  label: string;
  value: string;
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user' | 'system';
  text: string;
  timestamp: number;
  language: LanguageCode;
  cardType?:
    | 'consent'
    | 'confirmation'
    | 'schemes'
    | 'apply_steps'
    | 'issue_resolution'
    | 'summary';
  schemes?: SchemeMatch[];
  selectedScheme?: Scheme;
  confirmation?: PendingConfirmation;
  issueResolution?: IssueResolutionPlan;
  quickReplies?: QuickReply[];
  isLowConfidence?: boolean;
}

export interface AssistantSessionState {
  language: LanguageCode;
  step: FlowStep;
  consentGiven: boolean | null;
  profile: UserProfile;
  pendingQuestionKey: keyof UserProfile | null;
  pendingConfirmation: PendingConfirmation | null;
  recommendedSchemeIds: string[];
  selectedSchemeId: string | null;
  issueContext: IssueContext;
  messages: ChatMessage[];
  lastUpdated: number;
}

export type AuthIdentifierType = 'email' | 'phone';

export interface PrototypeAuthUser {
  id: string;
  fullName?: string;
  identifierType: AuthIdentifierType;
  identifier: string;
  createdAt: number;
}
