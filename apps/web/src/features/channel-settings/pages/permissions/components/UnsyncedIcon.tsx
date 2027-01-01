/** A refresh icon with an exclamation mark in it. */
export const UnsyncedIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 18 18" fill="currentColor" aria-hidden>
    <path
      fillOpacity="0.3"
      d="M2.25 9c0 1.66.68 3.15 1.77 4.23L2.25 15h4.5v-4.5l-1.68 1.68A4.5 4.5 0 0 1 6.75 4.76V3.2A6 6 0 0 0 2.25 9m13.5-6h-4.5v4.5l1.68-1.68a4.5 4.5 0 0 1-1.68 7.42v1.56a6 6 0 0 0 2.73-10.03z"
    />

    <path d="M8.25 12.75v-1.5h1.5v1.5zm0-3v-4.5h1.5v4.5z" />
  </svg>
);
