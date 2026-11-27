import { useState, type RefObject } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import StoryCanvas from './StoryCanvas';
import { CHAPTERS } from './storyChapters';

/**
 * "How I make things" in dots, driven only by scrolling: no arrows, no clicks.
 * `track` is the stretch of page that plays the story from first shape to last.
 */
export default function StoryPlayer({ track, offset }: {
  track: RefObject<HTMLDivElement | null>;
  offset: ['start start' | 'start end', 'end end'];
}) {
  const reduced = useReducedMotion();
  const last = CHAPTERS.length - 1;
  const { scrollYProgress } = useScroll({ target: track, offset });
  const [step, setStep] = useState(0);
  const [word, setWord] = useState('');
  const [typing, setTyping] = useState(false);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    // a phone keyboard nudges the page; don't swap shapes while someone is typing
    if (!typing) setStep(Math.min(last, Math.max(0, Math.floor(v * CHAPTERS.length))));
  });
  const c = CHAPTERS[step];

  if (reduced) {
    return (
      <div className="story-player">
        <ol className="sp-list">
          {CHAPTERS.slice(0, last).map((x) => (
            <li key={x.shape}>{x.lead}<em style={{ color: x.color }}>{x.accent}</em></li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div className="story-player">
      <div className="sp-stage"><StoryCanvas chapter={step} word={word} /></div>
      <div className="sp-text" aria-live="polite">
        <p className="sp-line">{c.lead}<em style={{ color: c.color }}>{c.accent}</em></p>
        {step < last ? (
          <p className="sp-sub">{c.sub}</p>
        ) : (
          <form className="story-play" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
            <input
              value={word}
              onChange={(e) => setWord(e.target.value)}
              onFocus={() => setTyping(true)}
              onBlur={() => setTyping(false)}
              maxLength={12}
              placeholder="type a word…"
              aria-label="Type a word for the dots to spell"
              autoComplete="off"
              spellCheck={false}
            />
          </form>
        )}
      </div>
      <div className="sp-progress" aria-hidden="true">
        <div className="sp-pips">{CHAPTERS.map((x, i) => <i key={x.shape} className={i <= step ? 'on' : ''} />)}</div>
        <span>{step < last ? 'keep scrolling ↓' : 'your turn'}</span>
      </div>
    </div>
  );
}
