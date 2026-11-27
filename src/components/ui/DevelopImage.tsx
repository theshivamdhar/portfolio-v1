import PhotoDots from '../dots/PhotoDots';

/** A photo that assembles itself out of dots the first time you see it. */
export function DevelopImage({
  src,
  alt,
  delay = 0,
  style = {},
}: {
  src: string;
  alt: string;
  delay?: number;
  style?: React.CSSProperties;
}) {
  return (
    <span className="dot-photo">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="dot-photo-img"
        style={{ width: '100%', height: 'auto', display: 'block', ...style }}
      />
      <PhotoDots delay={delay} />
    </span>
  );
}
