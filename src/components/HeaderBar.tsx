import {
  Globe,
  RotateCcw,
  SlidersHorizontal,
  User,
  UserCheck,
} from 'lucide-react';
import { LANGUAGE_LIST } from '../data/languages';
import logoUrl from '../images/logo.svg';
import type {
  FlowStep,
  LanguageCode,
  PrototypeAuthUser,
} from '../types/assistant';

const STAGE_META: { label: string; steps: FlowStep[] }[] = [
  { label: 'Welcome', steps: ['welcome'] },
  { label: 'Understand Need', steps: ['understand_need', 'consent'] },
  { label: 'Confirm Details', steps: ['collect_details', 'confirm_details'] },
  { label: 'Matched Schemes', steps: ['recommend_schemes'] },
  { label: 'Apply Guide', steps: ['application_steps'] },
  { label: 'Issue Help', steps: ['issue_resolution'] },
  { label: 'Next Steps', steps: ['summary'] },
];

interface HeaderBarProps {
  language: LanguageCode;
  currentStep: FlowStep;
  hasConversationStarted: boolean;
  settingsOpen: boolean;
  authUser: PrototypeAuthUser | null;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenSettings: () => void;
  onOpenAuth: () => void;
  onStartFresh: () => void;
}

export function HeaderBar({
  language,
  currentStep,
  hasConversationStarted,
  settingsOpen,
  authUser,
  onLanguageChange,
  onOpenSettings,
  onOpenAuth,
  onStartFresh,
}: HeaderBarProps) {
  const stageIdx = Math.max(
    0,
    STAGE_META.findIndex((item) => item.steps.includes(currentStep))
  );
  const progressPct = Math.round(((stageIdx + 1) / STAGE_META.length) * 100);
  const currentStageLabel = STAGE_META[stageIdx]?.label ?? 'Assistant';

  const accountLabel = authUser
    ? authUser.fullName?.split(' ')[0] ||
      (authUser.identifierType === 'email'
        ? authUser.identifier.split('@')[0]
        : authUser.identifier)
    : null;

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand-wrap">
          <div className="brand-badge" aria-hidden="true">
            <img src={logoUrl} alt="" className="brand-logo-img" />
          </div>
          <div className="brand-text">
            <div className="brand-title-row">
              <h1 className="brand-title">JanSahayak</h1>
              {hasConversationStarted && (
                <span
                  className="stage-indicator"
                  aria-label={`Step ${stageIdx + 1} of ${STAGE_META.length}: ${currentStageLabel}`}
                >
                  {stageIdx + 1}/{STAGE_META.length} · {currentStageLabel}
                </span>
              )}
            </div>
            <p className="brand-subtitle">Citizen Scheme AI Assistant</p>
          </div>
        </div>

        <div className="header-controls">
          <label className="lang-select-wrap" aria-label="Select language">
            <Globe size={14} className="lang-globe-icon" aria-hidden="true" />
            <select
              className="lang-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              aria-label="Language and dialect"
            >
              {LANGUAGE_LIST.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className={`auth-header-btn ${authUser ? 'signed-in' : ''}`}
            onClick={onOpenAuth}
            aria-label={authUser ? 'Manage account' : 'Login or sign up'}
          >
            {authUser ? (
              <>
                <UserCheck size={14} aria-hidden="true" />
                <span className="auth-btn-user">{accountLabel}</span>
              </>
            ) : (
              <>
                <User size={14} aria-hidden="true" />
                <span className="auth-label-full">Login / Sign Up</span>
                <span className="auth-label-short">Login</span>
              </>
            )}
          </button>

          <button
            type="button"
            className={`icon-btn ${settingsOpen ? 'active' : ''}`}
            onClick={onOpenSettings}
            aria-label="Settings and privacy controls"
            title="Settings & Privacy"
          >
            <SlidersHorizontal size={17} />
          </button>

          {hasConversationStarted && (
            <button
              type="button"
              className="icon-btn"
              onClick={onStartFresh}
              aria-label="Start new conversation"
              title="New conversation"
            >
              <RotateCcw size={16} />
            </button>
          )}
        </div>
      </div>

      {hasConversationStarted && (
        <div className="header-progress-track" aria-hidden="true">
          <div
            className="header-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </header>
  );
}
