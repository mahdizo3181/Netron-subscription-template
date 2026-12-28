interface FoxLogoProps {
  className?: string;
}

/**
 * Approved minimalist outline fox mark for NetRon.
 */
export function FoxLogo({ className }: FoxLogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 3l5 4h6l5-4 1 8.5L12 20.5 3 11.5 4 3z" />
      <path d="M3 11.5l6.2 1.8L12 18l2.8-4.7L21 11.5" />
      <circle cx="9" cy="11" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="15" cy="11" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}
