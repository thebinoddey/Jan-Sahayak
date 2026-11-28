import { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Circle,
  ExternalLink,
  PhoneCall,
  SearchCheck,
} from 'lucide-react';
import type { IssueResolutionPlan, Scheme } from '../types/assistant';

interface ApplicationGuideCardProps {
  scheme: Scheme;
}

export function ApplicationGuideCard({ scheme }: ApplicationGuideCardProps) {
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const toggleDoc = (doc: string) => {
    setCheckedDocs((prev) => ({ ...prev, [doc]: !prev[doc] }));
  };

  const checkedCount = scheme.requiredDocuments.filter((d) => checkedDocs[d]).length;

  return (
    <section
      className="guide-card"
      aria-label={`Step-by-step application guide for ${scheme.shortName}`}
    >
      <div className="guide-header">
        <span className="category-tag">Step-by-step Application Guide</span>
        <h3 className="scheme-title">{scheme.name}</h3>
        <div className="scheme-department">
          <Building2 size={14} aria-hidden="true" />
          <span>{scheme.department}</span>
        </div>
      </div>

      <div className="guide-steps-list">
        {scheme.applySteps.map((step, idx) => (
          <div key={step.title} className="guide-step-item">
            <span className="guide-step-num">{idx + 1}</span>
            <div className="guide-step-content">
              <div className="guide-step-title">{step.title}</div>
              <div className="guide-step-where">Where: {step.where}</div>
              <div className="guide-step-detail">{step.detail}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="guide-checklist-block">
        <div className="guide-checklist-head">
          <strong>Document Readiness Checklist</strong>
          <span className="checklist-counter">
            {checkedCount}/{scheme.requiredDocuments.length} ready
          </span>
        </div>
        <div className="guide-checklist-items">
          {scheme.requiredDocuments.map((doc) => {
            const isChecked = Boolean(checkedDocs[doc]);
            return (
              <button
                key={doc}
                type="button"
                className={`checklist-item ${isChecked ? 'checked' : ''}`}
                onClick={() => toggleDoc(doc)}
                aria-pressed={isChecked}
              >
                {isChecked ? (
                  <CheckCircle2 size={16} aria-hidden="true" />
                ) : (
                  <Circle size={16} aria-hidden="true" />
                )}
                <span>{doc}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="scheme-section">
        <div className="scheme-block-label">
          <SearchCheck size={14} aria-hidden="true" />
          <span>How to Track Your Application</span>
        </div>
        <ul className="scheme-detail-list">
          {scheme.trackingSteps.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>

      <div className="card-actions">
        <a
          href={scheme.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="primary-btn"
        >
          <span>Open {scheme.portalName}</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
        <span className="secondary-link-btn helpline-pill">
          <PhoneCall size={14} aria-hidden="true" />
          <span>Helpline: {scheme.helpline}</span>
        </span>
      </div>
    </section>
  );
}

interface IssueResolutionCardProps {
  plan: IssueResolutionPlan;
}

export function IssueResolutionCard({ plan }: IssueResolutionCardProps) {
  return (
    <section
      className="issue-card"
      aria-label={`Resolution steps for ${plan.schemeName}`}
    >
      <div className="issue-header">
        <span className="issue-icon-box" aria-hidden="true">
          <AlertTriangle size={18} />
        </span>
        <div>
          <span className="issue-status-pill">Status: {plan.statusType}</span>
          <h3 className="scheme-title">{plan.schemeName}</h3>
        </div>
      </div>

      <div className="scheme-section">
        <div className="scheme-block-label">
          <span>Common Reasons This Happens</span>
        </div>
        <ul className="scheme-detail-list">
          {plan.likelyCauses.map((cause) => (
            <li key={cause}>{cause}</li>
          ))}
        </ul>
      </div>

      <div className="scheme-section">
        <div className="scheme-block-label">
          <span>Recommended Official Next Steps</span>
        </div>
        <ol className="scheme-detail-list">
          {plan.actionSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      <div className="card-actions">
        <a
          href={plan.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="primary-btn"
        >
          <span>Check {plan.portalName}</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
        <a
          href={plan.grievancePortal}
          target="_blank"
          rel="noopener noreferrer"
          className="secondary-link-btn"
        >
          <span>CPGRAMS Grievance</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
        <span className="secondary-link-btn helpline-pill">
          <PhoneCall size={14} aria-hidden="true" />
          <span>{plan.helpline}</span>
        </span>
      </div>
    </section>
  );
}
