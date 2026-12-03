import { Synchroscope } from './Synchroscope';

/**
 * The sync dial: a small synchroscope in the corner that tracks the page.
 * Its needle drifts off twelve as you scroll and settles back, "In sync", at Contact.
 * Driven entirely by scroll in useMotion.ts; hidden on phones and under reduced motion.
 */
export function SyncDial() {
  return (
    <div className="sync-dial" aria-hidden="true">
      <Synchroscope size={58} />
      <div className="sd-text">
        <span className="sd-chapter">Ignition</span>
        <span className="sd-hz">
          <b>49.2</b> Hz · <em className="sd-state">Synchronizing</em>
        </span>
      </div>
    </div>
  );
}
