interface DuskdropLogoProps {
  className?: string;
  size?: number;
  title?: string;
}

export function DuskdropLogo({
  className,
  size = 36,
  title = "Duskdrop",
}: DuskdropLogoProps) {
  const gradientId = "duskdrop-sunset-gradient";
  const highlightId = "duskdrop-highlight-gradient";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      className={className}
      aria-label={title}
      role="img"
      shapeRendering="geometricPrecision"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="32"
          y1="6"
          x2="32"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="25%" stopColor="#FB923C" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <radialGradient
          id={highlightId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(23 24) rotate(55) scale(10 14)"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Концепт 1 — «Капля заката» */}
      <path
        d="M32 5C32 5 11 27.5 11 40.5C11 52.374 20.402 60 32 60C43.598 60 53 52.374 53 40.5C53 27.5 32 5 32 5Z"
        fill={`url(#${gradientId})`}
      />
      <ellipse
        cx="23.5"
        cy="26"
        rx="5"
        ry="8.5"
        transform="rotate(-18 23.5 26)"
        fill={`url(#${highlightId})`}
      />
    </svg>
  );
}
