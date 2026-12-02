export function DeardayLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 156 36"
      fill="none"
      aria-label="Dearday"
      className={className}
    >
      {/* Distinctive 'D' + rising sun / horizon mark */}
      <path
        d="M4 5.5H15C22.18 5.5 28 10.87 28 17.5C28 24.13 22.18 29.5 15 29.5H4V5.5Z"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 20.5H23"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M11.5 20.5C11.5 17.74 13.74 15.5 16.5 15.5C19.26 15.5 21.5 17.74 21.5 20.5"
        fill="currentColor"
      />
      <path
        d="M16.5 11.25V12.75M11.75 13.25L12.8 14.3M21.25 13.25L20.2 14.3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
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
