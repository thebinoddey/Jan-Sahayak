import type { Scheme } from '../types/assistant';

/**
 * Scheme catalog for the JanSahayak prototype.
 * Official entries include verified portal URLs and honest deadline/cycle notes
 * without inventing cut-off dates or guaranteeing eligibility.
 * Two clearly labeled `sample_data` entries illustrate regional/state programs.
 */
export const SCHEMES: Scheme[] = [
  {
    id: 'pm-kisan',
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    shortName: 'PM-KISAN',
    department: 'Ministry of Agriculture & Farmers Welfare',
    category: 'agriculture',
    targetGroups: ['farmer', 'family'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (pmkisan.gov.in). Rules and exclusions (such as income-tax payers) apply; verify final eligibility on the portal.',
    purpose:
      'Direct yearly cash support to landholding farmer families to help pay for seeds, fertilizer, and farming needs.',
    simpleEligibility: [
      'Your family owns cultivable farmland in your name in state land records',
      'Family members are not government officers, MPs/MLAs, or income-tax payers',
      'Aadhaar is linked with your active bank account (e-KYC completed)',
    ],
    eligibilityRules: {
      minAge: 18,
      requiresLand: true,
      gender: 'any',
    },
    benefits: '₹6,000 per year, sent directly to your bank account in 3 installments of ₹2,000 each.',
    requiredDocuments: [
      'Aadhaar Card',
      'Land ownership record (Khatauni / Patta / Jamabandi)',
      'Bank passbook linked with Aadhaar',
      'Active mobile number for OTP',
    ],
    deadlineInfo: 'Open year-round — new farmer registrations are accepted continuously.',
    officialUrl: 'https://pmkisan.gov.in/',
    portalName: 'PM-KISAN Portal',
    helpline: '155261 / 011-24300606',
    applySteps: [
      {
        title: 'Complete Aadhaar e-KYC first',
        where: 'PM-KISAN Portal or nearest CSC (Jan Seva Kendra)',
        detail:
          'Open pmkisan.gov.in and tap "e-KYC", or visit your nearest Common Service Centre (CSC) with Aadhaar and phone.',
      },
      {
        title: 'Submit New Farmer Registration',
        where: 'pmkisan.gov.in -> New Farmer Registration (or State Agriculture Office / Patwari)',
        detail:
          'Enter Aadhaar number, mobile number, state, and upload your land record (Khatauni/Jamabandi) and bank details.',
      },
      {
        title: 'Local verification & DBT check',
        where: 'State Nodal Officer / Bank branch',
        detail:
          'Your local revenue/agriculture officer verifies land records. Make sure your bank account has NPCI Aadhaar seeding turned on.',
      },
    ],
    trackingSteps: [
      'Go to pmkisan.gov.in and tap "Know Your Status".',
      'Enter your Registration Number and OTP sent to your Aadhaar-linked mobile.',
      'Check three green ticks: Land Seeding, e-KYC Status, and Aadhaar Bank Account Seeding.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Installment showing "Waiting for approval by state" or "FTO not generated"',
        likelyCause: 'Land seeding or e-KYC is still marked "No", or bank Aadhaar seeding (NPCI) is inactive.',
        nextStep:
          'Check "Know Your Status" on pmkisan.gov.in. If e-KYC or Land Seeding shows "No", visit your CSC for e-KYC or Tehsil/Patwari with land papers.',
      },
      {
        statusType: 'rejected',
        symptom: 'Installment stopped or rejected after earlier payments',
        likelyCause: 'Bank account closed/IFSC changed, or NPCI DBT mapping shifted/disabled.',
        nextStep:
          'Visit your bank branch and ask them to enable "Aadhaar NPCI DBT Mapper" on your active account, or open an India Post Payments Bank (IPPB) DBT account.',
      },
      {
        statusType: 'stuck',
        symptom: 'Applied months ago and status has not moved',
        likelyCause: 'State-level district verification queue or mismatch between Aadhaar name and land record name.',
        nextStep:
          'Use "Status of Self Registered Farmer" on pmkisan.gov.in or call 155261 / visit your Block Agriculture Officer with your registration slip.',
      },
    ],
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    shortName: 'Fasal Bima (PMFBY)',
    department: 'Ministry of Agriculture & Farmers Welfare',
    category: 'agriculture',
    targetGroups: ['farmer'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (pmfby.gov.in). Cut-off dates depend on each state and crop season.',
    purpose:
      'Low-cost crop insurance that protects farmers from money loss if crops fail due to drought, flood, hail, or pests.',
    simpleEligibility: [
      'Farmers growing notified crops in a notified area (both loanee and non-loanee farmers)',
      'Tenant farmers and sharecroppers are also eligible in participating states with valid proof',
    ],
    eligibilityRules: {
      minAge: 18,
      gender: 'any',
    },
    benefits:
      'Farmers pay only a tiny share of the premium (up to 2% for Kharif, 1.5% for Rabi, 5% for commercial/horticultural crops); the government pays the rest.',
    requiredDocuments: [
      'Aadhaar Card',
      'Land record (ROR / LPC) or tenancy/sharecropping agreement',
      'Bank account passbook',
      'Sowing declaration / crop certificate',
    ],
    deadlineInfo:
      'Seasonal cut-off dates (Kharif usually ~July, Rabi usually ~December, exact date varies by state). Check pmfby.gov.in for your district.',
    officialUrl: 'https://pmfby.gov.in/',
    portalName: 'PMFBY Portal / Krishi Rakshak',
    helpline: '14447 (Krishi Rakshak Helpline)',
    applySteps: [
      {
        title: 'Choose Farmer Corner on PMFBY or visit CSC/Bank',
        where: 'pmfby.gov.in, KCC bank branch, or nearest CSC',
        detail:
          'If you have a Kisan Credit Card loan, ask your bank branch if your crop is insured. Non-loanee farmers can apply via pmfby.gov.in or CSC.',
      },
      {
        title: 'Enter crop and land details before season cut-off',
        where: 'PMFBY Farmer Application',
        detail: 'Select state, district, crop sown, land area, and upload sowing details & bank passbook.',
      },
      {
        title: 'Keep policy receipt & report crop loss within 72 hours',
        where: 'Crop Insurance App or 14447 helpline',
        detail:
          'Save your application number. If localized weather damage happens, report within 72 hours on the Crop Insurance App or call 14447.',
      },
    ],
    trackingSteps: [
      'Visit pmfby.gov.in and open "Application Status".',
      'Enter your 18-digit Receipt / Policy Number.',
      'Check if your application is approved by the insurance company and whether claim payout is processed.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Crop loss reported but claim still pending',
        likelyCause: 'Yield/crop-cutting experiment data from the state or bank account verification is awaited.',
        nextStep: 'Call the official Krishi Rakshak Helpline 14447 with your policy number to log a follow-up ticket.',
      },
      {
        statusType: 'rejected',
        symptom: 'Application rejected by insurance company',
        likelyCause: 'Mismatch in land survey number, wrong crop name, or duplicate insurance on same land.',
        nextStep:
          'Visit your bank/CSC with land papers and ask for the rejection remark; escalate via Krishi Rakshak Portal (pmfby.gov.in) or 14447.',
      },
      {
        statusType: 'stuck',
        symptom: 'Premium deducted from KCC but no policy number received',
        likelyCause: 'Bank branch has not uploaded farmer data to the PMFBY portal before the cut-off.',
        nextStep:
          'Take your bank passbook entry showing premium deduction to your bank manager immediately and call 14447.',
      },
    ],
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    shortName: 'Kisan Credit Card',
    department: 'Ministry of Agriculture & Farmers Welfare / NABARD',
    category: 'agriculture',
    targetGroups: ['farmer'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (myscheme.gov.in / NABARD / Banks). Interest subvention applies on timely repayment.',
    purpose:
      'Provides farmers easy, low-interest loans for seeds, fertilizers, equipment, dairy, or fishery without going to moneylenders.',
    simpleEligibility: [
      'Owner cultivators, tenant farmers, oral lessees, sharecroppers, or dairy/fishery farmers',
      'Age generally between 18 and 75 years (co-borrower needed above 60 in some banks)',
    ],
    eligibilityRules: {
      minAge: 18,
      maxAge: 75,
      gender: 'any',
    },
    benefits:
      'Crop loans at an effective ~4% interest rate (with timely repayment interest subsidy); collateral-free up to ₹1.6 lakh (higher limits with security).',
    requiredDocuments: [
      'Aadhaar Card & PAN (if available)',
      'Land records or lease/dairy/fishery proof',
      '2 passport-size photos',
      'Filled KCC form from bank or CSC',
    ],
    deadlineInfo: 'Open year-round through public sector, regional rural, and cooperative banks.',
    officialUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    portalName: 'MyScheme / Nearest Bank / CSC',
    helpline: '1800-180-1551 (Kisan Call Centre)',
    applySteps: [
      {
        title: 'Get the simple 1-page KCC application form',
        where: 'Your bank branch, JanSamarth portal, or CSC',
        detail:
          'PM-KISAN beneficiaries can use the simplified 1-page KCC form available at banks and pmkisan.gov.in.',
      },
      {
        title: 'Submit land/activity proof and KYC',
        where: 'Nearest rural/commercial/cooperative bank branch',
        detail:
          'Submit Aadhaar, land record (or animal husbandry/fishery proof), and take an acknowledgement receipt with date.',
      },
      {
        title: 'Bank appraisal & card issue',
        where: 'Bank branch',
        detail:
          'Banks are advised to process complete KCC applications within ~14 days. Once approved, you receive a RuPay KCC card.',
      },
    ],
    trackingSteps: [
      'Keep your dated bank acknowledgement slip or JanSamarth application ID.',
      'Check status at the bank branch or on jansamarth.in if applied online.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Bank has not processed KCC form after 2–3 weeks',
        likelyCause: 'Incomplete land verification or pending no-dues check from other local banks.',
        nextStep:
          'Meet the Branch Manager with your dated receipt; if unresolved, contact the District Lead Bank Manager (LDM) or call Kisan Call Centre 1800-180-1551.',
      },
      {
        statusType: 'rejected',
        symptom: 'KCC refused due to old loan',
        likelyCause: 'Previous unpaid overdue loan showing in credit record.',
        nextStep:
          'Ask the bank for the exact written reason. Clear or settle any overdue account and obtain a No-Dues Certificate before reapplying.',
      },
      {
        statusType: 'stuck',
        symptom: 'Stuck in online JanSamarth / PM-KISAN KCC queue',
        likelyCause: 'Digital application not picked up by selected branch.',
        nextStep:
          'Download the online application PDF and hand-deliver it with KYC copies to the selected bank branch.',
      },
    ],
  },
  {
    id: 'nsp-post-matric',
    name: 'Post Matric Scholarship (National Scholarship Portal)',
    shortName: 'Post Matric Scholarship',
    department: 'Ministry of Social Justice & Empowerment / NSP',
    category: 'scholarship',
    targetGroups: ['student', 'youth'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (scholarships.gov.in). Exact income caps and opening dates differ by SC/ST/OBC/Minority category & state.',
    purpose:
      'Helps students from low-income families pay college, ITI, diploma, or Class 11–12 tuition fees and monthly study expenses.',
    simpleEligibility: [
      'Studying in Class 11, 12, ITI, Diploma, Degree, or Post-Graduate course in a recognized institution',
      'Annual family income within scheme limit (commonly ₹2.5 lakh/year; varies by state/category)',
      'Passed the previous qualifying exam',
    ],
    eligibilityRules: {
      minAge: 15,
      maxAge: 35,
      maxIncome: 250000,
      requiresStudent: true,
      gender: 'any',
    },
    benefits:
      'Reimbursement of tuition/compulsory fees plus monthly maintenance allowance sent directly to the student’s Aadhaar-seeded bank account.',
    requiredDocuments: [
      'Aadhaar Card & OTR (One Time Registration) ID',
      'Valid Income Certificate issued by Tehsildar/Revenue authority',
      'Caste / Community Certificate (if applicable)',
      'Previous year marksheet & current fee receipt',
      'Bonafide Student Certificate from school/college',
      'Aadhaar-seeded bank passbook',
    ],
    deadlineInfo:
      'Annual academic cycle (usually opens around July–October each year). Check scholarships.gov.in for live open dates — do not rely on past dates.',
    officialUrl: 'https://scholarships.gov.in/',
    portalName: 'National Scholarship Portal (NSP)',
    helpline: '0120-6619540 / helpdesk@nsp.gov.in',
    applySteps: [
      {
        title: 'Complete OTR (One Time Registration) & Face Auth',
        where: 'scholarships.gov.in or NSP OTR App',
        detail:
          'Register once with Aadhaar and mobile number to get your permanent OTR ID on the National Scholarship Portal.',
      },
      {
        title: 'Fill the Scholarship Form & upload documents',
        where: 'scholarships.gov.in -> Student Login',
        detail:
          'Select your eligible scheme, enter previous marks, family income certificate number, and college details, then submit.',
      },
      {
        title: 'Get Institute Verification done',
        where: 'Your School / College Scholarship Nodal Officer',
        detail:
          'Give a printout and copies of documents to your school/college office so they verify your application on NSP before the institute deadline.',
      },
    ],
    trackingSteps: [
      'Log in on scholarships.gov.in with your OTR ID.',
      'Check "Track Status" to see where it sits: Institute Verification -> District/State Nodal Officer -> PFMS Payment.',
      'Also check PFMS (pfms.nic.in) -> "Track NSP Payments" once sent to PFMS.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Pending at Institute Level or District Nodal Officer',
        likelyCause: 'School/college nodal officer has not clicked verify, or district batch verification is in queue.',
        nextStep:
          'Show your application ID to your college/school scholarship clerk first. If already verified by college, contact your District Social Welfare / Education Officer.',
      },
      {
        statusType: 'rejected',
        symptom: 'Marked defective or rejected due to income/bonafide mismatch',
        likelyCause: 'Expired income certificate, blurry scan, or bank account not seeded with Aadhaar.',
        nextStep:
          'If marked "Defective", log in on NSP to re-upload the corrected document before the correction window closes. Check bank Aadhaar seeding at your bank.',
      },
      {
        statusType: 'stuck',
        symptom: 'Sent to PFMS for payment, but money has not arrived',
        likelyCause: 'NPCI Aadhaar mapper inactive or bank account dormant/KYC pending.',
        nextStep:
          'Check PFMS "Track NSP Payments" and visit your bank branch to confirm your account is active and seeded with Aadhaar in NPCI.',
      },
    ],
  },
  {
    id: 'pm-usp-csss',
    name: 'PM-USP Central Sector Scheme of Scholarship (College & University Students)',
    shortName: 'PM-USP College Scholarship',
    department: 'Department of Higher Education, Ministry of Education',
    category: 'scholarship',
    targetGroups: ['student', 'youth'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (scholarships.gov.in / education.gov.in). Merit-based top percentile criteria apply.',
    purpose:
      'Supports meritorious students from low- and middle-income families to complete regular college and university degrees.',
    simpleEligibility: [
      'Passed Class 12 board exam in the top 20th percentile of your state/central board',
      'Enrolled in a regular full-time undergraduate/postgraduate course (not distance/correspondence)',
      'Gross parental/family income up to ₹4.5 lakh per year',
    ],
    eligibilityRules: {
      minAge: 17,
      maxAge: 28,
      maxIncome: 450000,
      requiresStudent: true,
      gender: 'any',
    },
    benefits: '₹12,000 per year for the first 3 years of graduation, and ₹20,000 per year for 4th/5th year & PG.',
    requiredDocuments: [
      'Aadhaar Card & NSP OTR ID',
      'Class 12 Marksheet',
      'Family Income Certificate (up to ₹4.5 lakh)',
      'College Admission / Bonafide Certificate',
      'Aadhaar-linked Bank Account',
    ],
    deadlineInfo: 'Annual cycle on NSP (scholarships.gov.in) — check live portal dates for fresh & renewal windows.',
    officialUrl: 'https://scholarships.gov.in/',
    portalName: 'National Scholarship Portal (NSP)',
    helpline: '0120-6619540',
    applySteps: [
      {
        title: 'Create OTR on National Scholarship Portal',
        where: 'scholarships.gov.in',
        detail: 'Complete Aadhaar-based One Time Registration (OTR) and mobile verification.',
      },
      {
        title: 'Apply under Department of Higher Education -> PM-USP',
        where: 'scholarships.gov.in',
        detail: 'Enter Class 12 roll number, marks, college details, and upload income certificate.',
      },
      {
        title: 'College verification & annual renewal',
        where: 'College office & NSP',
        detail: 'Ask your college nodal officer to verify. Maintain at least 50% marks and 75% attendance to renew yearly.',
      },
    ],
    trackingSteps: [
      'Log in to scholarships.gov.in -> My Applications.',
      'Confirm Institute Verification and State Board merit list check are completed.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Renewal or fresh application waiting at college',
        likelyCause: 'College has not submitted annual marksheet/attendance verification.',
        nextStep: 'Meet your college scholarship nodal officer with your latest marksheet.',
      },
      {
        statusType: 'rejected',
        symptom: 'Not selected despite high marks',
        likelyCause: 'Quota per board/stream or missing board roll-number match on NSP.',
        nextStep: 'Verify your Class 12 roll number and board name match your marksheet exactly; call 0120-6619540 if needed.',
      },
      {
        statusType: 'stuck',
        symptom: 'Payment failed at PFMS',
        likelyCause: 'Aadhaar not seeded with bank account.',
        nextStep: 'Ask your bank to link Aadhaar for DBT (NPCI mapper). Payment retries automatically after seeding.',
      },
    ],
  },
  {
    id: 'pmmvy',
    name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    shortName: 'Matru Vandana (PMMVY)',
    department: 'Ministry of Women & Child Development',
    category: 'women',
    targetGroups: ['women', 'family'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (pmmvy.wcd.gov.in). Covers 1st child (and 2nd child if girl under PMMVY 2.0 guidelines).',
    purpose:
      'Cash assistance to pregnant and lactating mothers for better nutrition, rest, and health check-ups around childbirth.',
    simpleEligibility: [
      'Pregnant women and lactating mothers aged 19 years or above',
      'For the first living child (and second child if the second child is a girl, under PMMVY 2.0)',
      'Not in regular paid government employment receiving similar maternity leave benefits',
    ],
    eligibilityRules: {
      minAge: 19,
      maxAge: 50,
      gender: 'female',
    },
    benefits:
      '₹5,000 in installments (for 1st child) and ₹6,000 (if 2nd child is a girl), sent directly to the mother’s bank/post office account.',
    requiredDocuments: [
      'Mother’s Aadhaar Card',
      'MCP (Mother and Child Protection) Card from Anganwadi/ASHA',
      'Bank or Post Office passbook in mother’s own name (Aadhaar-linked)',
      'Child birth registration / immunization record for later installment',
    ],
    deadlineInfo: 'Open year-round — apply within the recommended pregnancy/post-birth window at Anganwadi or online.',
    officialUrl: 'https://pmmvy.wcd.gov.in/',
    portalName: 'PMMVY Portal / Anganwadi Centre',
    helpline: '14408 (PMMVY Helpline) / 181 (Women Helpline)',
    applySteps: [
      {
        title: 'Register pregnancy with ASHA or Anganwadi Centre',
        where: 'Nearest Anganwadi Centre (AWC) or pmmvy.wcd.gov.in',
        detail: 'Get your MCP (Mother-Child Protection) card made at your nearest Anganwadi or health sub-centre.',
      },
      {
        title: 'Submit PMMVY form via Anganwadi worker or Citizen Login',
        where: 'Anganwadi Centre or pmmvy.wcd.gov.in',
        detail: 'Provide Aadhaar, MCP card dates, and your own Aadhaar-seeded bank/post office account details.',
      },
      {
        title: 'Complete health check-up & child vaccination',
        where: 'Anganwadi / Govt Health Centre',
        detail: 'Updates to your MCP card (ANC check-up and child immunization) trigger the installment release.',
      },
    ],
    trackingSteps: [
      'Visit pmmvy.wcd.gov.in -> Citizen Login using your registered mobile number.',
      'Or ask your Anganwadi worker to check your beneficiary status on the PMMVY-CAS app.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'First installment received, second installment pending',
        likelyCause: 'Child birth registration or first-cycle vaccination details not updated in Anganwadi portal.',
        nextStep: 'Show your updated MCP card and birth certificate to your Anganwadi worker so they upload it.',
      },
      {
        statusType: 'rejected',
        symptom: 'Payment failed or rejected',
        likelyCause: 'Joint bank account used instead of mother’s single account, or Aadhaar not linked for DBT.',
        nextStep: 'Ensure the bank/post office account is solely in the mother’s name and Aadhaar DBT-seeded.',
      },
      {
        statusType: 'stuck',
        symptom: 'Application stuck at supervisor/CDPO verification',
        likelyCause: 'Document mismatch between Aadhaar and MCP card.',
        nextStep: 'Call PMMVY helpline 14408 or meet your local Anganwadi Supervisor / CDPO office.',
      },
    ],
  },
  {
    id: 'day-nrlm-lakhpati',
    name: 'DAY-NRLM Women Self-Help Group & Lakhpati Didi Support',
    shortName: 'Mahila SHG / Lakhpati Didi',
    department: 'Ministry of Rural Development (DAY-NRLM)',
    category: 'women',
    targetGroups: ['women', 'family', 'youth'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (aajeevika.gov.in / State Rural Livelihood Missions). Delivered via local SHGs.',
    purpose:
      'Helps rural women join Self-Help Groups (SHGs) to get low-interest business loans, training, and tools to start earning steadily.',
    simpleEligibility: [
      'Adult women (18+ years), especially from rural low-income households',
      'Willing to join or form a local 10–15 member Women Self-Help Group (SHG)',
    ],
    eligibilityRules: {
      minAge: 18,
      maxAge: 65,
      gender: 'female',
      ruralPriority: true,
    },
    benefits:
      'Revolving Fund (₹10,000–₹15,000 per SHG), Community Investment Fund, collateral-free bank loans at low interest, and free livelihood/enterprise training.',
    requiredDocuments: [
      'Aadhaar Card',
      'Individual bank account passbook',
      'Passport-size photo',
      'SHG membership resolution (prepared with local CRP/Block Mission)',
    ],
    deadlineInfo: 'Open year-round through your Gram Panchayat / Block SRLM office.',
    officialUrl: 'https://aajeevika.gov.in/',
    portalName: 'DAY-NRLM / State Rural Livelihood Mission',
    helpline: 'Contact your Block Mission Management Unit (BMMU) / Gram Panchayat',
    applySteps: [
      {
        title: 'Connect with your village SHG or CRP Didi',
        where: 'Gram Panchayat or Block Rural Livelihood Mission (BMMU)',
        detail:
          'Ask your Gram Panchayat or local Sakhi/CRP Didi to connect you with an active NRLM Self-Help Group in your ward/village.',
      },
      {
        title: 'Begin weekly savings & SHG grading',
        where: 'Village Organisation (VO) / SHG meeting',
        detail: 'Regular group savings and attendance unlock Revolving Fund and low-interest bank linkage.',
      },
      {
        title: 'Apply for livelihood training & enterprise loan',
        where: 'SHG / Cluster Level Federation (CLF)',
        detail: 'Submit a simple business plan (tailoring, dairy, kirana, pickle/papad, drone/agri service) to your SHG.',
      },
    ],
    trackingSteps: [
      'Check status directly in your SHG / Village Organisation register and LokOS portal via your Block Mission office.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'SHG formed but bank account or Revolving Fund pending',
        likelyCause: 'SHG bank grading or KYC for group signatories incomplete.',
        nextStep: 'Ask your Block Mission Manager (BMMU) to assist with bank linkage and LokOS entry.',
      },
      {
        statusType: 'rejected',
        symptom: 'Bank delayed or refused SHG loan',
        likelyCause: 'Previous group NPA or missing SHG resolution.',
        nextStep: 'Ensure clean group ledger and take the recommendation letter from the Block SRLM office to the bank.',
      },
      {
        statusType: 'stuck',
        symptom: 'Training or enterprise support not started',
        likelyCause: 'Batch schedule awaited at RSETI (Rural Self Employment Training Institute).',
        nextStep: 'Visit your district RSETI or BMMU office to enroll in the next free training batch.',
      },
    ],
  },
  {
    id: 'pm-mudra',
    name: 'Pradhan Mantri Mudra Yojana (PMMY)',
    shortName: 'PM Mudra Loan',
    department: 'Ministry of Finance (PMMY / MUDRA)',
    category: 'employment',
    targetGroups: ['youth', 'women', 'family'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (mudra.org.in / jansamarth.in). Loan sanction is subject to bank viability assessment.',
    purpose:
      'Collateral-free business loans for small shops, tailoring, repair work, food stalls, dairy, or self-employment.',
    simpleEligibility: [
      'Any Indian citizen (18+ years) with a non-farm small business plan (shop, service, manufacturing, trading)',
      'No past loan default with any bank/NBFC',
    ],
    eligibilityRules: {
      minAge: 18,
      maxAge: 65,
      gender: 'any',
    },
    benefits:
      'Collateral-free loans in categories: Shishu (up to ₹50,000), Kishore (₹50,001 to ₹5 lakh), Tarun (₹5 lakh to ₹10 lakh; Tarun Plus up to ₹20 lakh for repeat borrowers).',
    requiredDocuments: [
      'Aadhaar Card & PAN Card',
      'Address proof & passport-size photos',
      'Simple 1-page business plan / quotation for machinery or stock',
      'Bank statement (last 6 months, if existing account)',
    ],
    deadlineInfo: 'Open year-round online via JanSamarth or at any bank branch.',
    officialUrl: 'https://www.jansamarth.in/',
    portalName: 'JanSamarth Portal / Bank Branches',
    helpline: '1800-180-1111 / 1800-11-0001',
    applySteps: [
      {
        title: 'Prepare a simple cost estimate for your work',
        where: 'At home or with a local CSC / District Industries Centre',
        detail:
          'Write down what you want to buy (e.g., sewing machine, kirana stock, welding tools), total cost, and expected monthly income.',
      },
      {
        title: 'Apply online on JanSamarth or visit your bank',
        where: 'jansamarth.in -> Business Activity Loan -> PMMY, or nearest bank',
        detail: 'Choose Shishu (up to ₹50,000) if starting fresh — banks process Shishu loans with minimal paperwork.',
      },
      {
        title: 'Submit documents at selected bank branch',
        where: 'Selected bank branch',
        detail: 'Take the online application printout + KYC + quotation to the branch manager and take a receipt.',
      },
    ],
    trackingSteps: [
      'Log in on jansamarth.in with your mobile number to view your application stage.',
      'Follow up with the chosen bank branch using your JanSamarth Reference ID.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Online JanSamarth application approved in-principle, bank not calling',
        likelyCause: 'Branch has not verified physical business place or documents yet.',
        nextStep: 'Visit the chosen bank branch personally with your printed JanSamarth form and KYC documents.',
      },
      {
        statusType: 'rejected',
        symptom: 'Loan rejected without clear explanation',
        likelyCause: 'Low CIBIL score, existing overdue loan, or unclear business viability.',
        nextStep: 'Ask the bank for the rejection reason in writing. You can lodge a complaint on the PMMY / RBI CMS portal or contact the Lead District Manager (LDM).',
      },
      {
        statusType: 'stuck',
        symptom: 'Bank asking for guarantor/collateral for Shishu loan',
        likelyCause: 'Miscommunication at branch level (Mudra loans up to ₹10 lakh do not require third-party collateral under CGFMU).',
        nextStep: 'Politely show the PMMY guideline or escalate to the bank’s Regional Office / Mudra Nodal Officer.',
      },
    ],
  },
  {
    id: 'pmkvy',
    name: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY 4.0)',
    shortName: 'PMKVY Skill Training',
    department: 'Ministry of Skill Development & Entrepreneurship',
    category: 'employment',
    targetGroups: ['youth', 'women', 'student'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (skillindiadigital.gov.in). Training & certification are free for eligible youth.',
    purpose:
      'Free job-ready skill training (electrician, nursing assistant, computer/IT, tailoring, solar technician, etc.) with government certificate and placement help.',
    simpleEligibility: [
      'Unemployed youth or school/college dropouts aged 15–45 years',
      'Indian citizen with Aadhaar and bank account',
    ],
    eligibilityRules: {
      minAge: 15,
      maxAge: 45,
      gender: 'any',
    },
    benefits:
      '100% free skill course, assessment, official Skill India certificate, and job fair / placement assistance (select courses also provide travel/boarding support).',
    requiredDocuments: [
      'Aadhaar Card',
      'Bank passbook (for any DBT stipend/conveyance)',
      'Highest school/education marksheet',
      'Passport-size photo',
    ],
    deadlineInfo: 'Open year-round — new batches start regularly at local Skill India Centres.',
    officialUrl: 'https://www.skillindiadigital.gov.in/',
    portalName: 'Skill India Digital Hub',
    helpline: '88000-55555 (Skill India Helpline)',
    applySteps: [
      {
        title: 'Register on Skill India Digital',
        where: 'skillindiadigital.gov.in or Skill India Digital App',
        detail: 'Sign up using your mobile number and complete quick Aadhaar e-KYC.',
      },
      {
        title: 'Find a nearby PMKVY Centre and course',
        where: 'Skill Centres tab on Skill India Digital',
        detail: 'Filter by your district and pick a course with strong local job demand.',
      },
      {
        title: 'Enroll & attend classes for certificate',
        where: 'Selected Training Centre',
        detail: 'Attend biometric-marked classes, pass the practical test, and attend Rozgar Mela placement drives.',
      },
    ],
    trackingSteps: [
      'Log in on skillindiadigital.gov.in -> Dashboard to check enrollment, batch start date, and digital certificate.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Registered online, no call from training centre',
        likelyCause: 'Selected centre batch is full or waiting for minimum batch size.',
        nextStep: 'Call the centre number shown on Skill India Digital or call 88000-55555 to check nearby active batches.',
      },
      {
        statusType: 'rejected',
        symptom: 'e-KYC failing during registration',
        likelyCause: 'Mobile number not linked to Aadhaar.',
        nextStep: 'Visit an Aadhaar Seva Kendra to link your mobile number or ask your nearest Skill Centre for assisted registration.',
      },
      {
        statusType: 'stuck',
        symptom: 'Completed training, certificate not issued',
        likelyCause: 'Assessment marks pending upload from Sector Skill Council.',
        nextStep: 'Ask your Training Centre coordinator for your Assessment Batch ID and raise a ticket on skillindiadigital.gov.in.',
      },
    ],
  },
  {
    id: 'naps-apprenticeship',
    name: 'National Apprenticeship Promotion Scheme (NAPS-2)',
    shortName: 'Paid Apprenticeship (NAPS)',
    department: 'Ministry of Skill Development & Entrepreneurship',
    category: 'employment',
    targetGroups: ['youth', 'student', 'women'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (apprenticeshipindia.gov.in). Stipend depends on qualification & company sector.',
    purpose:
      'Helps unemployed youth (Class 5–12, ITI, Diploma, Graduates) get paid on-the-job factory/office training with monthly stipend.',
    simpleEligibility: [
      'Age 14–35 years (18+ for most industrial establishments)',
      'Minimum Class 5 pass up to ITI, Diploma, or Degree holders',
      'Not currently employed in a permanent full-time job',
    ],
    eligibilityRules: {
      minAge: 16,
      maxAge: 35,
      gender: 'any',
    },
    benefits:
      'Monthly stipend (often ₹5,000–₹9,000+ depending on qualification, with ₹1,500/month government DBT share) plus hands-on work experience.',
    requiredDocuments: [
      'Aadhaar Card (with Aadhaar-seeded bank account)',
      'Education / ITI / Diploma marksheet',
      'Email ID & mobile number',
    ],
    deadlineInfo: 'Open year-round — companies post apprenticeship openings continuously.',
    officialUrl: 'https://www.apprenticeshipindia.gov.in/',
    portalName: 'Apprenticeship India Portal',
    helpline: '1800-123-9626 (NAPS Support)',
    applySteps: [
      {
        title: 'Create Candidate Profile & complete e-KYC',
        where: 'apprenticeshipindia.gov.in',
        detail: 'Register as a Candidate, complete Aadhaar e-KYC, and link your bank account.',
      },
      {
        title: 'Apply to nearby apprenticeship openings',
        where: 'Apprenticeship Opportunities tab',
        detail: 'Filter by your state, district, and trade/qualification, then click Apply on matching companies.',
      },
      {
        title: 'Accept contract on portal to start stipend',
        where: 'Candidate Dashboard',
        detail: 'Once a company selects you, log in and click "Accept Contract" — DBT stipend only starts after contract acceptance.',
      },
    ],
    trackingSteps: [
      'Log in on apprenticeshipindia.gov.in -> Applications & Contracts to track selection and monthly DBT stipend status.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Applied to many companies, status shows "Pending"',
        likelyCause: 'Companies shortlist only when their new batch opens.',
        nextStep: 'Keep your profile 100% complete (with e-KYC) and apply to 5–10 local establishments or attend District Apprenticeship Melas.',
      },
      {
        statusType: 'rejected',
        symptom: 'DBT stipend share rejected',
        likelyCause: 'Bank account not NPCI Aadhaar-seeded or e-KYC name mismatch.',
        nextStep: 'Enable NPCI Aadhaar mapping at your bank and verify bank details under your NAPS profile.',
      },
      {
        statusType: 'stuck',
        symptom: 'Joined company, but government ₹1,500 DBT stipend not coming',
        likelyCause: 'Employer has not uploaded monthly attendance/stipend payroll on the portal.',
        nextStep: 'Ask your HR/supervisor to submit monthly attendance on the NAPS portal before the monthly cut-off.',
      },
    ],
  },
  {
    id: 'ayushman-bharat',
    name: 'Ayushman Bharat – Pradhan Mantri Jan Arogya Yojana (PM-JAY)',
    shortName: 'Ayushman Card (PM-JAY)',
    department: 'National Health Authority (Ministry of Health & Family Welfare)',
    category: 'welfare',
    targetGroups: ['family', 'farmer', 'women', 'youth'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (beneficiary.nha.gov.in). Eligibility depends on SECC/NFSA/State ration card database or senior citizen (70+) expansion.',
    purpose:
      'Provides free hospital treatment (operations, medicines, tests) up to ₹5 lakh per family per year at listed government and private hospitals.',
    simpleEligibility: [
      'Families listed in SECC 2011 / Ration Card (Antyodaya / Priority Household in participating states) / State health schemes',
      'Senior citizens aged 70+ are also covered under Ayushman Vaya Vandana regardless of income',
    ],
    eligibilityRules: {
      maxIncome: 250000,
      gender: 'any',
    },
    benefits:
      'Cashless treatment up to ₹5,00,000 per family per year covering 1,900+ medical procedures, pre- and post-hospitalization.',
    requiredDocuments: [
      'Aadhaar Card',
      'Ration Card / Family ID (Samagra / Jan Aadhaar / Parivar Pehchan Patra)',
      'Active mobile number',
    ],
    deadlineInfo: 'Open year-round — check eligibility and download Ayushman Card anytime.',
    officialUrl: 'https://beneficiary.nha.gov.in/',
    portalName: 'NHA Beneficiary Portal / Ayushman App',
    helpline: '14555 (Toll-Free 24x7)',
    applySteps: [
      {
        title: 'Check if your family name is in the list',
        where: 'beneficiary.nha.gov.in or Ayushman App',
        detail: 'Log in with mobile OTP and search using your Ration Card / Aadhaar / State Family ID.',
      },
      {
        title: 'Complete e-KYC to generate your Ayushman Card',
        where: 'Ayushman App, CSC, or Ayushman Mitra at hospital',
        detail: 'Verify Aadhaar OTP or fingerprint/face auth for each family member to activate their card.',
      },
      {
        title: 'Download card & use at empanelled hospitals',
        where: 'Any PM-JAY listed hospital',
        detail: 'Show your Ayushman Card at the hospital’s Ayushman Mitra desk for cashless admission.',
      },
    ],
    trackingSteps: [
      'Log in on beneficiary.nha.gov.in to see card status ("Pending", "Approved", or "Download Card").',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'e-KYC done but Card Status still "Pending"',
        likelyCause: 'Name/date-of-birth mismatch between Aadhaar and Ration Card (awaiting State Health Agency approval).',
        nextStep: 'Wait 3–7 working days or call 14555; if mismatch is large, update Aadhaar or Ration Card spelling first.',
      },
      {
        statusType: 'rejected',
        symptom: 'Name not found in Ayushman Beneficiary Portal',
        likelyCause: 'Family not mapped in SECC/NFSA state database or ration card not yet linked.',
        nextStep: 'Call 14555 or visit your nearest CSC / District Ayushman Cell with your Ration Card to check state-specific health scheme mapping.',
      },
      {
        statusType: 'stuck',
        symptom: 'Hospital refusing cashless treatment despite Ayushman Card',
        likelyCause: 'Hospital desk delay or non-empanelled specialty.',
        nextStep: 'Call 14555 immediately from the hospital desk or ask for the Ayushman Mitra / District Grievance Officer.',
      },
    ],
  },
  {
    id: 'pmay-housing',
    name: 'Pradhan Mantri Awas Yojana – Gramin / Urban (PMAY)',
    shortName: 'PM Awas Yojana (PMAY)',
    department: 'Ministry of Rural Development / Ministry of Housing & Urban Affairs',
    category: 'welfare',
    targetGroups: ['family', 'women', 'farmer'],
    verificationStatus: 'verified_official',
    verificationNote:
      'Verified Official Info (pmayg.nic.in / pmaymis.gov.in). Village/city survey lists determine priority.',
    purpose:
      'Financial help for homeless families or families living in kachcha/damaged houses to build a safe pucca home with toilet and basic utilities.',
    simpleEligibility: [
      'Family should not already own a pucca house anywhere in India',
      'Low-income / EWS / LIG households (or rural houseless / 1-2 room kachcha house families in Gramin list)',
      'Preference to women ownership / joint ownership with woman head of household',
    ],
    eligibilityRules: {
      minAge: 18,
      maxIncome: 300000,
      gender: 'any',
    },
    benefits:
      'Rural (PMAY-G): ₹1,20,000 in plains (₹1,30,000 in hilly/difficult areas) + MGNREGA wage support. Urban (PMAY-U 2.0): interest subsidy or beneficiary-led construction support.',
    requiredDocuments: [
      'Aadhaar Card of all adult family members',
      'Bank account passbook (Aadhaar-linked)',
      'Job Card (for Rural PMAY-G) or Income Certificate (for Urban PMAY-U)',
      'Land/plot document (for construction on own land)',
    ],
    deadlineInfo: 'Survey & application windows open periodically per state/ULB — check Gram Panchayat or Municipal Office.',
    officialUrl: 'https://pmayg.nic.in/',
    portalName: 'PMAY-G / PMAY-U Portal',
    helpline: '1800-11-6446 (PMAY-G) / 1800-11-3377 (PMAY-U)',
    applySteps: [
      {
        title: 'Check Gram Panchayat Awaas+ list (Rural) or Municipal Office (Urban)',
        where: 'Gram Panchayat / Block Office (Rural) or ULB / pmaymis.gov.in (Urban)',
        detail: 'Rural families are added through Gram Sabha / Awaas+ surveys; urban families can apply under PMAY-U 2.0.',
      },
      {
        title: 'Submit house-site & bank KYC for geo-tagging',
        where: 'Panchayat Secretary / Urban Local Body',
        detail: 'An official visits and takes a geo-tagged photo of your existing kachcha house or empty plot.',
      },
      {
        title: 'Receive installments in construction stages',
        where: 'Direct Bank Transfer (DBT)',
        detail: 'Money is sent in 3–4 installments as foundation, lintel, and roof stages are geo-tagged.',
      },
    ],
    trackingSteps: [
      'Rural: Visit pmayg.nic.in -> Stakeholders -> IAY/PMAYG Beneficiary and enter your Registration Number.',
      'Urban: Visit pmaymis.gov.in -> Citizen Assessment -> Track Your Assessment Status.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Name in PMAY list, 1st or 2nd installment not received',
        likelyCause: 'Geo-tagged stage photo not uploaded by Gram Rozgar Sevak / engineer, or bank Aadhaar seeding inactive.',
        nextStep: 'Ask your Panchayat Secretary / Ward Engineer to upload the current stage geo-tag photo and check PFMS status.',
      },
      {
        statusType: 'rejected',
        symptom: 'Marked ineligible during verification',
        likelyCause: 'Record showed pucca house, motorized vehicle, or higher income.',
        nextStep: 'Submit a written appeal to the Block Development Officer (BDO) / Municipal Commissioner with photos and income proof.',
      },
      {
        statusType: 'stuck',
        symptom: 'Survey done long ago, no registration number generated',
        likelyCause: 'State target allocation pending for your Gram Panchayat/ward.',
        nextStep: 'Check your Awaas+ / Gram Sabha priority rank at the Block Office or call 1800-11-6446.',
      },
    ],
  },
  {
    id: 'sample-state-solar-pump',
    name: 'State Farmer Solar Pump Subsidy (Sample Prototype Scheme)',
    shortName: 'Solar Pump Subsidy (Sample)',
    department: 'State Agriculture Department (Illustrative Sample)',
    category: 'agriculture',
    targetGroups: ['farmer'],
    verificationStatus: 'sample_data',
    verificationNote:
      'Sample Prototype Data — Illustrative state-level scheme (modeled on PM-KUSUM). Actual subsidy %, HP options, and dates differ by state.',
    purpose:
      'Helps farmers install solar water pumps for irrigation at heavy subsidy so they save diesel and electricity costs.',
    simpleEligibility: [
      'Farmer owning agricultural land with an existing borewell/water source (illustrative criteria)',
      'Not already availed solar pump subsidy on the same land parcel',
    ],
    eligibilityRules: {
      minAge: 18,
      requiresLand: true,
      gender: 'any',
    },
    benefits: 'Illustrative 60%–75% combined central + state subsidy on 3 HP to 7.5 HP solar water pumps.',
    requiredDocuments: [
      'Aadhaar Card & Jan Aadhaar / Farmer ID (Sample)',
      'Land Record (Jamabandi / Khatauni)',
      'Water source declaration & bank passbook',
    ],
    deadlineInfo: 'Sample Data — No live deadline. Check your State Agriculture / Horticulture Portal (e.g., RajKisan Sathi) for active lottery/application dates.',
    officialUrl: 'https://pmkusum.mnre.gov.in/',
    portalName: 'National PM-KUSUM / State Agriculture Portal',
    helpline: 'State Agriculture Helpline (Sample)',
    applySteps: [
      {
        title: 'Check active state solar pump window',
        where: 'State Agriculture Portal or e-Mitra / CSC',
        detail: 'States open applications in district-wise targets.',
      },
      {
        title: 'Submit land & water source details',
        where: 'Online portal or CSC',
        detail: 'Upload Jamabandi and select pump HP capacity.',
      },
      {
        title: 'Deposit farmer share after sanction',
        where: 'Portal payment link',
        detail: 'Once sanctioned, deposit your remaining share so the empanelled vendor installs the pump.',
      },
    ],
    trackingSteps: [
      'Log in on your State Agriculture Portal with your application receipt number.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Application waiting in district target queue',
        likelyCause: 'Demand exceeds yearly district quota; priority list is cleared in batches.',
        nextStep: 'Check your seniority number at the District Horticulture/Agriculture Office.',
      },
      {
        statusType: 'rejected',
        symptom: 'Rejected after field inspection',
        likelyCause: 'Water source depth or land record mismatch.',
        nextStep: 'Speak with the Assistant Agriculture Officer for re-inspection.',
      },
      {
        statusType: 'stuck',
        symptom: 'Farmer share paid, installation delayed',
        likelyCause: 'Vendor dispatch backlog.',
        nextStep: 'Report the vendor delay to the District Agriculture Officer with your payment receipt.',
      },
    ],
  },
  {
    id: 'sample-state-girls-scholarship',
    name: 'State Girls Higher Education & Scooty Support (Sample Prototype Scheme)',
    shortName: 'Girls College Support (Sample)',
    department: 'State Higher Education Department (Illustrative Sample)',
    category: 'scholarship',
    targetGroups: ['student', 'women'],
    verificationStatus: 'sample_data',
    verificationNote:
      'Sample Prototype Data — Illustrative state girls-education incentive. Check your State Higher Education / Scholarship Portal for real rules.',
    purpose:
      'Encourages young women from low-income families to continue college studies by helping with travel and education expenses.',
    simpleEligibility: [
      'Girl student enrolled in regular college degree after passing Class 12 with high marks (illustrative)',
      'Family annual income under ₹2.5 lakh (illustrative)',
    ],
    eligibilityRules: {
      minAge: 17,
      maxAge: 25,
      maxIncome: 250000,
      gender: 'female',
      requiresStudent: true,
    },
    benefits: 'Illustrative annual study grant or electric/petrol scooty support for commuting to college.',
    requiredDocuments: [
      'Aadhaar Card & State Domicile Certificate',
      'Class 12 Marksheet & College Admission Receipt',
      'Family Income Certificate',
    ],
    deadlineInfo: 'Sample Data — No live deadline. Verify actual state scheme dates on your State Scholarship Portal.',
    officialUrl: 'https://scholarships.gov.in/',
    portalName: 'State Higher Education / NSP Portal',
    helpline: 'State Higher Education Helpline (Sample)',
    applySteps: [
      {
        title: 'Check state higher education scholarship portal',
        where: 'State SSO / Scholarship Portal',
        detail: 'Verify your college is registered on the state portal.',
      },
      {
        title: 'Upload marksheet, admission slip, and income proof',
        where: 'Online portal or e-Mitra / CSC',
        detail: 'Submit before the state college verification cut-off.',
      },
    ],
    trackingSteps: [
      'Check status on your State Scholarship Portal using your application ID.',
    ],
    commonIssues: [
      {
        statusType: 'pending',
        symptom: 'Pending at College Principal verification',
        likelyCause: 'College has not forwarded merit batch.',
        nextStep: 'Submit a printed copy of your form at your college scholarship desk.',
      },
      {
        statusType: 'rejected',
        symptom: 'Income or domicile proof flagged',
        likelyCause: 'Old certificate (>6 months) or unclear scan.',
        nextStep: 'Upload a fresh digitally signed certificate if re-open window is active.',
      },
      {
        statusType: 'stuck',
        symptom: 'Merit list published, disbursement awaited',
        likelyCause: 'State budget release in phases.',
        nextStep: 'Check district nodal office notices for distribution schedule.',
      },
    ],
  },
];
