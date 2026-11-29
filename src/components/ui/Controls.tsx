"use client";

import { KeyboardEvent, ReactNode } from "react";
import { GLASS_PILL_VARS, LiquiGlass, PrimaryCtaPill } from "./glass";

/** Emerald-lime primary slider pill (FocusFlow PrimaryCtaPill) with a disabled state. */
export function Cta({
  label,
  onClick,
  disabled = false,
  hintPrefix = "Slide →",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  hintPrefix?: string;
}) {
  return (
    <div aria-disabled={disabled} className={disabled ? "pointer-events-none opacity-45" : ""}>
      <PrimaryCtaPill label={label} disabled={disabled} hintPrefix={hintPrefix} onClick={disabled ? undefined : onClick} />
    </div>
  );
}

/** Secondary glass pill button. */
export function GhostPill({
  children,
  onClick,
  className = "",
  ariaExpanded,
  ariaControls,
}: {
  children: ReactNode;
  onClick: () => void;
  className?: string;
  ariaExpanded?: boolean;
  ariaControls?: string;
}) {
  function handleKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === "Enter") {
      onClick();
    } else if (e.key === " ") {
      e.preventDefault();
      onClick();
    }
  }

  return (
    <LiquiGlass
      radius={999}
      profile="pill"
      frost={0.16}
      refraction={48}
      bezel={14}
      specular={0.95}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      style={GLASS_PILL_VARS}
      className={`w-full cursor-pointer select-none transition-transform active:scale-[0.985] ${className}`}
      contentClassName="flex min-h-[52px] items-center justify-center gap-2 px-5 py-3 text-center text-[15px] font-semibold text-[#17181a]"
    >
      {children}
    </LiquiGlass>
  );
}

export const GLASS_ERROR_VARS: Record<string, string> = {
  "--lq-tint": "rgba(254, 226, 226, 0.78)",
  "--lq-tint-deep": "rgba(252, 165, 165, 0.36)",
  "--lq-rim-hi": "rgba(255, 255, 255, 0.96)",
  "--lq-rim-lo": "rgba(229, 72, 77, 0.42)",
  boxShadow: "0 8px 22px rgba(193, 39, 44, 0.14)",
};

export function GlassNotice({
  children,
  tone = "neutral",
  role = "status",
  className = "",
}: {
  children: ReactNode;
  tone?: "neutral" | "error";
  role?: "status" | "alert";
  className?: string;
}) {
  return (
    <LiquiGlass
      radius={22}
      profile="squircle"
      frost={0.16}
      refraction={42}
      bezel={12}
      specular={0.94}
      role={role}
      aria-live={role === "status" ? "polite" : undefined}
      style={tone === "error" ? GLASS_ERROR_VARS : GLASS_PILL_VARS}
      className={`w-full ${className}`}
      contentClassName={`px-4 py-3 text-[14px] font-semibold leading-snug ${
        tone === "error" ? "text-[#9f1d22]" : "text-[#17181a]"
      }`}
    >
      {children}
    </LiquiGlass>
  );
}

export const H1 = ({ children }: { children: ReactNode }) => (
  <h2 className="text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#17181a]">{children}</h2>
);
export const Sub = ({ children }: { children: ReactNode }) => (
  <p className="mt-1.5 text-[14px] font-medium leading-snug text-[#17181a]/70">{children}</p>
);
