import { useEffect, useState } from 'react';
import { personal } from '../../data/content';

type Status = 'idle' | 'copied' | 'failed';
const TEXT: Record<Status, string> = { idle: 'Copy address', copied: 'Copied ✓', failed: 'Select it and copy' };

export default function CopyEmail() {
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const t = setTimeout(() => setStatus('idle'), 2400);
    return () => clearTimeout(t);
  }, [status]);

  const copy = async () => {
    try {
      // navigator.clipboard is undefined on plain-http origins, which also lands in catch
      await navigator.clipboard.writeText(personal.email);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <button type="button" className="copy-email" onClick={copy}>
      <span aria-live="polite">{TEXT[status]}</span>
    </button>
  );
}
