import {
  BadgeCheck,
  CalendarClock,
  ExternalLink,
  FileText,
  FlaskConical,
  ListChecks,
} from 'lucide-react';
import type { Scheme, SchemeMatch } from '../types/assistant';

interface SchemeCardProps {
  match: SchemeMatch;
  index: number;
  onSelectSteps: (scheme: Scheme) => void;
}

export function SchemeCard({ match, index, onSelectSteps }: SchemeCardProps) {
  const { scheme, matchReason, cautionNote } = match;
  const isVerified = scheme.verificationStatus === 'verified_official';

  return (
    <article className="scheme-card" aria-label={`Scheme recommendation ${index + 1}: ${scheme.name}`}>
      <div className="badge-row">
        <span className={`trust-badge ${isVerified ? 'verified' : 'sample'}`}>
          {isVerified ? <BadgeCheck size={14} /> : <FlaskConical size={14} />}
          {isVerified ? 'Verified Official Info' : 'Sample Prototype Data'}
        </span>
        <span className="category-tag">
          #{index + 1} · {scheme.category}
        </span>
      </div>

      <div>
        <h3 className="scheme-title">{scheme.name}</h3>
        <p className="scheme-purpose">{scheme.purpose}</p>
      </div>

      <div className="scheme-benefit-box">
        <strong>Support / Benefits:</strong> {scheme.benefits}
      </div>

      <div>
        <strong style={{ fontSize: '0.84rem' }}>Who can usually apply (simple check):</strong>
        <ul className="scheme-detail-list">
          {scheme.simpleEligibility.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>

      <div>
        <strong
          style={{
            fontSize: '0.84rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <FileText size={14} /> Documents to keep ready:
        </strong>
        <div className="doc-pills">
          {scheme.requiredDocuments.map((doc) => (
            <span key={doc} className="doc-pill">
              {doc}
            </span>
          ))}
        </div>
      </div>

      <div
        style={{
          fontSize: '0.82rem',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 6,
        }}
      >
        <CalendarClock size={15} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          <strong>Deadline / Window:</strong> {scheme.deadlineInfo}
        </span>
      </div>

      <div className="caution-note">
        <div>{matchReason}</div>
        <div style={{ marginTop: 2 }}>
          <strong>Note:</strong> {cautionNote}
        </div>
      </div>

      <div className="card-actions">
        <button
          type="button"
          className="primary-btn"
          onClick={() => onSelectSteps(scheme)}
        >
          <ListChecks size={16} />
          Explain How to Apply
        </button>

        <a
          href={scheme.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="secondary-link-btn"
        >
          {scheme.portalName}
          <ExternalLink size={14} />
        </a>
      </div>
    </article>
  );
}
