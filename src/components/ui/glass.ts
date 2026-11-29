import type { ComponentType } from "react";
import * as P from "./GlassPrimitives";
import { LiquiGlass as L, LiquiThemeProvider as T } from "./LiquiGlass";

/* Typed re-exports of the FocusFlow liquid-glass primitives (ported from the FocusFlow app). */
type Any = ComponentType<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export const LiquiGlass = L as unknown as Any;
export const LiquiThemeProvider = T as unknown as Any;
export const GlassCard = P.GlassCard as unknown as Any;
export const GlassChip = P.GlassChip as unknown as Any;
export const GlassActionOrb = P.GlassActionOrb as unknown as Any;
export const GlassBackButton = P.GlassBackButton as unknown as Any;
export const LimeBadge = P.LimeBadge as unknown as Any;
export const PrimaryCtaPill = P.PrimaryCtaPill as unknown as Any;
export const GLASS_PILL_VARS = P.GLASS_PILL_VARS as Record<string, string>;
export const CHIP_ON_VARS = P.CHIP_ON_VARS as Record<string, string>;
export const CHIP_OFF_VARS = P.CHIP_OFF_VARS as Record<string, string>;
