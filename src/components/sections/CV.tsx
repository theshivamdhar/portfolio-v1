import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import DotField from '../dots/DotField';
import Barcode from '../ui/Barcode';
import { PrintRevealBlock } from '../ui/PrintReveal';
import { experience, education, skills, extras, projects } from '../../data/content';
import { issuedLong } from '../../data/dates';

/** Where on the screen the receipt gets printed: just above the bottom edge. */
const PRINT_LINE = 0.86;

/**
 * Feeds the paper out as you scroll. Everything stays in the page (readable by screen
 * readers and search engines); only the part below the print line is clipped. What has
 * printed stays printed.
 */
function usePrinter(enabled: boolean) {
  const paper = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = paper.current;
    if (!el || !enabled) return;
    let printed = 0;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      printed = Math.max(printed, Math.min(rect.height, window.innerHeight * PRINT_LINE - rect.top));
      const hidden = Math.max(0, rect.height - printed);
      el.style.clipPath = hidden > 0.5 ? `inset(0 -20px ${hidden}px -20px)` : 'none';
      if (head.current) {
        head.current.style.transform = `translateY(${printed}px)`;
        head.current.style.opacity = hidden > 0.5 && printed > 0 ? '1' : '0';
      }
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    const ro = new ResizeObserver(queue);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      el.style.clipPath = 'none';
    };
  }, [enabled]);

  return { paper, head };
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rc-block">
      <h4>{title}</h4>
      {children}
    </section>
  );
}

function Row({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="rc-row">
      <span>{left}</span>
      <i aria-hidden="true" />
      <span>{right}</span>
    </div>
  );
}

export default function CV() {
  const reduced = useReducedMotion();
  const { paper, head } = usePrinter(!reduced);
  const internships = experience.filter((e) => /intern/i.test(e.role)).length;

  return (
    <section className="sheet receipt-sheet" data-section="experience" data-screen-label="04 Experience">
      <DotField sticky />
      <div className="sheet-inner">
        <header className="sec-head">
          <div className="sec-num ink-bleed">04</div>
          <div>
            <PrintRevealBlock style={{ display: 'block' }} delay={0}>
              <span className="sec-title">Where I&apos;ve Been, &amp; What I Bring</span>
            </PrintRevealBlock>
          </div>
          <div className="sec-meta">CV · printed while you scroll</div>
        </header>

        <div className="rc-wrap">
          <div className="rc-slot" aria-hidden="true"><span>SD · RECEIPT PRINTER</span></div>
          <div className="rc-feed">
            <div ref={paper} className="rc-paper" data-receipt>
              <div className="rc-top">
                <h3>SHIVAM DHAR</h3>
                <p>build receipt · Delhi → the internet</p>
                <p>{issuedLong} · ref SD-CV-2026-V1</p>
              </div>

              <Block title="Experience">
                {experience.map((e) => (
                  <div className="rc-item" key={e.org}>
                    <Row left={<b>{e.org}</b>} right={e.period} />
                    <p className="rc-role">{e.role}</p>
                    {e.note && <p className="rc-note">{e.note}</p>}
                  </div>
                ))}
              </Block>

              <Block title="Education">
                {education.map((e) => (
                  <div className="rc-item" key={e.org}>
                    <Row left={<b>{e.org}</b>} right={e.period} />
                    <p className="rc-role">{e.degree}{e.set ? ` · ${e.set}` : ''}</p>
                    {e.note && <p className="rc-note">{e.note}</p>}
                  </div>
                ))}
              </Block>

              <Block title="Skills">
                <dl className="rc-skills">
                  {skills.map((s) => (
                    <div key={s.group}>
                      <dt>{s.group}</dt>
                      <dd>{s.items.join(' · ')}</dd>
                    </div>
                  ))}
                </dl>
              </Block>

              <Block title="Extras">
                {extras.map(([k, v]) => <Row key={k} left={k} right={v} />)}
              </Block>

              <div className="rc-total">
                <Row left="Projects on this site" right={projects.length} />
                <Row left="Internships" right={internships} />
                <Row left="Sleep" right="not included" />
                <Row left={<b>TOTAL</b>} right={<b>still building</b>} />
              </div>

              <div className="rc-foot">
                <div className="rc-stamp">APPROVED</div>
                <Barcode sku="SD-CV-2026" width={220} height={44} />
                <p>thank you for scrolling. hire again soon.</p>
                <a className="rc-download" href="/Shivam_Dhar_CV.pdf" download="Shivam_Dhar_CV.pdf">Download CV ↓</a>
              </div>
            </div>
            {!reduced && <div ref={head} className="rc-printline" aria-hidden="true" />}
          </div>
        </div>
      </div>
    </section>
  );
}
