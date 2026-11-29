import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  Send,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import {
  ApplicationGuideCard,
  IssueResolutionCard,
} from './components/ApplicationGuideCard';
import { AuthModal } from './components/AuthModal';
import { HeaderBar } from './components/HeaderBar';
import { SchemeCard } from './components/SchemeCard';
import { SettingsDrawer } from './components/SettingsDrawer';
import { VoiceUnavailableModal } from './components/VoiceUnavailableModal';
import { WelcomeView } from './components/WelcomeView';
import { LANGUAGES } from './data/languages';
import { createInitialSession, processUserTurn } from './engine/dialogue';
import {
  clearSessionState,
  loadAuthUser,
  loadSessionState,
  saveSessionState,
} from './services/storageService';
import type {
  AssistantSessionState,
  LanguageCode,
  PrototypeAuthUser,
  Scheme,
} from './types/assistant';

export default function App() {
  const savedOnBoot = useMemo(() => loadSessionState(), []);
  const [session, setSession] = useState<AssistantSessionState>(
    () => savedOnBoot ?? createInitialSession('en-IN')
  );
  const [restoredBanner, setRestoredBanner] = useState<boolean>(Boolean(savedOnBoot));

  const [textInput, setTextInput] = useState('');
  const [pendingUserText, setPendingUserText] = useState<string | null>(null);
  const [isResponding, setIsResponding] = useState(false);

  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authUser, setAuthUser] = useState<PrototypeAuthUser | null>(() =>
    loadAuthUser()
  );

  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [simulateNoise, setSimulateNoise] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const textInputRef = useRef<HTMLInputElement | null>(null);
  const responseTimerRef = useRef<number | null>(null);

  const isOffline = !browserOnline || simulateOffline;
  const activeLangCfg = LANGUAGES[session.language];
  const hasConversationStarted =
    session.messages.length > 1 ||
    session.step !== 'welcome' ||
    pendingUserText !== null;

  // Persist every progress change locally for offline/connectivity resilience
  useEffect(() => {
    saveSessionState(session);
  }, [session]);

  // Listen to real online/offline browser events
  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Cleanup pending response transition timer on unmount
  useEffect(() => {
    return () => {
      if (responseTimerRef.current !== null) {
        window.clearTimeout(responseTimerRef.current);
      }
    };
  }, []);

  // Scroll smoothly to latest message or loading indicator
  useEffect(() => {
    if (!hasConversationStarted) return;
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [session.messages.length, isResponding, pendingUserText, hasConversationStarted]);

  const submitUserMessage = (
    rawText: string,
    turnOpts?: { backgroundNoiseHigh?: boolean }
  ) => {
    const clean = rawText.trim();
    if (!clean || isResponding) return;

    const { nextState } = processUserTurn(session, clean, {
      backgroundNoiseHigh: turnOpts?.backgroundNoiseHigh || simulateNoise,
    });

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setSession(nextState);
      return;
    }

    if (responseTimerRef.current !== null) {
      window.clearTimeout(responseTimerRef.current);
    }
    setPendingUserText(clean);
    setIsResponding(true);

    responseTimerRef.current = window.setTimeout(() => {
      responseTimerRef.current = null;
      setSession(nextState);
      setPendingUserText(null);
      setIsResponding(false);
    }, 180);
  };

  const handleLanguageChange = (newLang: LanguageCode) => {
    if (session.messages.length <= 1 && session.step === 'welcome') {
      setSession(createInitialSession(newLang));
      return;
    }

    setSession((prev) => ({
      ...prev,
      language: newLang,
      lastUpdated: Date.now(),
    }));
  };

  const handleStartFresh = () => {
    if (responseTimerRef.current !== null) {
      window.clearTimeout(responseTimerRef.current);
      responseTimerRef.current = null;
    }
    setPendingUserText(null);
    setIsResponding(false);
    clearSessionState();
    setRestoredBanner(false);
    setSession(createInitialSession(session.language));
  };

  const handleSelectSchemeSteps = (scheme: Scheme) => {
    submitUserMessage(`How to apply for ${scheme.shortName}`);
  };

  const handleFocusInput = () => {
    textInputRef.current?.focus();
  };

  const handleTypeInstead = () => {
    setVoiceModalOpen(false);
    requestAnimationFrame(() => {
      textInputRef.current?.focus();
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || isResponding) return;
    const msg = textInput;
    setTextInput('');
    submitUserMessage(msg, { backgroundNoiseHigh: simulateNoise });
  };

  return (
    <div className="app-shell">
      <HeaderBar
        language={session.language}
        currentStep={session.step}
        hasConversationStarted={hasConversationStarted}
        settingsOpen={settingsOpen}
        authUser={authUser}
        onLanguageChange={handleLanguageChange}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onStartFresh={handleStartFresh}
      />

      {isOffline && (
        <div className="status-banner offline" role="status">
          <span className="status-banner-copy">
            <WifiOff size={14} aria-hidden="true" />
            <span>
              Offline mode — progress is saved locally and scheme matching works offline.
            </span>
          </span>
          {simulateOffline && (
            <button
              type="button"
              className="banner-action-btn"
              onClick={() => setSimulateOffline(false)}
            >
              Reconnect
            </button>
          )}
        </div>
      )}

      {restoredBanner && !isOffline && (
        <div className="status-banner resumed" role="status">
          <span>Saved conversation restored on this device.</span>
          <div className="banner-actions">
            <button
              type="button"
              className="banner-action-btn"
              onClick={() => setRestoredBanner(false)}
            >
              Dismiss
            </button>
            <button
              type="button"
              className="banner-action-btn"
              onClick={handleStartFresh}
            >
              Start Fresh
            </button>
          </div>
        </div>
      )}

      <main className="main-canvas" aria-live="polite">
        <div className="canvas-container">
          {!hasConversationStarted ? (
            <WelcomeView
              langConfig={activeLangCfg}
              onSelectPrompt={(text) => submitUserMessage(text)}
              onMicClick={() => setVoiceModalOpen(true)}
              onFocusInput={handleFocusInput}
            />
          ) : (
            <div className="chat-stream">
              {session.messages.map((msg, msgIdx) => {
                const isLatestAssistant =
                  msg.role === 'assistant' &&
                  msgIdx === session.messages.length - 1 &&
                  !isResponding;

                return (
                  <div key={msg.id} className={`message-row ${msg.role}`}>
                    {msg.role === 'assistant' ? (
                      <div className="assistant-turn">
                        <div className="assistant-avatar" aria-hidden="true">
                          <Sparkles size={14} />
                        </div>
                        <div className="assistant-turn-body">
                          <div className="bubble assistant">
                            <p className="bubble-text">{msg.text}</p>

                            {msg.cardType === 'consent' && (
                              <div className="inline-trust-pill">
                                <ShieldCheck size={14} aria-hidden="true" />
                                <span>
                                  Stays on your device · No Aadhaar or bank numbers asked
                                </span>
                              </div>
                            )}

                            {msg.confirmation &&
                              msg.confirmation.fieldsToConfirm.length > 0 && (
                                <div className="confirm-summary-grid">
                                  {msg.confirmation.proposedUpdates.userGroup && (
                                    <span className="confirm-detail-chip">
                                      Category: {msg.confirmation.proposedUpdates.userGroup}
                                    </span>
                                  )}
                                  {msg.confirmation.proposedUpdates.state && (
                                    <span className="confirm-detail-chip">
                                      State: {msg.confirmation.proposedUpdates.state}
                                    </span>
                                  )}
                                  {msg.confirmation.proposedUpdates.age !== undefined && (
                                    <span className="confirm-detail-chip">
                                      Age: {msg.confirmation.proposedUpdates.age}
                                    </span>
                                  )}
                                  {msg.confirmation.proposedUpdates.landOwner !== undefined && (
                                    <span className="confirm-detail-chip">
                                      Land:{' '}
                                      {msg.confirmation.proposedUpdates.landOwner
                                        ? 'Own land'
                                        : 'Tenant / leased'}
                                    </span>
                                  )}
                                  {msg.confirmation.proposedUpdates.annualIncome !==
                                    undefined && (
                                    <span className="confirm-detail-chip">
                                      Income: ₹
                                      {msg.confirmation.proposedUpdates.annualIncome.toLocaleString(
                                        'en-IN'
                                      )}
                                      /yr
                                    </span>
                                  )}
                                </div>
                              )}

                            <div className="bubble-meta">
                              <span>{LANGUAGES[msg.language].nativeLabel}</span>
                              {msg.cardType === 'summary' && (
                                <span className="summary-tag">
                                  <CheckCircle2 size={12} aria-hidden="true" />
                                  Guidance ready
                                </span>
                              )}
                            </div>
                          </div>

                          {msg.schemes && msg.schemes.length > 0 && (
                            <div className="schemes-stack">
                              {msg.schemes.map((match, idx) => (
                                <SchemeCard
                                  key={match.scheme.id}
                                  match={match}
                                  index={idx}
                                  onSelectSteps={handleSelectSchemeSteps}
                                />
                              ))}
                            </div>
                          )}

                          {msg.selectedScheme && (
                            <ApplicationGuideCard scheme={msg.selectedScheme} />
                          )}

                          {msg.issueResolution && (
                            <IssueResolutionCard plan={msg.issueResolution} />
                          )}

                          {isLatestAssistant &&
                            msg.quickReplies &&
                            msg.quickReplies.length > 0 && (
                              <div
                                className="quick-replies"
                                role="group"
                                aria-label="Suggested replies"
                              >
                                {msg.quickReplies.map((qr) => (
                                  <button
                                    key={qr.label}
                                    type="button"
                                    className="chip"
                                    onClick={() => submitUserMessage(qr.value)}
                                  >
                                    {qr.label}
                                  </button>
                                ))}
                              </div>
                            )}
                        </div>
                      </div>
                    ) : (
                      <div className="bubble user">
                        <p className="bubble-text">{msg.text}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              {pendingUserText && (
                <div className="message-row user">
                  <div className="bubble user">
                    <p className="bubble-text">{pendingUserText}</p>
                  </div>
                </div>
              )}

              {isResponding && (
                <div className="message-row assistant" aria-label="JanSahayak is thinking">
                  <div className="assistant-turn">
                    <div className="assistant-avatar" aria-hidden="true">
                      <Sparkles size={14} />
                    </div>
                    <div className="bubble assistant typing-bubble">
                      <span className="typing-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                      <span className="typing-label">Finding relevant guidance…</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          )}
        </div>
      </main>

      <footer className="composer-dock">
        <div className="composer-inner">
          {simulateNoise && (
            <div className="noise-alert" role="status">
              <span>
                Unclear-input simulation is active — short/unclear inputs will ask for
                clarification.
              </span>
            </div>
          )}

          <div className="dock-input-row">
            <form className="text-form" onSubmit={handleFormSubmit}>
              <input
                ref={textInputRef}
                type="text"
                className="text-input"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={`Ask in ${activeLangCfg.nativeLabel} or mix Hindi/English…`}
                enterKeyHint="send"
                aria-label="Type your message"
                disabled={isResponding}
              />
              <button
                type="submit"
                className="send-btn"
                disabled={!textInput.trim() || isResponding}
                aria-label="Send message"
                title="Send message"
              >
                <Send size={16} />
              </button>
            </form>

            <button
              type="button"
              className="mic-btn"
              onClick={() => setVoiceModalOpen(true)}
              aria-label="Voice assistant (prototype notice)"
              title="Voice assistance status"
            >
              <Mic size={20} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </footer>

      <VoiceUnavailableModal
        isOpen={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        onTypeInstead={handleTypeInstead}
      />

      <SettingsDrawer
        isOpen={settingsOpen}
        simulateOffline={simulateOffline}
        simulateNoise={simulateNoise}
        onToggleOffline={() => setSimulateOffline((v) => !v)}
        onToggleNoise={() => setSimulateNoise((v) => !v)}
        onClose={() => setSettingsOpen(false)}
      />

      <AuthModal
        isOpen={authModalOpen}
        currentUser={authUser}
        onAuthSuccess={(user) => setAuthUser(user)}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
