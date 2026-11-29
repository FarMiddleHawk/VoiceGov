"use client";

import { useState } from "react";
import {
  buildManualLocation,
  FALLBACK_CITY_PRESETS,
} from "@/lib/municipalities";
import { LocationInfo } from "@/lib/types";

interface LocationDetectorProps {
  location: LocationInfo | null;
  onLocationChange: (loc: LocationInfo) => void;
}

export function LocationDetector({
  location,
  onLocationChange,
}: LocationDetectorProps) {
  const [isDetecting, setIsDetecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    FALLBACK_CITY_PRESETS[0].id
  );
  const [selectedWard, setSelectedWard] = useState<string>(
    FALLBACK_CITY_PRESETS[0].wards[0]
  );
  const [customCity, setCustomCity] = useState("");
  const [customState, setCustomState] = useState("");
  const [customWard, setCustomWard] = useState("");

  const activePreset = FALLBACK_CITY_PRESETS.find(
    (item) => item.id === selectedPresetId
  );

  function handlePresetCityChange(presetId: string) {
    setSelectedPresetId(presetId);
    const matched = FALLBACK_CITY_PRESETS.find((item) => item.id === presetId);
    if (matched && matched.wards.length > 0) {
      setSelectedWard(matched.wards[0]);
    }
  }

  function handleDetectGps() {
    setErrorMessage(null);

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setErrorMessage(
        "GPS is not available in this browser. Please select your city and ward manually below."
      );
      setShowManual(true);
      return;
    }

    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `/api/reverse-geocode?lat=${encodeURIComponent(
              latitude
            )}&lon=${encodeURIComponent(longitude)}`
          );
          const payload = (await res.json()) as {
            location?: LocationInfo;
            error?: string;
          };

          if (!res.ok || !payload.location) {
            throw new Error(
              payload.error || "Could not resolve your ward from GPS."
            );
          }

          onLocationChange(payload.location);
          setShowManual(false);
        } catch (err) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : "Reverse geocoding failed. Please use the manual selector."
          );
          setShowManual(true);
        } finally {
          setIsDetecting(false);
        }
      },
      (geoError) => {
        setIsDetecting(false);
        const reason =
          geoError.code === geoError.PERMISSION_DENIED
            ? "Location permission was denied or blocked."
            : "Unable to get a GPS lock at this location.";
        setErrorMessage(
          `${reason} Use the manual city & ward fallback below.`
        );
        setShowManual(true);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function handleApplyManual() {
    setErrorMessage(null);
    if (selectedPresetId === "custom") {
      if (!customCity.trim() || !customWard.trim()) {
        setErrorMessage(
          "Please enter both your city/town name and ward/locality."
        );
        return;
      }
      onLocationChange(
        buildManualLocation({
          city: customCity,
          ward: customWard,
          state: customState || "India",
        })
      );
      return;
    }

    if (!activePreset) return;
    onLocationChange(
      buildManualLocation({
        city: activePreset.city,
        ward: selectedWard,
        state: activePreset.state,
      })
    );
  }

  return (
    <section
      aria-labelledby="location-heading"
      className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="location-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
            2. Stand Near the Issue &amp; Detect Ward
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            Stand near the civic issue for accurate GPS ward detection. Complaints route strictly to your{" "}
            <strong className="font-semibold text-slate-900">
              local or state municipal authority
            </strong>{" "}
            (never Central Govt).
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleDetectGps}
          disabled={isDetecting}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0f2942] px-4 py-3 text-base font-bold text-white transition-colors hover:bg-[#173b5e] disabled:cursor-not-allowed disabled:opacity-65"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-5 w-5 shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 21s7-6.2 7-11.5A7 7 0 105 9.5C5 14.8 12 21 12 21z"
            />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          {isDetecting ? "Detecting GPS Ward..." : "Detect My Ward (Stand Near Issue)"}
        </button>

        <button
          type="button"
          aria-expanded={showManual}
          aria-controls="manual-ward-panel"
          onClick={() => setShowManual((prev) => !prev)}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-slate-600 bg-white px-4 py-3 text-sm font-bold text-slate-900 hover:bg-slate-100"
        >
          {showManual ? "Hide Manual Selector" : "Enter City / Ward Manually"}
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-red-700 bg-red-50 p-3 text-sm font-medium text-red-900"
        >
          <span aria-hidden="true" className="font-bold">
            !
          </span>
          <span>{errorMessage}</span>
        </div>
      )}

      {location && (
        <div
          aria-live="polite"
          className="mt-4 rounded-xl border-2 border-emerald-800 bg-emerald-50 p-4 text-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-900">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-4 w-4"
              >
                <path
                  fillRule="evenodd"
                  d="M16.704 5.29a1 1 0 01.006 1.414l-7.2 7.25a1 1 0 01-1.42 0l-3.4-3.42a1 1 0 111.42-1.41l2.69 2.707 6.49-6.535a1 1 0 011.414-.006z"
                  clipRule="evenodd"
                />
              </svg>
              {location.source === "gps"
                ? "GPS + OpenStreetMap Nominatim Verified"
                : "Manual Ward Selection Active"}
            </span>
            <span className="rounded-md border border-emerald-800 bg-white px-2 py-0.5 text-xs font-semibold text-emerald-950">
              {location.authorityLevel}
            </span>
          </div>

          <dl className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-slate-700">City &amp; State</dt>
              <dd className="font-bold text-slate-950">
                {location.city}, {location.state}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-700">Detected Ward / Locality</dt>
              <dd className="font-bold text-slate-950">{location.ward}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-semibold text-slate-700">
                Local Municipal Routing Authority
              </dt>
              <dd className="font-bold text-[#0f2942]">{location.authority}</dd>
            </div>
          </dl>
        </div>
      )}

      {showManual && (
        <div
          id="manual-ward-panel"
          className="mt-4 rounded-xl border border-slate-400 bg-slate-50 p-4"
        >
          <h3 className="text-base font-bold text-slate-900">
            Manual City &amp; Ward Fallback (Desktop / Blocked GPS)
          </h3>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="manual-city-select"
                className="text-sm font-semibold text-slate-900"
              >
                City / Municipal Area
              </label>
              <select
                id="manual-city-select"
                value={selectedPresetId}
                onChange={(e) => handlePresetCityChange(e.target.value)}
                className="min-h-[48px] rounded-lg border-2 border-slate-600 bg-white px-3 text-base text-slate-900"
              >
                {FALLBACK_CITY_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.city} ({preset.state})
                  </option>
                ))}
                <option value="custom">Other Indian City / Town / Village</option>
              </select>
            </div>

            {selectedPresetId !== "custom" && activePreset ? (
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-ward-select"
                  className="text-sm font-semibold text-slate-900"
                >
                  Ward / Zone
                </label>
                <select
                  id="manual-ward-select"
                  value={selectedWard}
                  onChange={(e) => setSelectedWard(e.target.value)}
                  className="min-h-[48px] rounded-lg border-2 border-slate-600 bg-white px-3 text-base text-slate-900"
                >
                  {activePreset.wards.map((wardName) => (
                    <option key={wardName} value={wardName}>
                      {wardName}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="custom-city-input"
                    className="text-sm font-semibold text-slate-900"
                  >
                    City / Town / Village <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="custom-city-input"
                    type="text"
                    required
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder="e.g., Mysuru"
                    className="min-h-[48px] rounded-lg border-2 border-slate-600 bg-white px-3 text-base text-slate-900"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="custom-state-input"
                    className="text-sm font-semibold text-slate-900"
                  >
                    State / UT
                  </label>
                  <input
                    id="custom-state-input"
                    type="text"
                    value={customState}
                    onChange={(e) => setCustomState(e.target.value)}
                    placeholder="e.g., Karnataka"
                    className="min-h-[48px] rounded-lg border-2 border-slate-600 bg-white px-3 text-base text-slate-900"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="custom-ward-input"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Ward / Locality <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="custom-ward-input"
                    type="text"
                    required
                    value={customWard}
                    onChange={(e) => setCustomWard(e.target.value)}
                    placeholder="e.g., Ward 18 - Kuvempunagar"
                    className="min-h-[48px] rounded-lg border-2 border-slate-600 bg-white px-3 text-base text-slate-900"
                  />
                </div>
              </>
            )}
          </div>

          <div className="mt-3">
            <button
              type="button"
              onClick={handleApplyManual}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-amber-700 px-5 py-2.5 text-base font-bold text-white hover:bg-amber-800"
            >
              Confirm Manual City &amp; Ward
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
