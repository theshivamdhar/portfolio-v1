import WashiTape from '../ui/WashiTape';
import { PrintRevealBlock } from '../ui/PrintReveal';
import { DevelopImage } from '../ui/DevelopImage';
import DotField from '../dots/DotField';
import DotChapter from '../dots/DotChapter';
import LazyVideo from '../ui/LazyVideo';

// One white-bordered photo with a handwritten caption.
function Polaroid({ src, alt, caption, width, maxH, rot = 0, delay = 0, position = 'center', square = false, thin = false }: {
  src: string; alt: string; caption: React.ReactNode; width?: number; maxH?: number;
  rot?: number; delay?: number; position?: string; square?: boolean; thin?: boolean;
}) {
  return (
    <div
      className="life-polaroid"
      data-cursor="photo"
      style={{ width: width ? `min(${width}px, 100%)` : undefined, rotate: `${rot}deg` }}
    >
      <div className={`life-frame${thin ? ' thin' : ''}`}>
        <DevelopImage
          src={src}
          alt={alt}
          delay={delay}
          style={{
            objectFit: 'cover',
            objectPosition: position,
            ...(square ? { aspectRatio: '1/1' } : { maxHeight: maxH }),
          }}
        />
      </div>
      <p className="photo-caption" style={{ textAlign: square ? 'center' : 'left' }}>{caption}</p>
    </div>
  );
}

export default function Life() {
  return (
    <section className="sheet" data-section="life" data-screen-label="05 Life">

      <DotField sticky />

      <div className="sheet-inner">
        <DotChapter word="life." note="the part away from the keyboard." />

        {/* ── Section header — unchanged ── */}
        <header className="sec-head">
          <div className="sec-num ink-bleed">05</div>
          <div>
            <PrintRevealBlock style={{ display: 'block' }} delay={0}>
              <span className="sec-title">Beyond &amp; The Screen</span>
            </PrintRevealBlock>
            <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="notes-header-badge">photographs · misc.</span>
              <span className="notes-header-badge" style={{ color: 'var(--red)', borderColor: 'var(--red)' }}>field notes</span>
              <span className="notes-header-badge">2025–2026</span>
            </div>
          </div>
          <div className="sec-meta">photographs · margins · misc.</div>
        </header>

        <div className="life-page">

          <div className="life-draft-word" aria-hidden="true">2026</div>

          {/* ════ MOMENT 1 — LARACON (two photos, then a third beside its annotation) ════ */}
          <div className="np-row">
            <div className="mn">
              <div>showed up</div>
              <div>not knowing</div>
              <div>anyone.</div>
            </div>

            <div className="np-center">
              <div style={{ position: 'relative', zIndex: 2 }}>
                <WashiTape variant="label">LARACON</WashiTape>
              </div>
              <div className="life-duo">
                <Polaroid
                  src="/images/life-laracon-orange.jpg" alt="Laracon India 2026"
                  width={380} maxH={440} rot={-1.5} position="center top"
                  caption="showed up. arms crossed. meant it."
                />
                <Polaroid
                  src="/images/life-taylor-otwell.jpg" alt="With Taylor Otwell at Laracon India 2026"
                  width={320} maxH={380} rot={1} delay={0.15}
                  caption={<>met Taylor Otwell. yes, that one.<br />he was taller than expected.</>}
                />
              </div>
            </div>

            <div className="np-side">
              <div className="mn right">
                <div>LARACON.IN</div>
                <div style={{ marginTop: 2 }}>MAY 2026</div>
                <div style={{ marginTop: 2 }}>AHMEDABAD</div>
              </div>
              <div className="mn right" style={{ marginTop: 28, color: 'var(--ink-mute)' }}>
                <div>yes. that</div>
                <div>Taylor Otwell.</div>
              </div>
            </div>
          </div>

          <div className="np-row">
            <div className="mn">
              <div>first time</div>
              <div>this felt</div>
              <div>like my room.</div>
            </div>
            <div className="np-center np-photo-note">
              <Polaroid
                src="/images/life-laracon-frame.jpg" alt="Laracon India 2026 — community hall"
                width={420} maxH={300} rot={0.5}
                caption="met people who build because they cannot help it."
              />
              <p className="photo-annotation red italic np-annot">
                first time in a room full of people who build for a living. changed how I see everything.
              </p>
            </div>
            <div className="np-side" />
          </div>

          <div className="moment-separator">♦ &nbsp; ♦ &nbsp; ♦</div>

          {/* ════ MOMENT 2 — HACKATHON VIDEO ════ */}
          <div className="np-row">
            <div className="mn">
              <div>we waited</div>
              <div>for the call.</div>
              <div>it was no.</div>
            </div>
            <div className="np-center">
              <div data-cursor="video" className="life-polaroid" style={{ width: 'min(520px, 100%)', margin: '0 auto', rotate: '-0.5deg' }}>
                <div className="life-frame" style={{ overflow: 'hidden', background: '#111', aspectRatio: '16/9' }}>
                  <LazyVideo
                    src="/images/life-hackathon.mp4"
                    poster="/images/life-hackathon-poster.jpg"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'sepia(22%) contrast(1.04) brightness(0.97)' }}
                  />
                </div>
                <p className="photo-caption" style={{ textAlign: 'center', marginTop: 10 }}>
                  the team announcement.<br />
                  we did not make the final round.<br />
                  built something real anyway.
                </p>
              </div>
            </div>
            <div className="np-side">
              <div className="mn right" style={{ fontFamily: 'var(--ff-hand)', fontSize: 14 }}>
                <div>the announcement</div>
                <div style={{ marginTop: 2 }}>we did not want</div>
                <div style={{ marginTop: 2 }}>to hear.</div>
              </div>
            </div>
          </div>

          <div className="moment-separator">♦ &nbsp; ♦ &nbsp; ♦</div>

          {/* ════ MOMENT 3 — PERSONAL PHOTOS ════ */}
          <div className="np-row">
            <div className="mn">
              <div>off hours.</div>
              <div>still thinking</div>
              <div>about code.</div>
            </div>
            <div className="np-center">
              <div className="life-trio">
                <Polaroid src="/images/life-good-vibes.jpg" alt="Off duty" square thin rot={-2} caption="off duty. mostly." />
                <Polaroid src="/images/life-late-night-drives.jpg" alt="Late night drives" square thin rot={1} delay={0.15} caption="where ideas actually happen." />
                <Polaroid src="/images/life-burger-joint.jpg" alt="Research. Definitely research." square thin rot={-1.5} delay={0.3} caption="research. definitely research." />
              </div>
              <div style={{ textAlign: 'center', marginTop: 8, position: 'relative', zIndex: 2 }}>
                <span style={{ fontFamily: 'Caveat, cursive', fontSize: 17, color: 'var(--red)', fontStyle: 'italic', opacity: 0.85 }}>
                  showed up. figured it out. still going.
                </span>
              </div>
            </div>
            <div className="np-side">
              <div className="mn right" style={{ opacity: 0.7 }}>
                <div>★★★★☆</div>
                <div style={{ marginTop: 2 }}>still pending.</div>
              </div>
            </div>
          </div>

          {/* Narrow screens: inline margin notes are hidden, so list them here */}
          <div className="mobile-margin-notes-block">
            {[
              'showed up not knowing anyone.',
              'yes. that Taylor Otwell.',
              'first time this felt like my room.',
              'we waited for the call. it was no.',
              'off hours. still thinking about code.',
            ].map((note, i) => (
              <div className="mnb-item" key={i}>
                <span className="star">★</span>{note}
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
