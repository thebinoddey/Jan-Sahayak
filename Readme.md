# JanSahayak

**JanSahayak** is a multilingual, client-side AI citizen assistant designed to help Indian citizens discover relevant government welfare schemes, understand step-by-step application procedures, prepare required documents, and troubleshoot pending, rejected, or stuck applications.

The application runs **100% locally in the browser** with no backend server, no `.env` file, and no external API keys required.

---

## Key Features

- **Conversational Welcome & Guided Discovery**: Welcoming Namaste greeting, four quick-start category cards (*Student Scholarships*, *Farmer Support*, *Women & Family Benefits*, *Jobs & Employment*), localized sample prompts, and a fixed bottom composer.
- **7-Stage Dialogue State Machine**: Walks users step-by-step from understanding their need and requesting on-device consent to collecting profile details one question at a time, confirming heard details, recommending up to 3 schemes, and explaining application or issue-resolution steps.
- **Multilingual & Dialect NLU**: Supports **English (`en-IN`)**, **Hindi (`hi-IN`)**, **Hinglish (`hinglish`)**, **Rajasthani (`raj-IN`)**, **Punjabi (`pa-IN`)**, **Bengali (`bn-IN`)**, and **Tamil (`ta-IN`)**, including automatic script detection and Indian currency/unit parsing (e.g., `1.5 lakh`, `80 hazar`).
- **Transparent Scheme Cards**: Separates **Verified Official Info** from **Sample Prototype Data** with issuing department metadata, financial assistance details, potential eligibility, required documents, deadlines, official portal links, and helplines.
- **Interactive Checklists & Issue Guidance**: Includes a document-readiness checklist on application guides and actionable troubleshooting (`pending`, `rejected`, `stuck`) with CPGRAMS and portal links.
- **Offline Resilience & Privacy**: Persists session progress in `localStorage` (`jan-sahayak-session-v1`), detects browser `online`/`offline` status, never asks for Aadhaar or bank account numbers, and includes prototype toggles for simulating offline mode and unclear-input handling.
- **Intentional Voice Prototype State**: Retains a voice-first microphone button that opens `VoiceUnavailableModal` instead of activating the device microphone, recording audio, or running speech recognition/synthesis.

---

## Tech Stack

- **UI Framework**: React `19.0.0` + React DOM `19.0.0`
- **Language**: TypeScript `5.7.3` (`strict: true`)
- **Build Tool**: Vite `6.1.0` (`@vitejs/plugin-react`)
- **Icons**: `lucide-react` `^0.475.0`
- **Testing**: Vitest `3.0.7` (`node` environment)
- **Styling**: Custom CSS (`src/styles/index.css`) with CSS custom properties (no external CSS framework)

---

## Project Structure

```text
jan-sahayak/
├── index.html                        # App shell, viewport meta, Inter & Noto Sans Devanagari fonts
├── package.json                      # Scripts (dev, build, preview, test) and dependencies
├── tsconfig.json                     # Strict TypeScript compiler configuration
├── vite.config.ts                    # Vite dev server (port 5173) and Vitest configuration
├── dockerfile                        # Node 22 Alpine container running Vite dev server on 5173
├── docker-compose.yml                # Compose service mapping host port 3000 -> container 5173
├── .dockerignore                     # Excludes node_modules, .git, .env, dist, build
└── src/
    ├── main.tsx                      # React root entry point importing src/styles/index.css
    ├── App.tsx                       # Root application shell, state orchestration, chat stream & composer
    ├── components/
    │   ├── HeaderBar.tsx             # Compact header, language selector, settings/reset & progress bar
    │   ├── WelcomeView.tsx           # Initial Namaste hero, 4 category cards, suggested questions & mic CTA
    │   ├── SchemeCard.tsx            # Scheme recommendation card (department, eligibility, docs, trust badge)
    │   ├── ApplicationGuideCard.tsx  # Exports ApplicationGuideCard (steps + checklist) & IssueResolutionCard
    │   ├── VoiceUnavailableModal.tsx # Prototype notice dialog shown when clicking the microphone button
    │   └── SettingsDrawer.tsx        # Offline/unclear-input simulation toggles & privacy disclosures
    ├── data/
    │   ├── languages.ts              # Localization copy & sample phrases for 7 languages/dialects
    │   └── schemes.ts                # Catalog of 14 schemes (12 verified official + 2 sample prototype)
    ├── engine/
    │   ├── dialogue.ts               # 7-step conversation state machine (createInitialSession, processUserTurn)
    │   ├── nlu.ts                    # Rule-based multilingual NLU (intent, script, profile & scheme parser)
    │   ├── matcher.ts                # Scheme scoring/filtering (matchSchemes) & buildIssueResolutionPlan
    │   └── assistant.test.ts         # Vitest unit/integration tests for NLU, matcher, and dialogue flow
    ├── services/
    │   └── storageService.ts         # Browser localStorage persistence (save/load/clearSessionState)
    ├── styles/
    │   └── index.css                 # Design tokens, responsive 900px layout, welcome, chat, cards & modals
    └── types/
        └── assistant.ts              # Shared TypeScript interfaces (Scheme, UserProfile, ChatMessage, etc.)
```

---

## Architecture & Core Flows

### 1. Conversation & NLU Engine (`src/engine/`)
- **`nlu.ts` (`parseUtterance`)**: Normalizes user input, detects regional scripts (`detectScriptLanguage`), extracts entities (`state`, `userGroup`, `gender`, `educationLevel`, `landOwner`, `age`, `annualIncome`, `mentionedScheme`, `mentionedSchemeIndex`, `issueStatusType`), and classifies intent (`issue_help`, `explain_steps`, `discover_schemes`, `affirmative`, `negative`, `repeat_or_reexplain`, `start_over`, `provide_info`, `unclear`).
- **`dialogue.ts` (`processUserTurn`)**: Drives the `FlowStep` progression (`welcome` → `understand_need` → `consent` → `collect_details` → `confirm_details` → `recommend_schemes` → `application_steps` / `issue_resolution` → `summary`). Enforces consent before collecting personal details, asks one missing detail at a time, confirms extracted details before matching, and handles declined consent by falling back to general schemes.
- **`matcher.ts`**:
  - `matchSchemes(profile)`: Applies hard eligibility exclusions (gender, age bounds, income cap) and scores schemes on group affinity, gender, income, land ownership, education level, and verification status, returning at most **3** `SchemeMatch` results.
  - `buildIssueResolutionPlan(ctx)`: Builds likely causes, tracking steps, official portal links, helpline details, and CPGRAMS (`pgportal.gov.in`) escalation paths for `pending`, `rejected`, or `stuck` applications.

### 2. Data Layer (`src/data/` & `src/types/assistant.ts`)
- **`schemes.ts`**: Contains **14** structured `Scheme` entries across 5 categories (`agriculture`, `scholarship`, `women`, `employment`, `welfare`):
  - **12 `verified_official` schemes**: PM-KISAN, PMFBY, Kisan Credit Card (KCC), NSP Post Matric Scholarship, PM-USP College Scholarship, PMMVY, DAY-NRLM / Lakhpati Didi, PM Mudra Yojana, PMKVY 4.0, NAPS-2 Apprenticeship, Ayushman Bharat (PM-JAY), and PMAY.
  - **2 `sample_data` entries**: Illustrative state-level schemes (Solar Pump Subsidy and Girls Higher Education Support) clearly badged and annotated as prototype sample data.
- **`languages.ts`**: Defines `LANGUAGES` and `LANGUAGE_LIST` for all 7 supported languages/dialects, including localized welcome messages, consent prompts, unclear/noise fallback prompts, and clickable sample phrases.

### 3. UI & Design System (`src/App.tsx`, `src/components/`, `src/styles/index.css`)
- **Palette**: Primary green `#174C3C`, accent orange `#E88B24`, page background `#F8F8F5`, white cards `#FFFFFF`, primary text `#202923`, secondary text `#737B75`, and hairline borders `#E9E7E0`.
- **Typography**: `Inter` for English and `Noto Sans Devanagari` for Hindi/Rajasthani, with `Noto Sans Gurmukhi`, `Noto Sans Bengali`, `Noto Sans Tamil`, and system fallbacks.
- **Responsive Layout**: Centered `900px` max-width conversation area on desktop; compact header, scrollable chat stream, fixed bottom composer, `>= 44px` touch targets, and zero horizontal overflow on mobile (`100dvh`).

---

## Getting Started

### Prerequisites
- Node.js `18+` (Docker image uses `node:22-alpine`) and `npm`

### Local Development
```bash
npm install
npm run dev
```
Vite serves the app at `http://localhost:5173/` by default. No `.env` file or API keys are needed.

### Available Scripts
| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm test` | Run the Vitest suite (`src/engine/assistant.test.ts`) |
| `npm run build` | Type-check with `tsc -b` and build production assets into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |

### Docker
The repository includes `dockerfile` and `docker-compose.yml` (mapping host port `3000` to container port `5173`):
```bash
docker compose up --build
```
Once running, open `http://localhost:3000/`.
