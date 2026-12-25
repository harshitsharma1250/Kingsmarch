import type { Notice } from '../hooks/useNotice';

export default function Toast({ notice, onDismiss }: { notice: Notice; onDismiss: () => void }) {
  return (
    <div className={`toast ${notice.kind}`} onClick={onDismiss} role="status">
      {notice.text}
    </div>
  );
}
