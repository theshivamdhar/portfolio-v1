import { motion } from 'framer-motion';
import { useState } from 'react';
import Ticker from '../ui/Ticker';
import { PrintRevealBlock } from '../ui/PrintReveal';
import { useMagnet } from '../../hooks/useMagnet';
import WashiTape from '../ui/WashiTape';
import DotEdge from '../dots/DotEdge';
import Barcode from '../ui/Barcode';
import { BarcodeScanner } from '../ui/BarcodeScanner';
import AvailableBadge from '../ui/AvailableBadge';
import DotField from '../dots/DotField';
import CopyEmail from '../ui/CopyEmail';
import { personal } from '../../data/content';

// Set VITE_FORMSPREE_ID (see .env.example) to deliver messages straight to your inbox.
// Without it, the form opens the visitor's email app instead.
const FORMSPREE_ID: string | undefined = import.meta.env.VITE_FORMSPREE_ID;

// Each word slides up from below its overflow-hidden container
// The viewport observer sits on the (unclipped) outer wrapper and drives the inner
// word through variants. Observing the translated inner word never fires, because
// the overflow:hidden wrapper clips it completely.
const wordWrapVariants = { hidden: {}, visible: {} };
function HeadlineWord({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.span
      variants={wordWrapVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      style={{ display: 'inline-block', overflow: 'hidden', marginRight: '0.22em', verticalAlign: 'bottom', paddingBottom: '0.08em' }}
    >
      <motion.span
        style={{ display: 'inline-block' }}
        variants={{ hidden: { y: '110%', opacity: 0 }, visible: { y: '0%', opacity: 1 } }}
        transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', note: '' });
  const [sent, setSent] = useState<false | 'delivered' | 'mail-app'>(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const openMailApp = () => {
    const subject = encodeURIComponent(`Hello from ${form.name}`);
    const body = encodeURIComponent(`${form.note}\n\n— ${form.name} (${form.email})`);
    window.location.href = `mailto:${personal.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!FORMSPREE_ID) {
      openMailApp();
      setSent('mail-app');
      return;
    }
    setSending(true);
    setFailed(false);
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, message: form.note }),
      });
      if (!res.ok) throw new Error(`Form service returned ${res.status}`);
      setSent('delivered');
    } catch {
      setFailed(true); // keep what they typed so nothing is lost
    } finally {
      setSending(false);
    }
  };

  const lineupItems = [
    { cls: 'headliner', handle: 'Headliner · GitHub', text: 'theshivamdhar', href: 'https://github.com/theshivamdhar' },
    { cls: 'main', handle: 'Main support · Email', text: 'workwithshivamd@gmail.com', href: 'mailto:workwithshivamd@gmail.com' },
    { cls: 'support', handle: 'Support act · X / Twitter', text: 'x.com/theshivamdhar', href: 'https://x.com/theshivamdhar' },
    { cls: 'opening', handle: 'Opening · Location', text: 'Delhi, India', href: null },
  ];

  const { ref: githubRef, onMouseMove: githubMouseMove, onMouseLeave: githubMouseLeave } = useMagnet();
  const { ref: emailRef, onMouseMove: emailMouseMove, onMouseLeave: emailMouseLeave } = useMagnet();
  const { ref: xRef, onMouseMove: xMouseMove, onMouseLeave: xMouseLeave } = useMagnet();
  const { ref: sendRef, onMouseMove: sendMouseMove, onMouseLeave: sendMouseLeave } = useMagnet();

  return (
    <>
      {/* Torn paper edge — cream Life section to dark Contact */}
      <DotEdge from="paper" to="ink" />

      <section className="dark-section" data-section="contact" data-screen-label="06 Contact" style={{ padding: 0 }}>
        <DotField tone="ink" />

        {/* Washi tape strip — top of dark section, full width */}
        <WashiTape variant="horizontal" />

        <div style={{ padding: '80px 48px 0', maxWidth: 'var(--w-page)', margin: '0 auto' }}>
          <header className="sec-head" style={{ marginBottom: 32 }}>
            <div className="sec-num ink-bleed">06</div>
            <div>
              <PrintRevealBlock style={{ display: 'block' }} delay={0}>
                <span className="sec-title">The Last Page</span>
              </PrintRevealBlock>
            </div>
            <div className="sec-meta">end matter · colophon below</div>
          </header>

          {/* Headline — word-by-word slide-up reveal */}
          <h2 className="contact-head-dark" style={{ fontSize: 'clamp(56px, 8vw, 110px)', lineHeight: 1 }}>
            <span style={{ display: 'block' }}>
              <HeadlineWord delay={0}>let&apos;s</HeadlineWord>
              <HeadlineWord delay={0.08}>build</HeadlineWord>
            </span>
            <span style={{ display: 'block' }}>
              <HeadlineWord delay={0.16}><em>something</em></HeadlineWord>
            </span>
            <span style={{ display: 'block' }}>
              <HeadlineWord delay={0.24}>small</HeadlineWord>
              <HeadlineWord delay={0.32}>&amp;</HeadlineWord>
              <HeadlineWord delay={0.40}><span className="red-word">good.</span></HeadlineWord>
            </span>
          </h2>

          {/* Sticky note — in-flow, between headline and links */}
          <motion.div
            className="contact-sticky-inflow"
            initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -2 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 300, damping: 20 }}
            aria-hidden="true"
          >
            preferred: email. i read everything. i just reply slowly.
          </motion.div>

          <AvailableBadge className="contact-avail" />

          {/* Full-width rule */}
          <div style={{ height: 1, background: 'var(--dark-rule)', margin: '0 0 0' }} />

          {/* Contact grid — links + form */}
          <div className="contact-grid" style={{ position: 'relative', marginTop: 40 }}>
            <ul className="contact-lineup extreme">
              {lineupItems.map((li, i) => (
                <motion.li
                  key={li.handle}
                  className={li.cls}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ delay: 0.2 + i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="handle">{li.handle}</span>
                  {li.href ? (
                    li.href.startsWith('mailto:') ? (
                      <a
                        ref={emailRef as React.Ref<HTMLAnchorElement>}
                        href={li.href}
                        onMouseMove={emailMouseMove}
                        onMouseLeave={emailMouseLeave}
                        style={{ display: 'inline-block' }}
                      >
                        {li.text}
                      </a>
                    ) : (
                      <a
                        ref={i === 0 ? githubRef as React.Ref<HTMLAnchorElement> : i === 2 ? xRef as React.Ref<HTMLAnchorElement> : undefined}
                        href={li.href}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'inline-block' }}
                        onMouseMove={i === 0 ? githubMouseMove : i === 2 ? xMouseMove : undefined}
                        onMouseLeave={i === 0 ? githubMouseLeave : i === 2 ? xMouseLeave : undefined}
                      >
                        {li.text}
                      </a>
                    )
                  ) : li.text}
                  {li.cls === 'main' && <CopyEmail />}
                </motion.li>
              ))}
            </ul>

            <motion.div
              className="contact-card-dark"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ delay: 0.4, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="form-header">
                <div className="form-header-left">or, the slow way</div>
                <div className="form-header-right">form &middot; no.&nbsp;01</div>
              </div>

              {sent ? (
                <div style={{ padding: '32px 6px' }}>
                  <div className="display" style={{ fontSize: 36, lineHeight: 1, color: 'var(--red)' }}>thanks.</div>
                  <p style={{ fontStyle: 'italic', marginTop: 12, color: 'var(--dark-secondary)' }}>
                    {sent === 'delivered' ? (
                      <>Your message is on its way. I&apos;ll reply to the address you gave.</>
                    ) : (
                      <>
                        Your email app should have opened with the message ready to send. If it didn&apos;t, write to{' '}
                        <a href={`mailto:${personal.email}`} style={{ color: 'var(--dark-text)', borderBottom: '1px solid currentColor' }}>{personal.email}</a>.
                      </>
                    )}
                  </p>
                  <button
                    onClick={() => { setSent(false); setForm({ name: '', email: '', note: '' }); }}
                    style={{ marginTop: 18 }}
                  >
                    send another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <label htmlFor="contact-name">Your name</label>
                    <input
                      id="contact-name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="who's writing?"
                      required
                    />
                  </div>
                  <div className="form-row">
                    <label htmlFor="contact-email">Address for reply</label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@somewhere"
                      required
                    />
                  </div>
                  <div className="form-row">
                    <label htmlFor="contact-note">What&apos;s on your mind</label>
                    <textarea
                      id="contact-note"
                      value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                      placeholder="keep it short. keep it real."
                      required
                    />
                  </div>
                  {failed && (
                    <p className="form-error" role="alert">
                      That didn&apos;t go through. Try again, or{' '}
                      <button type="button" onClick={openMailApp}>send it from your email app</button>.
                    </p>
                  )}
                  <motion.button
                    disabled={sending}
                    ref={sendRef as React.Ref<HTMLButtonElement>}
                    type="submit"
                    data-cursor="stamp"
                    onMouseMove={sendMouseMove}
                    onMouseLeave={sendMouseLeave}
                    whileHover={{ y: -1, boxShadow: '0 4px 10px rgba(0,0,0,0.18)' }}
                    whileTap={{ scaleY: 0.92, scaleX: 0.98, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    style={{ transformOrigin: 'bottom center' }}
                  >
                    {sending ? 'Sending…' : 'Send'}
                  </motion.button>
                </form>
              )}
            </motion.div>
          </div>
        </div>

        {/* Barcode — hover scans, click shows receipt */}
        <div style={{ padding: '60px 48px 0', maxWidth: 'var(--w-page)', margin: '0 auto' }}>
          <BarcodeScanner>
            <Barcode sku="SKU-SHIVAMDHAR-2026" width={200} height={40} className="barcode-dark" />
          </BarcodeScanner>
        </div>

        {/* Colophon */}
        <div style={{ padding: '40px 48px 80px', maxWidth: 'var(--w-page)', margin: '0 auto' }}>
          <div style={{ height: 1, background: 'var(--dark-rule)', margin: '0 0 20px' }} />
          <div className="dark-colophon-row1">
            PRINTED ON THE OPEN WEB &nbsp;·&nbsp; SHIVAM DHAR &nbsp;·&nbsp; DELHI &nbsp;·&nbsp; MMXXVI
          </div>
          <div className="dark-colophon-row2">
            <span className="name">Shivam Dhar</span>
            <span className="year">MMXXVI</span>
          </div>
        </div>

        <div style={{ paddingBottom: 0 }}>
          <Ticker
            className="legal-ticker"
            items={['Shivam Dhar', 'Computer Science', 'IILM University', 'Delhi', '2026', 'All rights reserved', 'github.com/theshivamdhar', 'Hand-coded with minimal sleep']}
          />
        </div>
      </section>
    </>
  );
}
