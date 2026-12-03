import { useId } from "react";

export default function BrandLogo({
  dark = false,
  showText = true,
  className = "",
}: {
  dark?: boolean;
  showText?: boolean;
  className?: string;
}) {
  const raw = useId();
  const gid = `brand-${raw.replace(/:/g, "")}`;
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#8fc0ff" />
            <stop offset="1" stopColor="#1d6bff" />
          </linearGradient>
        </defs>
        <path
          d="M8 7 L20 29 L32 7"
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 24 L20 33 L26 24"
          fill="none"
          stroke={dark ? "#ffffff" : "#0b1220"}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity=".9"
        />
      </svg>
      {showText && (
        <span className="leading-none">
          <span className={`block text-[15px] font-semibold tracking-[-0.01em] ${dark ? "text-white" : "text-[#0b1220]"}`}>
            VITALINK <span className="text-[#2e7cff]">AI</span>
          </span>
          <span className={`mt-1 block text-[7px] uppercase tracking-[0.24em] ${dark ? "text-white/40" : "text-[#111318]/45"}`}>
            Intelligence &amp; Response
          </span>
        </span>
      )}
    </span>
  );
}
