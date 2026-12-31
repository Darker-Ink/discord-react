interface OwnershipArrowProps {
  className?: string;
}

/** A dashed line from one avatar to the other. */
export const OwnershipArrow = ({ className }: OwnershipArrowProps) => (
  <svg
    className={className}
    width="80"
    height="16"
    viewBox="0 0 80 16"
    fill="none"
    stroke="var(--icon-muted)"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M2 12V5a4 4 0 0 1 4-4h65a4 4 0 0 1 4 4v7" strokeDasharray="4 5.5" />
    <path d="m72 10 3 3.5 3-3.5" />
  </svg>
);
