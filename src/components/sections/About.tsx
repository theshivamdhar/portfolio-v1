import { useRef, type RefObject } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import DotField from '../dots/DotField';
import StoryPlayer from '../dots/StoryPlayer';
import { DevelopImage } from '../ui/DevelopImage';
import LazyVideo from '../ui/LazyVideo';
import { useMediaQuery } from '../../hooks/useMediaQuery';

function ThinkSheet({ track, offset, ownTrack }: {
  track: RefObject<HTMLDivElement | null>;
  offset: ['start start' | 'start end', 'end end'];
  ownTrack?: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="about-grid think">
      <div className="about-copy">
        <p className="about-kicker">Sheet 1 of 2 · How I think</p>
        <h3 className="about-title">I face a problem. If I have it, <em>everyone does.</em> So I fix it.</h3>
        <ul className="about-lines">
          <li>Build from clarity.</li>
          <li>Don’t ship until it works. Then don’t stop shipping.</li>
          <li>The best tool is the one that actually works.</li>
        </ul>
      </div>
      <div ref={ownTrack} className={ownTrack ? 'story-track' : 'story-slot'}>
        <StoryPlayer key={ownTrack ? 'own' : 'stack'} track={track} offset={offset} />
      </div>
    </div>
  );
}

// `ratio` is each file's real width / height, so frames match the picture and nothing is cropped
const PHOTOS = [
  { src: '/images/life-laracon-orange.jpg', ratio: 900 / 675, alt: 'At the Laracon India 2026 entrance board', caption: 'showed up. arms crossed. meant it.', rot: -2 },
  { src: '/images/life-taylor-otwell.jpg', ratio: 900 / 1200, alt: 'With Taylor Otwell at Laracon India 2026', caption: 'met Taylor Otwell. yes, that one.', rot: 1.5 },
  { src: '/images/life-laracon-frame.jpg', ratio: 900 / 1200, alt: 'Laracon India 2026 community hall', caption: 'people who build because they cannot help it.', rot: -1 },
];

function OffClockSheet() {
  return (
    <div className="about-grid off">
      <div className="about-copy">
        <p className="about-kicker">Sheet 2 of 2 · Off the clock</p>
        <h3 className="about-title">Showed up. Figured it out. <em>Still going.</em></h3>
        <figure className="about-video" data-cursor="video">
          <LazyVideo
            src="/images/life-hackathon.mp4"
            poster="/images/life-hackathon-poster.jpg"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'sepia(22%) contrast(1.04) brightness(0.97)' }}
          />
        </figure>
        <p className="about-note">we did not make the final round. built something real anyway.</p>
      </div>
      <div className="about-photos">
        {PHOTOS.map((p, i) => (
          <figure key={p.src} style={{ rotate: `${p.rot}deg`, ['--r' as string]: p.ratio }}>
            <DevelopImage src={p.src} alt={p.alt} delay={i * 0.15} style={{ aspectRatio: p.ratio }} />
            <figcaption>{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function About() {
  const reduced = useReducedMotion();
  const stacked = useMediaQuery('(min-width: 1024px) and (min-height: 600px)') && !reduced;

  // stacked: the first sheet stays put while this stretch scrolls by, and the dots change.
  // otherwise: the story box itself sticks inside a tall wrapper of its own.
  const hold = useRef<HTMLDivElement>(null);
  const own = useRef<HTMLDivElement>(null);

  // as the second sheet slides up, the first one steps back
  const cue = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: cue, offset: ['start end', 'start start'] });
  const backScale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);
  const shade = useTransform(scrollYProgress, [0, 1], [0, 0.28]);

  return (
    <section className={`sheet about${stacked ? ' stacked' : ''}`} data-section="about" data-screen-label="03 About">
      <DotField sticky />
      <div className="sheet-inner">
        <header className="sec-head">
          <div className="sec-num ink-bleed">03</div>
          <div><span className="sec-title">About Me</span></div>
          <div className="sec-meta">how I think · off the clock</div>
        </header>

        <div className="stack-wrap">
          <motion.article className="paper-page" style={stacked ? { scale: backScale } : undefined}>
            <ThinkSheet track={stacked ? hold : own} offset={stacked ? ['start end', 'end end'] : ['start start', 'end end']} ownTrack={stacked ? undefined : own} />
            {stacked && <motion.div className="page-shade" style={{ opacity: shade }} aria-hidden="true" />}
          </motion.article>
          {/* invisible marker: a normal-flow element, so scroll progress is measured reliably */}
          <div ref={hold} className="stack-hold" aria-hidden="true" />
          <div ref={cue} aria-hidden="true" />
          <article className="paper-page second">
            <OffClockSheet />
          </article>
          <div className="stack-tail" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
