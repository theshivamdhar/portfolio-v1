import { motion } from 'framer-motion';
import Ticker from '../ui/Ticker';
import { PrintRevealBlock } from '../ui/PrintReveal';
import WashiTape from '../ui/WashiTape';
import DotEdge from '../dots/DotEdge';
import Barcode from '../ui/Barcode';
import { BarcodeScanner } from '../ui/BarcodeScanner';
import AvailableBadge from '../ui/AvailableBadge';
import DotField from '../dots/DotField';
import CopyEmail from '../ui/CopyEmail';
import SocialLinks from '../ui/SocialLinks';
import { personal } from '../../data/content';
import { whatsappUrl } from '../../lib/contact';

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
  return (
    <>
      {/* Torn paper edge — cream Life section to dark Contact */}
      <DotEdge from="paper" to="ink" />

      <section className="dark-section" data-section="contact" data-screen-label="05 Contact" style={{ padding: 0 }}>
        <DotField tone="ink" />

        {/* Washi tape strip — top of dark section, full width */}
        <WashiTape variant="horizontal" />

        <div style={{ padding: '80px 48px 0', maxWidth: 'var(--w-page)', margin: '0 auto' }}>
          <header className="sec-head" style={{ marginBottom: 32 }}>
            <div className="sec-num ink-bleed">05</div>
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
            preferred: whatsapp. i read everything. i just reply slowly.
          </motion.div>

          <AvailableBadge className="contact-avail" />

          {/* The one button that matters. Dot, the escaped full stop, lands here. */}
          <div className="talk-block">
            <a className="talk-btn" data-talk href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <span>Let&apos;s talk</span>
              <small>opens WhatsApp · message ready to send</small>
            </a>
          </div>

          <div className="talk-else">
            <p>or find me on</p>
            <SocialLinks />
            <div className="talk-email">
              <span>{personal.email}</span>
              <CopyEmail />
            </div>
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
            items={['Shivam Dhar', 'Computer Science', 'IILM University', 'Delhi', '2026', 'All rights reserved', 'Hand-coded with minimal sleep']}
          />
        </div>
      </section>
    </>
  );
}
