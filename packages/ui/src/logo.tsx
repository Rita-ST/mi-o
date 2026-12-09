import { brand } from "@milo/config/brand";

type LogoProps = {
  /** "onDark" = white circle (default, for our dark themes). "onLight" = black circle. */
  variant?: "onDark" | "onLight";
  size?: number;
  showWordmark?: boolean;
};

/** The Miło logo. Always black and white, never coloured. */
export function Logo({ variant = "onDark", size = 40, showWordmark = true }: LogoProps) {
  const circle = variant === "onDark" ? "#FFFFFF" : "#111111";
  const ink = variant === "onDark" ? "#111111" : "#FFFFFF";
  return (
    <span className="inline-flex items-center gap-2" style={{ color: circle }}>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill={circle} />
        <path
          d="M15 8c-1.5 2 1.5 3.5 0 5.5M20 7c-1.5 2 1.5 3.5 0 5.5M25 8c-1.5 2 1.5 3.5 0 5.5"
          stroke={ink}
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M9 18h22a11 11 0 0 1-22 0z" fill={ink} />
        <circle cx="16" cy="22" r="1.5" fill={circle} />
        <circle cx="24" cy="22" r="1.5" fill={circle} />
        <path d="M17.5 25q2.5 2.4 5 0" stroke={circle} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
      {showWordmark ? (
        <span
          className="font-heading font-extrabold tracking-tight"
          style={{ fontSize: size * 0.7, lineHeight: 1 }}
        >
          {brand.wordmark}
        </span>
      ) : (
        <span className="sr-only">{brand.name}</span>
      )}
    </span>
  );
}
