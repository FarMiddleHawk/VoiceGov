// @ts-nocheck
'use client';
import React from 'react';
import { LiquiGlass } from './LiquiGlass';

export const GLASS_CARD_VARS = {
  '--lq-tint': 'rgba(255, 255, 255, 0.52)',
  '--lq-tint-deep': 'rgba(255, 255, 255, 0.18)',
  '--lq-rim-hi': 'rgba(255, 255, 255, 0.98)',
  '--lq-rim-lo': 'rgba(255, 255, 255, 0.36)',
  boxShadow: '0 0 0 1px rgba(70, 60, 45, 0.045), 0 2px 4px rgba(70, 60, 45, 0.04), 0 18px 40px -8px rgba(70, 60, 45, 0.13)',
};

export const GLASS_PILL_VARS = {
  '--lq-tint': 'rgba(255, 255, 255, 0.62)',
  '--lq-tint-deep': 'rgba(255, 255, 255, 0.24)',
  '--lq-rim-hi': 'rgba(255, 255, 255, 0.98)',
  '--lq-rim-lo': 'rgba(255, 255, 255, 0.38)',
  boxShadow: '0 0 0 1px rgba(70, 60, 45, 0.05), 0 10px 24px -6px rgba(70, 60, 45, 0.14)',
};

export const GLASS_DARK_VARS = {
  '--lq-tint': 'rgba(20, 24, 23, 0.94)',
  '--lq-tint-deep': 'rgba(12, 30, 22, 0.96)',
  '--lq-rim-hi': 'rgba(255, 255, 255, 0.65)',
  '--lq-rim-lo': 'rgba(47, 198, 122, 0.35)',
  background: 'linear-gradient(150deg, #252a28 0%, #131816 100%)',
  boxShadow: '0 8px 20px rgba(18, 24, 21, 0.24), inset 0 1px 1px rgba(255, 255, 255, 0.42)',
};

export function PlaySvg({ className = 'w-[18px] h-[18px]', color = 'currentColor' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={color}
      className={`${className} translate-x-[1.5px]`}
      aria-hidden="true"
    >
      <path d="M8.2 5.45c0-1.15 1.24-1.87 2.24-1.3l9.4 5.35c1 .57 1 2.03 0 2.6l-9.4 5.35c-1 .57-2.24-.15-2.24-1.3V5.45z" />
    </svg>
  );
}

export function PlusSvg({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function CloseSvg({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M17 7L7 17M7 7l10 10" />
    </svg>
  );
}

export function ChevronsSvg({ className = 'w-5 h-5', color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 28 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 5l5 5-5 5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.32"
      />
      <path
        d="M11 5l5 5-5 5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.62"
      />
      <path
        d="M18 5l5 5-5 5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.95"
      />
    </svg>
  );
}

export const CHIP_ON_VARS = {
  '--lq-tint': 'rgba(255, 255, 255, 0.86)',
  '--lq-tint-deep': 'rgba(228, 246, 168, 0.42)',
  '--lq-rim-hi': 'rgba(255, 255, 255, 1)',
  '--lq-rim-lo': 'rgba(47, 198, 122, 0.45)',
  boxShadow: '0 0 0 2px rgba(47, 198, 122, 0.28), 0 8px 22px rgba(47, 198, 122, 0.32)',
};

export const CHIP_OFF_VARS = {
  '--lq-tint': 'rgba(255, 255, 255, 0.42)',
  '--lq-tint-deep': 'rgba(255, 255, 255, 0.14)',
  '--lq-rim-hi': 'rgba(255, 255, 255, 0.92)',
  '--lq-rim-lo': 'rgba(255, 255, 255, 0.28)',
  boxShadow: '0 4px 14px rgba(70, 60, 45, 0.05)',
};

export const CTA_PILL_VARS = {
  '--lq-tint': 'rgba(47, 198, 122, 0.46)',
  '--lq-tint-deep': 'rgba(200, 240, 106, 0.56)',
  '--lq-rim-hi': 'rgba(255, 255, 255, 0.98)',
  '--lq-rim-lo': 'rgba(255, 255, 255, 0.45)',
  boxShadow: '0 14px 32px rgba(47, 198, 122, 0.32)',
};

/**
 * Reusable light Liquid Glass card powered by @liqui-design/glass optical refraction.
 */
export function GlassCard({
  children,
  radius = 36,
  frost = 0.16,
  refraction = 64,
  bezel = 20,
  specular = 0.98,
  dispersion = 0.08,
  className = '',
  contentClassName = '',
  style = {},
  onClick,
}) {
  return (
    <LiquiGlass
      radius={radius}
      profile="squircle"
      frost={frost}
      refraction={refraction}
      bezel={bezel}
      specular={specular}
      dispersion={dispersion}
      onClick={onClick}
      style={{
        ...GLASS_CARD_VARS,
        ...style,
      }}
      className={`w-full relative ${
        onClick ? 'cursor-pointer active:scale-[0.985] transition-transform' : ''
      } ${className}`}
      contentClassName={contentClassName}
    >
      {children}
    </LiquiGlass>
  );
}

/**
 * Optical Liquid Glass chip / pill button.
 */
export function GlassChip({
  children,
  active = false,
  onClick,
  className = '',
  contentClassName = '',
  style = {},
}) {
  return (
    <LiquiGlass
      radius={999}
      profile="pill"
      frost={0.16}
      refraction={54}
      bezel={14}
      specular={0.96}
      dispersion={0.07}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onClick?.();
        if (e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      style={{
        ...(active ? CHIP_ON_VARS : CHIP_OFF_VARS),
        ...style,
      }}
      className={`cursor-pointer active:scale-95 transition-transform select-none ${className}`}
      contentClassName={`text-center font-semibold transition-colors ${
        active ? 'text-[#17181a]' : 'text-[#17181a]/65'
      } ${contentClassName}`}
    >
      {children}
    </LiquiGlass>
  );
}

/**
 * Optical Liquid Glass dark/emerald action orb button (e.g. '+' or '✦').
 */
export function GlassActionOrb({
  children,
  onClick,
  ariaLabel,
  sizeClass = 'w-11 h-11',
  className = '',
  style = {},
}) {
  return (
    <LiquiGlass
      radius={999}
      profile="pill"
      frost={0.1}
      blur={4}
      refraction={28}
      bezel={10}
      specular={0.95}
      dispersion={0.04}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onClick?.();
        if (e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      style={{
        ...GLASS_DARK_VARS,
        ...style,
      }}
      className={`${sizeClass} flex-none cursor-pointer active:scale-95 transition-transform select-none rounded-full ${className}`}
      contentClassName="w-full h-full flex items-center justify-center text-white leading-none"
    >
      {children}
    </LiquiGlass>
  );
}

/**
 * 48x48 squircle liquid glass back button used on secondary screens.
 */
export function GlassBackButton({ onClick, ariaLabel = 'Back' }) {
  return (
    <LiquiGlass
      radius={18}
      profile="squircle"
      frost={0.16}
      refraction={52}
      bezel={14}
      specular={0.96}
      dispersion={0.07}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onClick?.();
        if (e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      style={GLASS_PILL_VARS}
      className="w-12 h-12 flex-none cursor-pointer active:scale-95 transition-transform"
      contentClassName="w-12 h-12 flex items-center justify-center text-[26px] font-normal leading-none text-[#17181a] select-none"
    >
      ‹
    </LiquiGlass>
  );
}

/**
 * Soft lime liquid glass badge used across headers (e.g. Level 8, Top 5%, Reward vault).
 */
export function LimeBadge({ children }) {
  return (
    <LiquiGlass
      radius={999}
      profile="pill"
      frost={0.16}
      refraction={48}
      bezel={12}
      specular={0.95}
      dispersion={0.06}
      style={{
        '--lq-tint': 'rgba(228, 246, 168, 0.78)',
        '--lq-tint-deep': 'rgba(200, 240, 106, 0.48)',
        '--lq-rim-hi': 'rgba(255, 255, 255, 0.98)',
        '--lq-rim-lo': 'rgba(255, 255, 255, 0.45)',
        boxShadow: '0 6px 18px rgba(160, 220, 80, 0.25)',
      }}
      contentClassName="px-3.5 py-2 text-[12px] font-semibold text-[#17181a] select-none"
    >
      {children}
    </LiquiGlass>
  );
}

/**
 * Emerald-lime liquid glass pill CTA button with play circle and triple chevrons.
 */
export function PrimaryCtaPill({ label, onClick, disabled = false, className = '' }) {
  return (
    <LiquiGlass
      radius={999}
      profile="pill"
      frost={0.18}
      refraction={66}
      bezel={20}
      specular={1.0}
      dispersion={0.09}
      onClick={disabled ? undefined : onClick}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === 'Enter') onClick?.();
        if (e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      style={CTA_PILL_VARS}
      className={`w-full select-none transition-transform ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]'
      } ${className}`}
      contentClassName="flex items-center h-16 pl-[7px] pr-[20px] select-none"
    >
      <span
        className="relative w-[50px] h-[50px] rounded-full flex-none flex items-center justify-center overflow-hidden"
        style={{
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.98) 0%, rgba(220,252,231,0.92) 100%)',
          boxShadow:
            'inset 0 2px 2px rgba(255,255,255,1), inset 0 -2px 5px rgba(31,157,92,0.18), 0 4px 12px rgba(15,118,68,0.22), 0 0 20px rgba(47,198,122,0.5)',
        }}
      >
        <span
          className="absolute inset-x-2 top-1 h-[14px] rounded-full pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 100%)',
          }}
        />
        <PlaySvg className="w-[18px] h-[18px] text-[#0b3d24] relative" />
      </span>
      <span className="flex-1 text-center text-[16px] font-semibold text-[#0b3d24]">
        {label}
      </span>
      <ChevronsSvg className="w-6 h-5 text-[#0b3d24]" />
    </LiquiGlass>
  );
}

/**
 * Glass toggle switch matching the Shield screen toggles.
 */
export function GlassToggle({ checked, onClick, ariaLabel }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className="relative flex-none w-[46px] h-[28px] rounded-[14px] cursor-pointer transition-all duration-200 border-0 p-0"
      style={
        checked
          ? {
              background: 'linear-gradient(135deg, #2fd88a, #b5ea5e)',
              boxShadow: '0 0 16px rgba(47, 198, 122, 0.6)',
            }
          : {
              background: 'rgba(23, 24, 26, 0.14)',
            }
      }
    >
      <span
        className="absolute top-[3px] w-[22px] h-[22px] rounded-full bg-white transition-all duration-200"
        style={{
          left: checked ? '21px' : '3px',
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
        }}
      />
    </button>
  );
}

/**
 * Gradient check mark square used on Home and Tasks lists.
 */
export function GlassCheckbox({ done }) {
  return (
    <span
      className="w-[28px] h-[28px] rounded-[10px] flex-none flex items-center justify-center transition-all duration-200"
      style={
        done
          ? {
              background: 'linear-gradient(135deg, #2fd88a, #b5ea5e)',
              boxShadow:
                '0 0 18px rgba(47, 198, 122, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
            }
          : {
              background: 'rgba(255, 255, 255, 0.85)',
              border: '1.5px solid rgba(23, 24, 26, 0.14)',
            }
      }
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: done ? 1 : 0, transition: 'opacity 0.2s' }}
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}
