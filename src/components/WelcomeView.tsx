import {
  ArrowRight,
  BriefcaseBusiness,
  GraduationCap,
  HeartHandshake,
  Keyboard,
  Mic,
  Sparkles,
  Sprout,
} from 'lucide-react';
import type { LanguageConfig } from '../data/languages';

interface WelcomeViewProps {
  langConfig: LanguageConfig;
  onSelectPrompt: (text: string) => void;
  onMicClick: () => void;
  onFocusInput: () => void;
}

const CATEGORY_CARDS = [
  {
    id: 'scholarships',
    title: 'Student Scholarships',
    description: 'Post-matric, college degrees, and fee support',
    prompt: 'I am a student looking for a scholarship',
    icon: GraduationCap,
  },
  {
    id: 'farmers',
    title: 'Farmer Support',
    description: 'PM-KISAN income, crop insurance & KCC credit',
    prompt: 'I am a farmer looking for agriculture support',
    icon: Sprout,
  },
  {
    id: 'women-family',
    title: 'Women & Family Benefits',
    description: 'Maternity aid, SHG loans, health & housing',
    prompt: 'Looking for women and family welfare schemes',
    icon: HeartHandshake,
  },
  {
    id: 'jobs',
    title: 'Jobs & Employment',
    description: 'Free skill training, Mudra loans & apprenticeships',
    prompt: 'I am unemployed youth looking for training or business loan',
    icon: BriefcaseBusiness,
  },
];

export function WelcomeView({
  langConfig,
  onSelectPrompt,
  onMicClick,
  onFocusInput,
}: WelcomeViewProps) {
  const suggestedQuestions = [
    ...langConfig.samplePhrases.map((s) => ({ label: s.label, value: s.text })),
    {
      label: 'Pending / stuck application help',
      value: 'My government scheme application is pending or stuck',
    },
  ];

  return (
    <section className="welcome-view" aria-label="Welcome to JanSahayak">
      <div className="welcome-hero">
        <div className="welcome-kicker">
          <Sparkles size={13} aria-hidden="true" />
          <span>On-device citizen guidance · Private &amp; Free</span>
        </div>

        <h2 className="welcome-title">
          Namaste — how can I help you today?
        </h2>

        <p className="welcome-description">{langConfig.welcomeMessage}</p>

        <div className="welcome-voice-cta">
          <button
            type="button"
            className="hero-mic-btn"
            onClick={onMicClick}
            aria-label="Tap to speak — open voice assistant notice"
          >
            <span className="hero-mic-icon-ring" aria-hidden="true">
              <Mic size={22} strokeWidth={2.2} />
            </span>
            <span className="hero-mic-copy">
              <strong>Speak with JanSahayak</strong>
              <span>Tap microphone for voice guidance</span>
            </span>
          </button>

          <button
            type="button"
            className="secondary-type-btn"
            onClick={onFocusInput}
          >
            <Keyboard size={15} aria-hidden="true" />
            <span>Or type your question below</span>
          </button>
        </div>
      </div>

      <div className="welcome-section">
        <div className="welcome-section-label">Explore by category</div>
        <div className="category-grid">
          {CATEGORY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                className="category-card"
                onClick={() => onSelectPrompt(card.prompt)}
              >
                <span className="category-icon-box" aria-hidden="true">
                  <Icon size={19} strokeWidth={2} />
                </span>
                <span className="category-card-body">
                  <span className="category-card-title">{card.title}</span>
                  <span className="category-card-desc">{card.description}</span>
                </span>
                <ArrowRight size={15} className="category-arrow" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="welcome-section">
        <div className="welcome-section-label">
          Suggested questions ({langConfig.nativeLabel})
        </div>
        <div className="suggested-list" role="group" aria-label="Suggested questions">
          {suggestedQuestions.map((item) => (
            <button
              key={item.label}
              type="button"
              className="suggested-chip"
              onClick={() => onSelectPrompt(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
