// @ts-nocheck
'use client';

import React from 'react';
import { 
  LiquiGlass as OfficialLiquiGlass, 
  LiquiThemeProvider as OfficialLiquiThemeProvider,
  useGlassTheme,
  defaultTheme,
  defaultGlassTheme,
  defaultTokens,
  ensureFilter,
  prewarmImage,
  themeCss,
  DARK_SELECTOR
} from '@liqui-design/glass';

/**
 * LiquiGlass Surface Component
 * Powered by official @liqui-design/glass (https://liqui.design/docs)
 * 
 * Features:
 * - Canvas-computed displacement map & SVG feDisplacementMap filter
 * - Real optical refraction, chromatic dispersion & specular rim highlights
 * - Automatic graceful fallback to high-performance frosted blur in non-Chromium browsers
 */
export const LiquiGlass = React.forwardRef(function LiquiGlass(props, ref) {
  const {
    children,
    className = '',
    contentClassName = '',
    radius = 16,
    frost = 0.4,
    refraction = 60,
    bezel = 16,
    specular, // ignored: highlights are drawn in CSS (.ff-glass)
    dispersion = 0.05,
    material = 'auto',
    profile = 'squircle',
    elevated = false,
    style = {},
    optics, // Legacy fallback compatibility
    blur = 3,
    onClick,
    onKeyDown,
    onPointerMove,
    role,
    ...rest
  } = props;

  // Normalize frost: if passed as integer > 1 (e.g. 8), scale down to 0..1 range expected by liqui
  const normalizedFrost = typeof frost === 'number' ? (frost > 1 ? Math.min(1, frost / 20) : frost) : 0.4;

  // Feeds the cursor-following glare on clickable surfaces.
  const handlePointerMove = (e) => {
    onPointerMove?.(e);
    if (!onClick || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--ff-mx', `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty('--ff-my', `${e.clientY - box.top}px`);
  };

  // Every role="button" surface is keyboard operable unless it handles keys itself.
  const handleKeyDown =
    onKeyDown ||
    (role === 'button' && onClick
      ? (e) => {
          if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
          e.preventDefault();
          onClick(e);
        }
      : undefined);

  return (
    <OfficialLiquiGlass
      ref={ref}
      radius={radius}
      frost={normalizedFrost}
      refraction={refraction}
      bezel={bezel}
      specular={0}
      blur={blur}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      role={role}
      dispersion={dispersion}
      material={material}
      profile={profile}
      elevated={elevated}
      className={`ff-glass ${onClick ? 'ff-glass--press' : ''} ${className}`}
      contentClassName={contentClassName}
      style={style}
      {...rest}
    >
      {children}
    </OfficialLiquiGlass>
  );
});

export const LiquiThemeProvider = OfficialLiquiThemeProvider;
export {
  useGlassTheme,
  defaultTheme,
  defaultGlassTheme,
  defaultTokens,
  ensureFilter,
  prewarmImage,
  themeCss,
  DARK_SELECTOR
};

export default LiquiGlass;
