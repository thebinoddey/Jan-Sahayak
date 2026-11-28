import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Globe,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import {
  ApplicationGuideCard,
  IssueResolutionCard,
} from './components/ApplicationGuideCard';
import { SchemeCard } from './components/SchemeCard';
import { LANGUAGE_LIST, LANGUAGES } from './data/languages';
import { createInitialSession, processUserTurn } from './engine/dialogue';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
  VoiceSessionController,
} from './services/speechService';
import {
  clearSessionState,
  loadSessionState,
  saveSessionState,
} from './services/storageService';
import type {
  AssistantSessionState,
  FlowStep,
  LanguageCode,
  Scheme,
} from './types/assistant';

const STEP_LABELS: { id: string; label: string; steps: FlowStep[] }[] = [
  { id: 'welcome', label: '1. Welcome', steps: ['welcome'] },
  { id: 'need', label: '2. Need', steps: ['understand_need', 'consent'] },
  { id: 'details', label: '3. Details & Confirm', steps: ['collect_details', 'confirm_details'] },
  { id: 'schemes', label: '4. Schemes', steps: ['recommend_schemes'] },
  { id: 'apply', label: '5. Apply Steps', steps: ['application_steps'] },
  { id: 'issue', label: '6. Issue Help', steps: ['issue_resolution'] },
  { id: 'summary', label: '7. Summary', steps: ['summary'] },
];

export default function App() {
  const savedOnBoot = useMemo(() => loadSessionState(), []);
  const [session, setSession] = useState<AssistantSessionState>(
    () => savedOnBoot ?? createInitialSession('en-IN')
  );
  const [restoredBanner, setRestoredBanner] = useState<boolean>(Boolean(savedOnBoot));

  const [textInput, setTextInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [micNoiseWarning, setMicNoiseWarning] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [simulateNoise, setSimulateNoise] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const voiceControllerRef = useRef<VoiceSessionController | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const isOffline = !browserOnline || simulateOffline;
  const activeLangCfg = LANGUAGES[session.language];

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

  // Scroll smoothly to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [session.messages.length, liveTranscript]);

  // Cleanup mic/TTS on unmount
  useEffect(() => {
    return () => {
      voiceControllerRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const speakAssistantText = (msgId: string, text: string, lang: LanguageCode) => {
    if (!isSpeechSynthesisSupported()) return;
    const ttsLocale = LANGUAGES[lang].ttsLocale;
    speakText(text, ttsLocale, {
      onStart: () => {
        setIsSpeaking(true);
        setSpeakingMsgId(msgId);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setSpeakingMsgId(null);
      },
    });
  };

  const handleToggleSpeakMsg = (msgId: string, text: string, lang: LanguageCode) => {
    if (isSpeaking && speakingMsgId === msgId) {
      stopSpeaking();
      setIsSpeaking(false);
      setSpeakingMsgId(null);
      return;
    }
    speakAssistantText(msgId, text, lang);
  };

  const submitUserMessage = (
    rawText: string,
    turnOpts?: { speechConfidence?: number; backgroundNoiseHigh?: boolean }
  ) => {
    const clean = rawText.trim();
    if (!clean) return;
    setMicError(null);
    setLiveTranscript('');

    const { nextState, assistantMessages } = processUserTurn(session, clean, {
      speechConfidence: turnOpts?.speechConfidence,
      backgroundNoiseHigh: turnOpts?.backgroundNoiseHigh || simulateNoise,
    });
    setSession(nextState);

    if (autoSpeak && assistantMessages.length > 0) {
      const lastAssistant = assistantMessages[assistantMessages.length - 1];
      speakAssistantText(lastAssistant.id, lastAssistant.text, nextState.language);
    }
  };

  const handleLanguageChange = (newLang: LanguageCode) => {
    stopSpeaking();
    setIsSpeaking(false);
    setSpeakingMsgId(null);

    if (session.messages.length <= 1 && session.step === 'welcome') {
      const fresh = createInitialSession(newLang);
      setSession(fresh);
      if (autoSpeak && fresh.messages[0]) {
        speakAssistantText(fresh.messages[0].id, fresh.messages[0].text, newLang);
      }
      return;
    }

    setSession((prev) => ({
      ...prev,
      language: newLang,
      lastUpdated: Date.now(),
    }));
  };

  const handleStartFresh = () => {
    voiceControllerRef.current?.stop();
    setIsListening(false);
    stopSpeaking();
    setIsSpeaking(false);
    setSpeakingMsgId(null);
    clearSessionState();
    setRestoredBanner(false);
    setMicError(null);
    setLiveTranscript('');

    const fresh = createInitialSession(session.language);
    setSession(fresh);
    if (autoSpeak && fresh.messages[0]) {
      speakAssistantText(fresh.messages[0].id, fresh.messages[0].text, session.language);
    }
  };

  const handleSelectSchemeSteps = (scheme: Scheme) => {
    submitUserMessage(`How to apply for ${scheme.shortName}`);
  };

  const handleMicToggle = async () => {
    if (isListening) {
      voiceControllerRef.current?.stop();
      setIsListening(false);
      setAudioLevel(0);
      return;
    }

    stopSpeaking();
    setIsSpeaking(false);
    setSpeakingMsgId(null);
    setMicError(null);
    setMicNoiseWarning(simulateNoise);
    setLiveTranscript('');

    if (isOffline) {
      setMicError(
        'Voice recognition requires internet in most browsers. You are offline right now — please type or tap a quick phrase below; your progress is saved locally.'
      );
      return;
    }

    if (!voiceControllerRef.current) {
      voiceControllerRef.current = new VoiceSessionController();
    }

    setIsListening(true);
    const started = await voiceControllerRef.current.start(
      activeLangCfg.speechLocale,
      {
        onAudioLevel: (level, highNoise) => {
          setAudioLevel(level);
          if (highNoise) setMicNoiseWarning(true);
        },
        onResult: ({ transcript, isFinal, confidence }) => {
          setLiveTranscript(transcript);
          if (isFinal) {
            setIsListening(false);
            setAudioLevel(0);
            const noisy =
              simulateNoise || Boolean(voiceControllerRef.current?.isNoiseDetected);
            submitUserMessage(transcript, {
              speechConfidence: confidence,
              backgroundNoiseHigh: noisy,
            });
          }
        },
        onError: (_code, friendlyMessage) => {
          setIsListening(false);
          setAudioLevel(0);
          setMicError(friendlyMessage);
        },
        onEnd: () => {
          setIsListening(false);
          setAudioLevel(0);
        },
      }
    );

    if (!started) {
      setIsListening(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const msg = textInput;
    setTextInput('');
    submitUserMessage(msg, { backgroundNoiseHigh: simulateNoise });
  };

  const activeStepIdx = Math.max(
    0,
    STEP_LABELS.findIndex((s) => s.steps.includes(session.step))
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-top-row">
          <div className="brand-wrap">
            <div className="brand-badge" aria-hidden="true">
              <ShieldCheck size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h1 className="brand-title">JanSahayak</h1>
              <p className="brand-subtitle">Patient Voice Guide · Govt Schemes</p>
            </div>
          </div>

          <div className="header-controls">
            <label className="lang-select-wrap" aria-label="Select language">
              <Globe size={15} color="#475569" aria-hidden="true" />
              <select
                className="lang-select"
                value={session.language}
                onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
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
              className={`icon-btn ${autoSpeak ? 'active' : ''}`}
              onClick={() => {
                if (autoSpeak) {
                  stopSpeaking();
                  setIsSpeaking(false);
                  setSpeakingMsgId(null);
                }
                setAutoSpeak((v) => !v);
              }}
              aria-label={autoSpeak ? 'Mute spoken replies' : 'Enable spoken replies'}
              title={autoSpeak ? 'Spoken AI replies: On' : 'Spoken AI replies: Off'}
            >
              {autoSpeak ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>

            <button
              type="button"
              className={`icon-btn ${settingsOpen ? 'active' : ''}`}
              onClick={() => setSettingsOpen(true)}
              aria-label="Prototype settings and privacy"
              title="Settings, Offline & Noise Simulation"
            >
              <SlidersHorizontal size={18} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={handleStartFresh}
              aria-label="Start new conversation"
              title="Start fresh"
            >
              <RotateCcw size={17} />
            </button>
          </div>
        </div>

        <nav className="step-strip" aria-label="Conversation progress">
          {STEP_LABELS.map((item, idx) => {
            const cls =
              idx === activeStepIdx
                ? 'step-pill current'
                : idx < activeStepIdx
                  ? 'step-pill completed'
                  : 'step-pill';
            return (
              <span key={item.id} className={cls}>
                {item.label}
              </span>
            );
          })}
        </nav>
      </header>

      {isOffline && (
        <div className="status-banner offline" role="status">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <WifiOff size={15} />
            Offline mode — progress is saved on your device. Local scheme guide works offline.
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
          <span>Saved progress restored on your device.</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="banner-action-btn"
              onClick={() => setRestoredBanner(false)}
            >
              Continue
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

      <main className="chat-stream" aria-live="polite">
        {session.messages.map((msg, msgIdx) => {
          const isLatestAssistant =
            msg.role === 'assistant' && msgIdx === session.messages.length - 1;
          const isThisSpeaking = isSpeaking && speakingMsgId === msg.id;

          return (
            <div key={msg.id} className={`message-row ${msg.role}`}>
              <div className={`bubble ${msg.role}`}>
                <div>{msg.text}</div>

                {msg.role === 'assistant' && (
                  <div className="bubble-meta">
                    <span>{LANGUAGES[msg.language].nativeLabel}</span>
                    <button
                      type="button"
                      className="speak-btn"
                      onClick={() =>
                        handleToggleSpeakMsg(msg.id, msg.text, msg.language)
                      }
                    >
                      {isThisSpeaking ? (
                        <>
                          <Square size={12} /> Stop Voice
                        </>
                      ) : (
                        <>
                          <Volume2 size={13} /> Listen
                        </>
                      )}
                    </button>
                  </div>
                )}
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

              {isLatestAssistant && msg.quickReplies && msg.quickReplies.length > 0 && (
                <div className="quick-replies" role="group" aria-label="Suggested replies">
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
          );
        })}
        <div ref={chatEndRef} />
      </main>

      <footer className="voice-dock">
        {(micNoiseWarning || simulateNoise) && (
          <div className="noise-alert" role="status">
            <span>
              Background noise detected — noise suppression is active. Speak close to
              your phone or type below.
            </span>
          </div>
        )}

        {micError && (
          <div className="noise-alert" role="alert">
            <span>{micError}</span>
          </div>
        )}

        {(isListening || liveTranscript) && (
          <div className="transcript-box" aria-live="polite">
            <div>
              <strong style={{ fontSize: '0.75rem', color: 'var(--accent-saffron-deep)' }}>
                {isListening ? 'Listening… ' : 'Heard: '}
              </strong>
              <span>
                {liveTranscript ||
                  `Speak in ${activeLangCfg.nativeLabel} or mix Hindi/English…`}
              </span>
            </div>
          </div>
        )}

        <div className="sample-strip" aria-label="Sample dialect voice prompts">
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', flexShrink: 0 }}>
            Try sample:
          </span>
          {activeLangCfg.samplePhrases.map((sample) => (
            <button
              key={sample.label}
              type="button"
              className="sample-pill"
              onClick={() => submitUserMessage(sample.text)}
            >
              {sample.label}
            </button>
          ))}
        </div>

        <div className="dock-input-row">
          <form className="text-form" onSubmit={handleFormSubmit}>
            <input
              type="text"
              className="text-input"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={`Speak or type in ${activeLangCfg.nativeLabel}…`}
              enterKeyHint="send"
              aria-label="Type your message"
            />
            <button
              type="submit"
              className="send-btn"
              disabled={!textInput.trim()}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>

          <div className="mic-btn-wrap">
            {isListening && (
              <div
                className="mic-ring"
                style={{
                  transform: `scale(${1 + audioLevel * 0.48})`,
                }}
              />
            )}
            <button
              type="button"
              className={`mic-btn ${isListening ? 'listening' : ''}`}
              onClick={handleMicToggle}
              aria-label={isListening ? 'Stop listening' : 'Tap to speak'}
              title={isListening ? 'Tap to stop' : 'Tap to speak'}
            >
              {isListening ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
          </div>
        </div>
      </footer>

      {settingsOpen && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Prototype settings and privacy details"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSettingsOpen(false);
          }}
        >
          <div className="settings-sheet">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Voice, Offline & Privacy Controls</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
              >
                <X size={18} />
              </button>
            </div>

            <div className="toggle-row">
              <div>
                <strong>Spoken AI Replies (Text-to-Speech)</strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {isSpeechSynthesisSupported()
                    ? 'Browser voice synthesis available'
                    : 'TTS unavailable in this browser'}
                </div>
              </div>
              <button
                type="button"
                className="primary-btn"
                style={{
                  background: autoSpeak ? 'var(--trust-green)' : 'var(--text-muted)',
                }}
                onClick={() => setAutoSpeak((v) => !v)}
              >
                {autoSpeak ? <Check size={15} /> : null}
                {autoSpeak ? 'On' : 'Off'}
              </button>
            </div>

            <div className="toggle-row">
              <div>
                <strong>Simulate Offline Mode</strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Test saved progress & local scheme matching without internet
                </div>
              </div>
              <button
                type="button"
                className="primary-btn"
                style={{
                  background: simulateOffline ? 'var(--accent-saffron)' : 'var(--text-muted)',
                }}
                onClick={() => setSimulateOffline((v) => !v)}
              >
                {simulateOffline ? 'Offline' : 'Online'}
              </button>
            </div>

            <div className="toggle-row">
              <div>
                <strong>Simulate Background Noise</strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Test polite repeat-only-unclear-part & text fallback prompt
                </div>
              </div>
              <button
                type="button"
                className="primary-btn"
                style={{
                  background: simulateNoise ? 'var(--accent-saffron)' : 'var(--text-muted)',
                }}
                onClick={() => setSimulateNoise((v) => !v)}
              >
                {simulateNoise ? 'Noisy' : 'Quiet'}
              </button>
            </div>

            <div className="caution-note" style={{ fontSize: '0.82rem' }}>
              <strong>Prototype & Data Transparency:</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                <li>
                  Live Speech Recognition support:{' '}
                  {isSpeechRecognitionSupported()
                    ? 'Detected in this browser'
                    : 'Not available here — text input & sample phrases work fully'}
                  .
                </li>
                <li>
                  Personal details stay only in this browser’s local storage and are never
                  sent to external servers. We never ask for Aadhaar or bank account numbers.
                </li>
                <li>
                  Scheme cards clearly label <strong>Verified Official Info</strong> vs{' '}
                  <strong>Sample Prototype Data</strong>, never guarantee eligibility, and
                  never invent deadlines.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
