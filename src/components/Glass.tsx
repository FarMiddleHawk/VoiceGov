"use client";

import LiquidGlass from "liquid-glass-react";
import { ReactNode, useLayoutEffect, useRef, useState } from "react";

/**
 * In-flow wrapper around liquid-glass-react (which is designed for absolute positioning).
 * Measures its content and re-mounts the glass when the size changes so the refraction layers fit.
 * Full refraction renders in Chromium browsers; Safari/Firefox fall back to a frosted blur.
 */
export function Glass({ children, radius = 24, pad = 16, className = "" }: { children: ReactNode; radius?: number; pad?: number; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const measure = () => setSize({ w: wrap.current?.clientWidth ?? 0, h: inner.current?.offsetHeight ?? 0 });
    measure();
    const ro = new ResizeObserver(measure);
    if (wrap.current) ro.observe(wrap.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrap} className={className} style={{ position: "relative", height: size.h + pad * 2 }}>
      <LiquidGlass
        key={`${size.w}x${size.h}`}
        cornerRadius={radius}
        padding={`${pad}px`}
        displacementScale={40}
        blurAmount={0.08}
        saturation={150}
        aberrationIntensity={1.5}
        elasticity={0.1}
        overLight
        style={{ position: "absolute", top: "50%", left: "50%" }}
      >
        <div ref={inner} style={{ width: Math.max(0, size.w - pad * 2), textShadow: "none" }}>
          {children}
        </div>
      </LiquidGlass>
    </div>
  );
}
