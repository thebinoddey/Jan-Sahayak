import { useState } from 'react';
import {
  AlertTriangle,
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

  return (
    <section className="guide-card" aria-label={`Step-by-step application guide for ${scheme.shortName}`}>
      <div>
        <span className="category-tag">Step-by-step Application Guide</span>
        <h3 className="scheme-title" style={{ marginTop: 4 }}>
          {scheme.name}
        </h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {scheme.applySteps.map((step, idx) => (
          <div key={step.title} className="guide-step-item">
            <span className="guide-step-num">{idx + 1}</span>
            <div style={{ fontSize: '0.86rem' }}>
              <div style={{ fontWeight: 700 }}>{step.title}</div>
              <div style={{ color: 'var(--accent-saffron-deep)', fontSize: '0.78rem', fontWeight: 600 }}>
                Where: {step.where}
              </div>
              <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{step.detail}</div>
            </div>
          </div>
        ))}
      </div>

      <div>
        <strong style={{ fontSize: '0.84rem' }}>Tap to check off your documents:</strong>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
          {scheme.requiredDocuments.map((doc) => {
            const isChecked = Boolean(checkedDocs[doc]);
            return (
              <button
                key={doc}
                type="button"
                className={`checklist-item ${isChecked ? 'checked' : ''}`}
                onClick={() => toggleDoc(doc)}
              >
                {isChecked ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                <span>{doc}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ fontSize: '0.84rem' }}>
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <SearchCheck size={15} /> How to track your application:
        </strong>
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
          style={{ textDecoration: 'none' }}
        >
          Open {scheme.portalName}
          <ExternalLink size={14} />
        </a>
        <span className="secondary-link-btn" style={{ userSelect: 'text' }}>
          <PhoneCall size={14} /> Helpline: {scheme.helpline}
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
    <section className="issue-card" aria-label={`Resolution steps for ${plan.schemeName}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <AlertTriangle size={18} color="#b91c1c" />
        <div>
          <span className="category-tag" style={{ color: '#b91c1c' }}>
            Application Help · Status: {plan.statusType}
          </span>
          <h3 className="scheme-title">{plan.schemeName}</h3>
        </div>
      </div>

      <div>
        <strong style={{ fontSize: '0.84rem' }}>Common reasons this happens:</strong>
        <ul className="scheme-detail-list">
          {plan.likelyCauses.map((cause) => (
            <li key={cause}>{cause}</li>
          ))}
        </ul>
      </div>

      <div>
        <strong style={{ fontSize: '0.84rem' }}>Recommended official next steps:</strong>
        <ol className="scheme-detail-list">
          {plan.actionSteps.map((step) => (
            <li key={step} style={{ marginBottom: 4 }}>
              {step}
            </li>
          ))}
        </ol>
      </div>

      <div className="card-actions">
        <a
          href={plan.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="primary-btn"
          style={{ textDecoration: 'none' }}
        >
          Check {plan.portalName}
          <ExternalLink size={14} />
        </a>
        <a
          href={plan.grievancePortal}
          target="_blank"
          rel="noopener noreferrer"
          className="secondary-link-btn"
        >
          CPGRAMS Grievance
          <ExternalLink size={14} />
        </a>
        <span className="secondary-link-btn" style={{ userSelect: 'text' }}>
          <PhoneCall size={14} /> {plan.helpline}
        </span>
      </div>
    </section>
  );
}
