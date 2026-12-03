"use client";

import { LocationInfo } from "@/lib/types";

/**
 * Fetches coarse network-based location via `/api/reverse-geocode?mode=ip` when
 * browser GPS (`enableHighAccuracy: true` and `false`) cannot obtain a fix.
 */
export async function fetchIpFallbackLocation(): Promise<LocationInfo | null> {
  try {
    const res = await fetch("/api/reverse-geocode?mode=ip", {
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { location?: LocationInfo };
    return data.location ?? null;
  } catch {
    return null;
  }
}

/**
 * Requests a single browser geolocation fix, automatically retrying with low-accuracy
 * (Wi-Fi/network) mode when high-accuracy GPS fails with POSITION_UNAVAILABLE or TIMEOUT.
 */
export function getBrowserPositionWithCoarseFallback(
  onSuccess: (position: GeolocationPosition) => void,
  onError: (error: GeolocationPositionError) => void
): void {
  if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
    return;
  }

  navigator.geolocation.getCurrentPosition(
    onSuccess,
    (highErr) => {
      if (highErr.code === highErr.PERMISSION_DENIED) {
        onError(highErr);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        onSuccess,
        (coarseErr) => onError(coarseErr),
        { enableHighAccuracy: false, maximumAge: 120000, timeout: 7000 }
      );
    },
    { enableHighAccuracy: true, maximumAge: 10000, timeout: 7000 }
  );
}
