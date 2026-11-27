/**
 * Several screenshots of one site in a slowly drifting column. Everything is visible
 * without clicking; hovering pauses it. With reduced motion it is a still 2x2 grid.
 */
export default function ShotColumn({ shots, name }: { shots: Array<{ src: string; label: string }>; name: string }) {
  return (
    <div className="shot-column" data-cursor="photo">
      <div className="shot-track" style={{ animationDuration: `${shots.length * 7}s` }}>
        {/* the list is repeated once so the loop has no visible seam */}
        {[...shots, ...shots].map((shot, i) => (
          <figure key={`${shot.src}-${i}`} className={i >= shots.length ? 'copy' : undefined} aria-hidden={i >= shots.length || undefined}>
            <img src={shot.src} width={1200} height={750} loading="lazy" decoding="async" alt={i >= shots.length ? '' : `${name}: ${shot.label}`} />
            <figcaption>{shot.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
