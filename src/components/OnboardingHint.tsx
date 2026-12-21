import { Compass, X } from 'lucide-react';
import { useTimelineStore } from '../store/timelineStore';

export function OnboardingHint() {
  const showHint = useTimelineStore((s) => s.showHint);
  const dismissHint = useTimelineStore((s) => s.dismissHint);

  if (!showHint) return null;

  return (
    <div className="onboarding-hint" role="status" aria-label="Navigation guide">
      <Compass size={14} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
      <div className="onboarding-text">
        <strong>Explore the Chronicle:</strong> Use <kbd className="kbd-hint">←</kbd>{' '}
        <kbd className="kbd-hint">→</kbd> or side arrows to turn pages · Drag & zoom the timeline
        below · Press <kbd className="kbd-hint">Ctrl K</kbd> to search · Drop Gemini plates into{' '}
        <code>src/assets/images/</code> (see <code>docs/IMAGE_PROMPTS.md</code>)
      </div>
      <button
        type="button"
        className="icon-btn"
        style={{ height: 26, padding: '0 8px', fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }}
        onClick={dismissHint}
        aria-label="Dismiss navigation guide"
      >
        <X size={12} />
        <span>Got it</span>
      </button>
    </div>
  );
}
