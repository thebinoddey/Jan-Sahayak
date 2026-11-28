import { useEffect } from 'react';
import { Keyboard, MicOff, ShieldCheck, X } from 'lucide-react';

interface VoiceUnavailableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTypeInstead: () => void;
}

/**
 * Intentional prototype panel shown when the user clicks the microphone button.
 * Keeps the voice-first interface visible without accessing device audio or simulating speech.
 */
export function VoiceUnavailableModal({
  isOpen,
  onClose,
  onTypeInstead,
}: VoiceUnavailableModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-prototype-title"
      aria-describedby="voice-prototype-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="voice-modal">
        <div className="voice-modal-header">
          <span className="voice-status-badge">
            <MicOff size={13} aria-hidden="true" />
            <span>Microphone Disabled · Prototype</span>
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close voice assistant notice"
            title="Close"
          >
            <X size={17} />
          </button>
        </div>

        <div className="voice-modal-body">
          <div className="voice-disabled-orb" aria-hidden="true">
            <MicOff size={26} />
          </div>

          <h2 id="voice-prototype-title" className="voice-modal-title">
            Voice Assistant Prototype Notice
          </h2>

          <p id="voice-prototype-desc" className="voice-modal-message">
            Voice assistance is currently unavailable in this prototype. Speech
            recognition and voice response integration will be enabled in the next
            development phase.
          </p>

          <div className="voice-alternative-box">
            <div className="voice-alternative-label">
              <Keyboard size={15} aria-hidden="true" />
              <span>Type your message instead</span>
            </div>
            <p className="voice-alternative-hint">
              Scheme matching, multilingual queries, document checklists, and application
              guidance work fully through text input and quick replies.
            </p>
          </div>
        </div>

        <div className="voice-modal-actions">
          <button
            type="button"
            className="primary-btn voice-modal-cta"
            onClick={onTypeInstead}
          >
            <Keyboard size={16} aria-hidden="true" />
            <span>Type your message instead</span>
          </button>
          <button
            type="button"
            className="secondary-link-btn voice-modal-close-btn"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="voice-modal-footnote">
          <ShieldCheck size={13} aria-hidden="true" />
          <span>No microphone access or audio recording is active.</span>
        </div>
      </div>
    </div>
  );
}
