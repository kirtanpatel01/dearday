export function DeardayLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 156 36"
      fill="none"
      aria-label="Dearday"
      className={className}
    >
      {/* Custom calendar-journal page mark */}
      <rect
        x="2"
        y="5"
        width="26"
        height="26"
        rx="6"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M2 12.5H28"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M9.5 2.5V7.5M20.5 2.5V7.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Stylized 'D' / day-dot inside the page */}
      <circle cx="15" cy="21" r="3.25" fill="currentColor" />
      <path
        d="M11 26.5H19"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Bespoke 'Dearday' wordmark */}
      <text
        x="36"
        y="24.5"
        fill="currentColor"
        fontSize="20"
        fontWeight="700"
        letterSpacing="-0.03em"
        fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
      >
        Dearday
      </text>
    </svg>
  )
}
