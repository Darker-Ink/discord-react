interface ExclamationIconProps {
  className?: string;
}

/** An exclamation mark without a circle, for small badges. */
export const ExclamationIcon = ({ className }: ExclamationIconProps) => (
  <svg className={className} viewBox="0 0 12 12" aria-hidden>
    <path fill="currentColor" d="M4.75 1h2.5v6.25h-2.5z" />
    <circle fill="currentColor" cx="6" cy="9.75" r="1.25" />
  </svg>
);
