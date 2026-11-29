# JanSahayak

**JanSahayak** is a multilingual, client-side AI citizen assistant for discovering Indian government welfare schemes, evaluating eligibility conservatively, preparing required documents, and troubleshooting application issues.

The application runs **100% locally in the browser** with no backend server, no `.env` file, and no external API keys required.

---

## Architecture Overview

JanSahayak separates **UI presentation**, **multilingual NLU**, **input validation**, **deterministic eligibility evaluation**, **relevance ranking**, and **dialogue management** into modular TypeScript layers:

```text
User Input (Text / Quick Replies / Category Cards)
       │
       ▼
src/App.tsx (React 19 UI + localStorage persistence)
       │
       ▼
src/engine/dialogue.ts (7-Step Guided State Machine)
       ├──► src/engine/nlu.ts (Unicode-aware Multilingual NLU + Negation + Uncertainty)
       ├──► src/engine/validation.ts (Profile & Scheme Catalog Validation)
       └──► src/engine/matcher.ts (Orchestrates Matching & Issue Resolution)
                ├──► src/engine/eligibility.ts (Strict 4-Status Eligibility Evaluator)
                ├──► src/engine/ranking.ts (Pure Relevance Scoring)
                └──► src/engine/explanations.ts (Transparent Citizen Explanations)
```

---

## Detailed Working

### 1. Multilingual Natural Language Understanding (`src/engine/nlu.ts`)
- **Unicode & Indic Script Support**: Uses Unicode property escapes (`/[\p{L}\p{N}]/gu`) for noise detection and Unicode-safe word boundaries so Indic combining marks/matras (`\p{M}`) in **Hindi (`hi-IN`)**, **Rajasthani (`raj-IN`)**, **Punjabi (`pa-IN`)**, **Bengali (`bn-IN`)**, and **Tamil (`ta-IN`)** are preserved intact alongside **English (`en-IN`)** and **Hinglish (`hinglish`)**.
- **Negation Awareness**: `hasNegationNear` checks nearby negation tokens (`not`, `nahi`, `नहीं`, `ਨਹੀਂ`, `না`, `இல்லை`) so phrases like *"My application is not rejected"* or *"I am not a farmer"* are not misclassified.
- **Entity & Intent Extraction**:
  - Extracts `state` (with contextual guards for 2-letter codes like `up`, `ap`, `mp`), `userGroup`, `occupation`, `gender`, `educationLevel`, `landOwner`, `isRural`, `age`, `annualIncome` (supporting `1.5 lakh`, `80 hazar`, and filtering out calendar years like `2024`), `mentionedScheme`, `issueStatusType`, and `issueCategory`.
  - Classifies intents (`discover_schemes`, `check_eligibility`, `explain_steps`, `issue_help`, `affirmative`, `negative`, `repeat_or_reexplain`, `start_over`, `provide_info`, `unclear`).
  - Flags invalid numbers (e.g., negative age or income) in `invalidEntities` and surfaces `uncertainty` metadata.

### 2. Data & Input Validation (`src/engine/validation.ts`)
- **`validateUserProfile`**: Rejects negative or out-of-range ages (`0–120`), negative/unrealistic incomes, and unrecognized Indian states/UTs before they enter the profile.
- **`validateSchemeRecord` / `validateSchemesCatalog`**: Verifies mandatory scheme fields, valid `http`/`https` `officialUrl`s, and consistent `eligibilityRules` (`minAge <= maxAge`, non-negative bounds).

### 3. Deterministic Eligibility Engine (`src/engine/eligibility.ts`)
- Evaluates every scheme strictly against `scheme.eligibilityRules` (age, gender, annual income, state/geography, land ownership, student status, occupation, rural residence) with **zero arbitrary tolerances**.
- Returns an `EligibilityEvaluation` with one of four statuses:
  1. `eligible` — All available mandatory criteria are satisfied.
  2. `potentially_eligible` — Known profile rules pass, but unverified portal/document criteria remain.
  3. `ineligible` — At least one confirmed mandatory requirement fails.
  4. `insufficient_information` — Required profile fields or scheme rules are missing (missing data is never treated as a failure).

### 4. Separated Relevance Ranking & Explanations (`src/engine/ranking.ts`, `src/engine/explanations.ts`, `src/engine/matcher.ts`)
- **Ranking (`rankSchemes`)**: Scores schemes purely on relevance (user group, occupation, gender, state, land/education/rural alignment, and `verified_official` priority) without making eligibility decisions.
- **Matching (`matchSchemes`)**: Combines `rankSchemes` and `evaluateEligibility`, never excluding relevant schemes simply because user details are incomplete, and returns the top **3** `SchemeMatch` cards.
- **Explanations (`explanations.ts`)**: Generates citizen-friendly reasons grounded strictly in `EligibilityEvaluation` and ranking signals in English, Hindi, and Hinglish.
- **Issue Troubleshooting (`buildIssueResolutionPlan`)**: Provides scheme-specific tracking steps and cautious, symptom-scoped troubleshooting (`payment_dbt`, `aadhaar_ekyc`, `document_verification`, `portal_error`, `general`) with CPGRAMS (`pgportal.gov.in`) escalation links—without assuming Aadhaar/NPCI/DBT causes unless indicated.

### 5. 7-Step Dialogue State Machine (`src/engine/dialogue.ts`)
- Guides users through `welcome` → `understand_need` → `consent` → `collect_details` → `confirm_details` → `recommend_schemes` → `application_steps` / `issue_resolution` → `summary`.
- Enforces on-device privacy consent before collecting personal details, asks one missing question at a time, supports multi-entity messages and corrections, validates inputs, and localizes dynamic responses.

### 6. UI, Persistence & Prototype Controls
- **Components (`src/components/`)**:
  - `HeaderBar.tsx`: Compact header with `src/images/logo.svg`, language selector, `Login / Sign Up` button, settings trigger, reset button, and subtle progress bar.
  - `WelcomeView.tsx`: Namaste greeting, 4 category cards, suggested questions, and prominent microphone CTA.
  - `SchemeCard.tsx` & `ApplicationGuideCard.tsx`: Displays `Verified Official Info` vs. `Sample Prototype Data` badges, eligibility status, department, benefits, interactive document checklist, and `IssueResolutionCard`.
  - `AuthModal.tsx`: Local browser-only Email/Phone + Password registration and login (`localStorage`) plus a UI-only Google Sign-In preview (no live OAuth API).
  - `VoiceUnavailableModal.tsx`: Displays an intentional prototype notice when clicking the microphone button without activating device audio or running STT/TTS.
  - `SettingsDrawer.tsx`: Offline and unclear-input simulation toggles plus data transparency notes.
- **Persistence (`src/services/storageService.ts`)**: Saves conversation state (`jan-sahayak-session-v1`) and local prototype auth (`jan-sahayak-auth-user-v1`, `jan-sahayak-auth-accounts-v1`) in `localStorage`.

---

## Project Structure

```text
jan-sahayak/
├── index.html                        # App shell, logo.svg favicon, Inter & Noto Sans Devanagari fonts
├── package.json                      # Scripts (dev, build, preview, test) and dependencies
├── tsconfig.json                     # Strict TypeScript configuration
├── vite.config.ts                    # Vite dev server (5173) and Vitest configuration
├── dockerfile / docker-compose.yml   # Containerized dev server mapped to port 3000
└── src/
    ├── main.tsx                      # React root entry point
    ├── App.tsx                       # Root shell, state orchestration, chat stream & composer
    ├── images/logo.svg               # Brand logo and favicon
    ├── components/                   # HeaderBar, WelcomeView, SchemeCard, ApplicationGuideCard, AuthModal, VoiceUnavailableModal, SettingsDrawer
    ├── data/                         # languages.ts (7 locales), schemes.ts (14 schemes: 12 verified + 2 sample)
    ├── engine/                       # nlu.ts, validation.ts, eligibility.ts, ranking.ts, explanations.ts, matcher.ts, dialogue.ts, assistant.test.ts
    ├── services/storageService.ts    # Browser localStorage persistence
    ├── styles/index.css              # Design tokens (#174C3C, #E88B24, #F8F8F5) & responsive 900px layout
    └── types/assistant.ts            # Shared TypeScript interfaces
```

---

## Setup & Scripts

```bash
npm install
npm run dev      # Start dev server at http://localhost:5173
npm test         # Run Vitest suite (19 tests in src/engine/assistant.test.ts)
npm run build    # Type-check (tsc -b) and build production bundle into dist/
npm run preview  # Preview production build
```

Docker:
```bash
docker compose up --build   # Serves at http://localhost:3000
```
