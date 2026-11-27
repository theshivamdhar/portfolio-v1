import { useCallback } from 'react';
import DotMorph from './DotMorph';
import { textShape } from './shapes';

/** A huge section word set in live dots. Hover to scatter it, tap to blow it apart. */
export default function DotChapter({ word, note, accent }: { word: string; note: string; accent?: string }) {
  const build = useCallback(() => {
    const count = window.innerWidth < 768 ? 700 : 1500;
    return textShape(word, count, true);
  }, [word]);
  return (
    <div className="dot-chapter">
      <DotMorph build={build} color="#14110D" accent={accent} />
      <p className="dot-chapter-note" aria-hidden="true">{note}</p>
    </div>
  );
}
