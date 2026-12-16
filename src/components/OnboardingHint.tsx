import { Compass, X } from 'lucide-react';
import { useTimelineStore } from '../store/timelineStore';

export function OnboardingHint() {
  const showHint = useTimelineStore((s) => s.showHint);
  const dismissHint = useTimelineStore((s) => s.dismissHint);

  if (!showHint) return null;

  return (
    <div className="onboarding-hint hud-panel" role="status" aria-label="Navigation guide">
      <Compass size={14} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
      <div className="onboarding-text">
        <strong>Explore Arda:</strong> Scroll to travel through Ages · Drag canvas to tilt ·
        Click 3D monuments for lore · Press <kbd className="kbd-hint">Ctrl K</kbd> to search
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
