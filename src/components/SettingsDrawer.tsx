import { useEffect } from 'react';
import { ShieldCheck, WifiOff, X } from 'lucide-react';

interface SettingsDrawerProps {
  isOpen: boolean;
  simulateOffline: boolean;
  simulateNoise: boolean;
  onToggleOffline: () => void;
  onToggleNoise: () => void;
  onClose: () => void;
}

export function SettingsDrawer({
  isOpen,
  simulateOffline,
  simulateNoise,
  onToggleOffline,
  onToggleNoise,
  onClose,
}: SettingsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Assistant settings and privacy details"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="settings-sheet">
        <div className="settings-header">
          <div>
            <h2 className="settings-title">Settings &amp; Privacy</h2>
            <p className="settings-subtitle">On-device prototype controls</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        <div className="toggle-row">
          <div className="toggle-copy">
            <strong>Simulate Offline Mode</strong>
            <span>Test saved progress &amp; local scheme matching without internet</span>
          </div>
          <button
            type="button"
            className={`toggle-pill-btn ${simulateOffline ? 'active-accent' : ''}`}
            onClick={onToggleOffline}
          >
            <WifiOff size={14} aria-hidden="true" />
            {simulateOffline ? 'Offline' : 'Online'}
          </button>
        </div>

        <div className="toggle-row">
          <div className="toggle-copy">
            <strong>Simulate Unclear Input Handling</strong>
            <span>Test polite repeat-only-unclear-part fallback prompt</span>
          </div>
          <button
            type="button"
            className={`toggle-pill-btn ${simulateNoise ? 'active-accent' : ''}`}
            onClick={onToggleNoise}
          >
            {simulateNoise ? 'Active' : 'Off'}
          </button>
        </div>

        <div className="privacy-callout">
          <div className="privacy-callout-title">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>Prototype &amp; Data Transparency</span>
          </div>
          <ul>
            <li>
              Voice recognition and spoken responses are intentionally disabled in this
              prototype phase — all guidance works seamlessly via text and quick replies.
            </li>
            <li>
              Personal details stay only in this browser&apos;s local storage and are never
              sent to external servers. We never ask for Aadhaar or bank account numbers.
            </li>
            <li>
              Scheme cards clearly distinguish <strong>Verified Official Info</strong> from{' '}
              <strong>Sample Prototype Data</strong>, never guarantee eligibility, and
              never invent deadlines.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
