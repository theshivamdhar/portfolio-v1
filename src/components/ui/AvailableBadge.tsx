import { personal } from '../../data/content';

export default function AvailableBadge({ className = '' }: { className?: string }) {
  if (!personal.availability) return null;
  return (
    <span className={`avail-badge ${className}`}>
      <i aria-hidden="true" />
      {personal.availability}
    </span>
  );
}
