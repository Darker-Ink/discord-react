const ARC_DEGREES = 313.6;
const DASH_DEGREES = 11.25;

/** A dashed circle with a camera, open in the corner where the plus is. */
export const UploadPlaceholder = () => (
  <svg width={80} height={80} viewBox="0 0 80 80" fill="currentColor" aria-hidden>
    <path
      d="M76.21 25.52A39 39 0 1 1 54.48 3.79"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      pathLength={ARC_DEGREES}
      strokeDasharray={DASH_DEGREES}
      strokeDashoffset={6.325}
    />

    <path
      fillRule="evenodd"
      d="M30 28a2 2 0 0 1 2-2h1.93a2 2 0 0 0 1.66-.89l.82-1.22A2 2 0 0 1 38.07 23h3.86a2 2 0 0 1 1.66.89l.82 1.22a2 2 0 0 0 1.66.89H48a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H32a2 2 0 0 1-2-2zM40 27a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"
    />

    <circle cx="40" cy="33" r="4" />
    <circle cx="68" cy="12" r="12" fill="var(--brand-500)" />
    <path fill="white" d="M67.41 6.67h1.18v4.74h4.74v1.18h-4.74v4.74h-1.18v-4.74h-4.74v-1.18h4.74z" />
  </svg>
);
