import { useId } from 'react';

const CIRCUMFERENCE_IN_DASHES = 32;

/** A dashed circle with a camera and a plus in the corner. */
export const UploadPlaceholder = () => {
  const id = useId();

  return (
    <svg width={80} height={80} viewBox="0 0 80 80" fill="currentColor" aria-hidden>
      <mask id={`${id}-corner`}>
        <rect width="80" height="80" fill="white" />
        <circle cx="68" cy="12" r="16" fill="black" />
      </mask>

      <circle
        cx="40"
        cy="40"
        r="39"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        pathLength={CIRCUMFERENCE_IN_DASHES}
        strokeDasharray="1"
        strokeDashoffset="0.5"
        mask={`url(#${id}-corner)`}
      />

      <mask id={`${id}-lens`}>
        <rect width="80" height="80" fill="white" />
        <circle cx="40" cy="33" r="6" fill="black" />
      </mask>

      <path
        d="M30 28a2 2 0 0 1 2-2h1.93a2 2 0 0 0 1.66-.89l.82-1.22A2 2 0 0 1 38.07 23h3.86a2 2 0 0 1 1.66.89l.82 1.22a2 2 0 0 0 1.66.89H48a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H32a2 2 0 0 1-2-2z"
        mask={`url(#${id}-lens)`}
      />

      <circle cx="40" cy="33" r="4" />
      <circle cx="68" cy="12" r="12" fill="var(--brand-500)" />
      <path d="M68 6.67v10.66M62.67 12h10.66" stroke="white" strokeWidth="1.185" />
    </svg>
  );
};
