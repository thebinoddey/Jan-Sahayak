import {
  BadgeCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  FlaskConical,
  IndianRupee,
  ListChecks,
  PhoneCall,
} from 'lucide-react';
import type { Scheme, SchemeMatch } from '../types/assistant';

interface SchemeCardProps {
  match: SchemeMatch;
  index: number;
  onSelectSteps: (scheme: Scheme) => void;
}

export function SchemeCard({ match, index, onSelectSteps }: SchemeCardProps) {
  const { scheme, matchReason, cautionNote, eligibility } = match;
  const isVerified = scheme.verificationStatus === 'verified_official';

  const eligibilityLabelMap: Record<string, string> = {
    eligible: 'Criteria Matched',
    potentially_eligible: 'Potentially Eligible',
    insufficient_information: 'More Info Needed',
    ineligible: 'Not Eligible',
  };

  return (
    <article
      className={`scheme-card ${isVerified ? 'verified' : 'sample'}`}
      aria-label={`Scheme recommendation ${index + 1}: ${scheme.name}`}
    >
      {!isVerified && (
        <div className="sample-warning-strip" role="note">
          <FlaskConical size={14} aria-hidden="true" />
          <span>
            <strong>Sample Prototype Data:</strong> Illustrative state scheme for demo
            purposes — verify real rules on your official state portal.
          </span>
        </div>
      )}

      <div className="badge-row">
        <span className={`trust-badge ${isVerified ? 'verified' : 'sample'}`}>
          {isVerified ? (
            <BadgeCheck size={14} aria-hidden="true" />
          ) : (
            <FlaskConical size={14} aria-hidden="true" />
          )}
          {isVerified ? 'Verified Official Info' : 'Sample Prototype Data'}
        </span>
        <span className="category-tag">
          #{index + 1} · {scheme.category}
          {eligibility ? ` · ${eligibilityLabelMap[eligibility.status] ?? ''}` : ''}
        </span>
      </div>

      <div className="scheme-header-block">
        <h3 className="scheme-title">{scheme.name}</h3>
        <div className="scheme-department">
          <Building2 size={14} aria-hidden="true" />
          <span>{scheme.department}</span>
        </div>
        <p className="scheme-purpose">{scheme.purpose}</p>
      </div>

      <div className="scheme-benefit-box">
        <div className="scheme-block-label">
          <IndianRupee size={14} aria-hidden="true" />
          <span>Financial Assistance / Benefits</span>
        </div>
        <p className="scheme-benefit-text">{scheme.benefits}</p>
      </div>

      <div className="scheme-section">
        <div className="scheme-block-label">
          <CheckCircle2 size={14} aria-hidden="true" />
          <span>Potential Eligibility</span>
        </div>
        <ul className="scheme-detail-list">
          {scheme.simpleEligibility.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>

      <div className="scheme-section">
        <div className="scheme-block-label">
          <FileText size={14} aria-hidden="true" />
          <span>Required Documents</span>
        </div>
        <div className="doc-pills">
          {scheme.requiredDocuments.map((doc) => (
            <span key={doc} className="doc-pill">
              {doc}
            </span>
          ))}
        </div>
      </div>

      <div className="scheme-app-info">
        <div className="scheme-info-row">
          <CalendarClock size={14} aria-hidden="true" />
          <span>
            <strong>Application Window:</strong> {scheme.deadlineInfo}
          </span>
        </div>
        <div className="scheme-info-row">
          <PhoneCall size={14} aria-hidden="true" />
          <span>
            <strong>Portal &amp; Helpline:</strong> {scheme.portalName} · {scheme.helpline}
          </span>
        </div>
      </div>

      <div className="caution-note">
        <div>{matchReason}</div>
        <div className="caution-subline">
          <strong>Important:</strong> {cautionNote}
        </div>
      </div>

      <div className="card-actions">
        <button
          type="button"
          className="primary-btn"
          onClick={() => onSelectSteps(scheme)}
        >
          <ListChecks size={16} aria-hidden="true" />
          Explain How to Apply
        </button>

        <a
          href={scheme.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="secondary-link-btn"
        >
          <span>Official Source · {scheme.portalName}</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
