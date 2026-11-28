import { useEffect, useState } from 'react';
import { whatsappUrl } from '../../lib/contact';

interface NavbarProps {
  active: string;
  onJump: (id: string, from?: { clientX: number; clientY: number }) => void;
}

const SECTIONS = [
  { id: 'hero',       num: '01', label: 'Cover' },
  { id: 'projects',   num: '02', label: 'Work' },
  { id: 'about',      num: '03', label: 'About' },
  { id: 'experience', num: '04', label: 'CV' },
  { id: 'contact',    num: '05', label: 'Contact' },
];

export { SECTIONS };

export default function Navbar({ active, onJump }: NavbarProps) {
  const [open, setOpen] = useState(false);

  // Lock page scroll and allow Esc to close while the full-screen menu is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('menu-open');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.classList.remove('menu-open'); document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open]);

  const go = (id: string, from?: { clientX: number; clientY: number }) => {
    const origin = from && { clientX: from.clientX, clientY: from.clientY };
    setOpen(false);
    // let the scroll lock release before measuring/scrolling
    setTimeout(() => onJump(id, origin), 50);
  };

  return (
    <>
      {/* Desktop / tablet pill */}
      <nav className="navpill" aria-label="primary">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            className={active === s.id ? 'active' : ''}
            onClick={(e) => onJump(s.id, e)}
          >
            <span className="nav-num">{s.num}</span>
            {s.label}
          </button>
        ))}
        <a className="nav-talk" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Let&apos;s talk</a>
      </nav>

      {/* Phone: solid top bar + full-screen menu */}
      <div className="mnav-bar">
        <button className="mnav-logo" onClick={(e) => go('hero', e)} aria-label="Shivam Dhar, back to top">
          <img src="/favicon.svg?v=2" width={40} height={40} alt="" />
        </button>
        <span className="mnav-current">{SECTIONS.find((s) => s.id === active)?.label}</span>
        <a className="mnav-talk" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Let&apos;s talk</a>
        <button
          className="mnav-toggle"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mnav-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          <span className={open ? 'x' : ''} />
        </button>
      </div>
      <div id="mnav-menu" className={`mnav-menu${open ? ' open' : ''}`} aria-hidden={!open}>
        {SECTIONS.map((s) => (
          <button key={s.id} tabIndex={open ? 0 : -1} className={active === s.id ? 'on' : ''} onClick={(e) => go(s.id, e)}>
            <span>{s.num}</span>{s.label}
          </button>
        ))}
        <a tabIndex={open ? 0 : -1} href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mnav-cta" onClick={() => setOpen(false)}>Let&apos;s talk</a>
      </div>
    </>
  );
}
