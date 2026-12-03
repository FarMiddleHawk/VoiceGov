"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatWardDisplay, getUiCopy } from "@/lib/i18n";
import {
  fetchIpFallbackLocation,
  getBrowserPositionWithCoarseFallback,
} from "@/lib/geo-client";
import { buildManualLocation, FALLBACK_CITY_PRESETS } from "@/lib/municipalities";
import { LocationInfo } from "@/lib/types";
import { GlassCard, GlassChip, LimeBadge } from "@/components/ui/glass";
import { GhostPill, GlassNotice } from "@/components/ui/Controls";

/* Leaflet + OpenStreetMap tiles: works with no API key. Live GPS via watchPosition; tap map to move pin. */
/* eslint-disable @typescript-eslint/no-explicit-any */
const DEFAULT_CENTER: [number, number] = [12.9716, 77.5946];

let leafletPromise: Promise<any> | null = null;
function loadLeaflet(): Promise<any> {
  const w = window as any;
  if (w.L) return Promise.resolve(w.L);
  leafletPromise ??= new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    s.onload = () => resolve(w.L);
    s.onerror = () => reject(new Error("Map failed to load"));
    document.head.appendChild(s);
  });
  return leafletPromise;
}

const dist = (a: [number, number], b: [number, number]) =>
  Math.hypot(
    (a[0] - b[0]) * 111000,
    (a[1] - b[1]) * 111000 * Math.cos((a[0] * Math.PI) / 180)
  );

const PIN_SVG =
  '<svg width="44" height="52" viewBox="0 0 44 52"><path d="M22 50C22 50 4 32 4 20a18 18 0 0136 0c0 12-18 30-18 30z" fill="#FF9933" stroke="#0A1F44" stroke-width="3"/><circle cx="22" cy="20" r="7" fill="#0A1F44"/></svg>';

export function MapPicker({
  languageCode = "en",
  location,
  onLocationChange,
}: {
  languageCode?: string;
  location: LocationInfo | null;
  onLocationChange: (loc: LocationInfo) => void;
}) {
  const copy = getUiCopy(languageCode);
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const onLocationChangeRef = useRef(onLocationChange);
  onLocationChangeRef.current = onLocationChange;

  const el = useRef<HTMLDivElement>(null);
  const pin = useRef<any>(null);
  const me = useRef<any>(null);
  const map = useRef<any>(null);
  const follow = useRef(true);
  const last = useRef<[number, number] | null>(null);
  const onPosRef = useRef<((pos: GeolocationPosition) => void) | null>(null);
  const [status, setStatus] = useState(copy.findingLocation);
  const [following, setFollowing] = useState(true);

  const gpsMsg = useCallback((err: GeolocationPositionError) => {
    const c = copyRef.current;
    if (!window.isSecureContext) return c.gpsNeedsHttps;
    return err.code === 1 ? c.gpsPermissionOff : c.gpsNoFix;
  }, []);

  const resolve = useCallback(async (p: [number, number]) => {
    last.current = p;
    setStatus(copyRef.current.detectingWard);
    try {
      const res = await fetch(`/api/reverse-geocode?lat=${p[0]}&lon=${p[1]}`);
      const j = (await res.json()) as {
        location?: LocationInfo;
        error?: string;
      };
      if (!res.ok || !j.location) throw new Error(j.error);
      onLocationChangeRef.current(j.location);
      setStatus("");
    } catch (e) {
      setStatus(
        e instanceof Error && e.message
          ? e.message
          : copyRef.current.couldNotDetectWard
      );
    }
  }, []);

  const setFollow = (v: boolean) => {
    follow.current = v;
    setFollowing(v);
  };

  const placeApproximateLocation = useCallback((loc: LocationInfo) => {
    if (
      loc.latitude !== undefined &&
      loc.longitude !== undefined &&
      map.current &&
      pin.current
    ) {
      const p: [number, number] = [loc.latitude, loc.longitude];
      last.current = p;
      pin.current.setLatLng(p).addTo(map.current);
      map.current.setView(p, Math.max(map.current.getZoom(), 14));
    }
    onLocationChangeRef.current(loc);
    setFollow(false);
    setStatus("");
  }, []);

  useEffect(() => {
    let watchId: number | undefined;
    let dead = false;
    let gotFix = false;
    let coarseDone = false;
    let highDone = false;

    loadLeaflet()
      .then((L) => {
        if (dead || !el.current || map.current) return;
        const m = L.map(el.current).setView(DEFAULT_CENTER, 16);
        map.current = m;
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: "© OpenStreetMap contributors",
        }).addTo(m);
        const icon = L.divIcon({
          html: PIN_SVG,
          className: "",
          iconSize: [44, 52],
          iconAnchor: [22, 50],
        });
        pin.current = L.marker(DEFAULT_CENTER, { icon, keyboard: false });
        me.current = L.circleMarker(DEFAULT_CENTER, {
          radius: 9,
          color: "#fff",
          weight: 3,
          fillColor: "#1a73e8",
          fillOpacity: 1,
        });
        m.on("click", (e: any) => {
          const p: [number, number] = [e.latlng.lat, e.latlng.lng];
          gotFix = true;
          setFollow(false);
          pin.current.setLatLng(p).addTo(m);
          resolve(p);
        });
        setTimeout(() => m.invalidateSize(), 200);

        const handleGpsFailure = async (err?: GeolocationPositionError) => {
          if (dead || gotFix || !follow.current) return;
          if (!window.isSecureContext) {
            setFollow(false);
            setStatus(copyRef.current.gpsNeedsHttps);
            return;
          }
          if (err?.code === 1) {
            setFollow(false);
            setStatus(copyRef.current.gpsPermissionOff);
            return;
          }
          const ipLoc = await fetchIpFallbackLocation();
          if (dead || gotFix || !follow.current) return;
          if (ipLoc) {
            placeApproximateLocation(ipLoc);
            return;
          }
          setFollow(false);
          setStatus(err ? gpsMsg(err) : copyRef.current.gpsUnavailable);
        };

        if (!navigator.geolocation) {
          void handleGpsFailure();
          return;
        }

        const onPos = (pos: GeolocationPosition) => {
          gotFix = true;
          const p: [number, number] = [
            pos.coords.latitude,
            pos.coords.longitude,
          ];
          me.current.setLatLng(p).addTo(m);
          if (!follow.current) return;
          pin.current.setLatLng(p).addTo(m);
          m.setView(p, Math.max(m.getZoom(), 16));
          if (!last.current || dist(last.current, p) > 30) resolve(p);
        };
        onPosRef.current = onPos;

        // Fast coarse fix in parallel so desktop/Wi-Fi browsers resolve immediately.
        navigator.geolocation.getCurrentPosition(
          onPos,
          (e) => {
            coarseDone = true;
            if (e.code === 1 || (highDone && !gotFix)) {
              void handleGpsFailure(e);
            }
          },
          {
            enableHighAccuracy: false,
            maximumAge: 120000,
            timeout: 5000,
          }
        );

        watchId = navigator.geolocation.watchPosition(
          onPos,
          (e) => {
            highDone = true;
            if (e.code === 1 || (coarseDone && !gotFix)) {
              void handleGpsFailure(e);
            }
          },
          {
            enableHighAccuracy: true,
            maximumAge: 10000,
            timeout: 8000,
          }
        );
      })
      .catch(() => setStatus(copyRef.current.mapLoadFailed));
    return () => {
      dead = true;
      if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
      map.current?.remove();
      map.current = null;
    };
  }, [gpsMsg, placeApproximateLocation, resolve]);

  const selectPresetPin = (presetIndex: number) => {
    const preset = FALLBACK_CITY_PRESETS[presetIndex];
    if (!preset) return;
    setFollow(false);
    const p: [number, number] = [preset.lat, preset.lon];
    if (map.current && pin.current) {
      pin.current.setLatLng(p).addTo(map.current);
      map.current.setView(p, 15);
    }
    onLocationChange(
      buildManualLocation({
        city: preset.city,
        ward: preset.wards[0],
        state: preset.state,
        latitude: preset.lat,
        longitude: preset.lon,
      })
    );
    setStatus("");
  };

  const splitWard = (loc: LocationInfo) => {
    const raw = loc.ward || "";
    const idx = raw.indexOf(" - ");
    const num = loc.wardNumber || (idx > 0 ? raw.slice(0, idx).trim() : raw);
    const name =
      loc.wardName ||
      (idx > 0 ? raw.slice(idx + 3).trim() : loc.locality || loc.city);
    return {
      wardNumber: formatWardDisplay(num, languageCode),
      wardName: name && name !== num ? name : loc.city,
    };
  };

  const wardParts = location ? splitWard(location) : null;

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-[32px] border border-white/80 shadow-[0_0_0_1px_rgba(70,60,45,0.05),0_18px_40px_-8px_rgba(70,60,45,0.18)]">
        <div
          ref={el}
          role="application"
          aria-label={copy.mapAriaLabel}
          className="isolate h-[320px] w-full bg-white/40"
        />
      </div>
      <GhostPill
        onClick={() => {
          setFollow(true);
          last.current = null;
          setStatus(copy.findingLocation);
          if (!navigator.geolocation) {
            void fetchIpFallbackLocation().then((ipLoc) => {
              if (ipLoc) {
                placeApproximateLocation(ipLoc);
              } else {
                setFollow(false);
                setStatus(copy.gpsUnavailable);
              }
            });
            return;
          }
          getBrowserPositionWithCoarseFallback(
            (p) => onPosRef.current?.(p),
            async (e) => {
              if (e.code !== 1 && window.isSecureContext) {
                const ipLoc = await fetchIpFallbackLocation();
                if (ipLoc) {
                  placeApproximateLocation(ipLoc);
                  return;
                }
              }
              setFollow(false);
              setStatus(gpsMsg(e));
            }
          );
        }}
      >
        {following ? copy.followingLiveGps : copy.useLiveLocation}
      </GhostPill>
      <div className="flex flex-wrap gap-2">
        {[0, 3, 1, 2].map((idx) => {
          const preset = FALLBACK_CITY_PRESETS[idx];
          if (!preset) return null;
          const active = location?.city === preset.city;
          return (
            <GlassChip
              key={preset.id}
              active={active}
              onClick={() => selectPresetPin(idx)}
              contentClassName="px-3.5 py-2 text-[12px] min-h-[38px] flex items-center text-[#17181a]"
            >
              {preset.city}
            </GlassChip>
          );
        })}
      </div>
      {status && <GlassNotice>{status}</GlassNotice>}
      {location && wardParts && (
        <GlassCard
          radius={28}
          contentClassName="p-4"
          aria-label={copy.detectedWardBadge}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <LimeBadge>{copy.detectedWardBadge}</LimeBadge>
            <LimeBadge>{wardParts.wardNumber}</LimeBadge>
          </div>
          <p className="mt-2.5 text-[20px] font-extrabold tracking-[-0.015em] text-[#17181a]">
            {wardParts.wardNumber} — {wardParts.wardName}
          </p>
          <p className="mt-0.5 text-[14px] font-semibold text-[#17181a]/85">
            {location.city}, {location.state} · {location.authority}
          </p>
          <p className="mt-1 text-[12px] text-[#17181a]/70">
            {location.formattedAddress}
          </p>
        </GlassCard>
      )}
    </div>
  );
}
