# JanSahayak

A client-side, multilingual AI citizen assistant for discovering Indian government schemes, checking eligibility and documents, and troubleshooting application issues. Runs completely in the browser with no backend, `.env`, or API keys required.

## Overview

- **Guided Scheme Discovery**: 7-step dialogue engine (`src/engine/`) with multilingual NLU (`en-IN`, `hi-IN`, `hinglish`, `raj-IN`, `pa-IN`, `bn-IN`, `ta-IN`) and 14 cataloged schemes (12 verified official, 2 clearly labeled sample prototype schemes).
- **UI & Prototype Controls**: Welcome screen with category cards, structured scheme/guide/issue cards, offline & unclear-input simulation, and `localStorage` session persistence.
- **Auth & Voice Prototype States**:
  - **Login / Sign Up (`AuthModal.tsx`)**: Local browser-only email/phone + password registration and login, plus a UI-only Google Sign-In button (no live OAuth API).
  - **Microphone (`VoiceUnavailableModal.tsx`)**: Displays an intentional prototype notice without accessing device audio or running STT/TTS.


## Setup & Scripts

```bash
npm install
npm run dev      # Start dev server at http://localhost:5173
npm test         # Run Vitest unit/dialogue tests
npm run build    # Type-check and build production bundle
```

Docker:
```bash
docker compose up --build   # Serves at http://localhost:3000
```
