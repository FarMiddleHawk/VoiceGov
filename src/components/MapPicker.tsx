"use client";

import { Glass } from "@/components/Glass";

import { useCallback, useEffect, useRef, useState } from "react";
import { LocationInfo } from "@/lib/types";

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

const gpsMsg = (err: GeolocationPositionError) =>
  !window.isSecureContext
    ? "GPS needs HTTPS or localhost. Tap the map to place the pin, or choose your ward below."
    : err.code === 1
      ? "Location permission is off. Allow location for this site (lock icon in the address bar) and macOS Location Services for your browser, then tap Use my live location. Or tap the map."
      : "Could not get a GPS fix. Tap the map to place the pin, or choose your ward below.";

const dist = (a: [number, number], b: [number, number]) =>
  Math.hypot((a[0] - b[0]) * 111000, (a[1] - b[1]) * 111000 * Math.cos((a[0] * Math.PI) / 180));

const PIN_SVG =
  '<svg width="44" height="52" viewBox="0 0 44 52"><path d="M22 50C22 50 4 32 4 20a18 18 0 0136 0c0 12-18 30-18 30z" fill="#FF9933" stroke="#0A1F44" stroke-width="3"/><circle cx="22" cy="20" r="7" fill="#0A1F44"/></svg>';

export function MapPicker({
  location,
  onLocationChange,
}: {
  location: LocationInfo | null;
  onLocationChange: (loc: LocationInfo) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const pin = useRef<any>(null);
  const me = useRef<any>(null);
  const map = useRef<any>(null);
  const follow = useRef(true);
  const last = useRef<[number, number] | null>(null);
  const onPosRef = useRef<((pos: GeolocationPosition) => void) | null>(null);
  const [status, setStatus] = useState("Finding your live location…");
  const [following, setFollowing] = useState(true);

  const resolve = useCallback(
    async (p: [number, number]) => {
      last.current = p;
      setStatus("Detecting your ward…");
      try {
        const res = await fetch(`/api/reverse-geocode?lat=${p[0]}&lon=${p[1]}`);
        const j = (await res.json()) as { location?: LocationInfo; error?: string };
        if (!res.ok || !j.location) throw new Error(j.error);
        onLocationChange(j.location);
        setStatus("");
      } catch (e) {
        setStatus(e instanceof Error && e.message ? e.message : "Could not detect ward. Choose manually below.");
      }
    },
    [onLocationChange]
  );

  const setFollow = (v: boolean) => {
    follow.current = v;
    setFollowing(v);
  };

  useEffect(() => {
    let watchId: number | undefined;
    let dead = false;
    loadLeaflet()
      .then((L) => {
        if (dead || !el.current || map.current) return;
        const m = L.map(el.current).setView(DEFAULT_CENTER, 16);
        map.current = m;
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: "© OpenStreetMap contributors",
        }).addTo(m);
        const icon = L.divIcon({ html: PIN_SVG, className: "", iconSize: [44, 52], iconAnchor: [22, 50] });
        pin.current = L.marker(DEFAULT_CENTER, { icon, keyboard: false });
        me.current = L.circleMarker(DEFAULT_CENTER, { radius: 9, color: "#fff", weight: 3, fillColor: "#1a73e8", fillOpacity: 1 });
        m.on("click", (e: any) => {
          const p: [number, number] = [e.latlng.lat, e.latlng.lng];
          setFollow(false);
          pin.current.setLatLng(p).addTo(m);
          resolve(p);
        });
        setTimeout(() => m.invalidateSize(), 200);
        if (!navigator.geolocation) {
          setStatus("GPS unavailable. Tap the map or choose your ward below.");
          return;
        }
        const onPos = (pos: GeolocationPosition) => {
          const p: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          me.current.setLatLng(p).addTo(m);
          if (!follow.current) return;
          pin.current.setLatLng(p).addTo(m);
          m.setView(p, Math.max(m.getZoom(), 16));
          if (!last.current || dist(last.current, p) > 30) resolve(p);
        };
        onPosRef.current = onPos;
        watchId = navigator.geolocation.watchPosition(onPos, (e) => setStatus(gpsMsg(e)), {
          enableHighAccuracy: true,
          maximumAge: 5000,
          timeout: 15000,
        });
      })
      .catch(() => setStatus("Map could not load. Choose your ward below."));
    return () => {
      dead = true;
      if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
      map.current?.remove();
      map.current = null;
    };
  }, [resolve]);

  return (
    <div>
      <div
        ref={el}
        role="application"
        aria-label="Map. Tap to place the pin on the issue location."
        className="isolate h-[320px] w-full overflow-hidden rounded-3xl border-[6px] border-white/70 bg-slate-200 shadow-xl"
      />
      <button
        type="button"
        onClick={() => {
          setFollow(true);
          last.current = null;
          setStatus("Finding your live location…");
          navigator.geolocation?.getCurrentPosition((p) => onPosRef.current?.(p), (e) => setStatus(gpsMsg(e)), { enableHighAccuracy: true, timeout: 15000 });
        }}
        className="mt-3 min-h-[52px] w-full rounded-xl glass-btn px-4 text-base font-bold text-[#0A1F44]"
      >
        {following ? "● Following your live GPS" : "Use my live location"}
      </button>
      <p role="status" aria-live="polite" className="mt-2 min-h-[24px] text-base font-semibold text-[#0A1F44]">
        {status}
      </p>
      {location && (
        <div className="mt-2"><Glass radius={20} pad={16}><section aria-label="Detected location">
          <span className="inline-block rounded-full bg-[#05572C] px-3 py-1 text-sm font-bold text-white">Detected ward</span>
          <p className="mt-2 text-lg font-extrabold text-[#0A1F44]">{location.ward}</p>
          <p className="text-base text-[#1B2A4A]">{location.authority}</p>
          <p className="text-sm text-slate-700">{location.formattedAddress}</p>
        </section></Glass></div>
      )}
    </div>
  );
}
