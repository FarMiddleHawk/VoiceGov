"use client";

import { useState } from "react";
import { formatWardDisplay, getUiCopy } from "@/lib/i18n";
import {
  fetchIpFallbackLocation,
  getBrowserPositionWithCoarseFallback,
} from "@/lib/geo-client";
import {
  buildManualLocation,
  FALLBACK_CITY_PRESETS,
} from "@/lib/municipalities";
import { LocationInfo } from "@/lib/types";
import { GLASS_PILL_VARS, LimeBadge, LiquiGlass } from "@/components/ui/glass";
import { Cta, GhostPill, GlassNotice } from "@/components/ui/Controls";

interface LocationDetectorProps {
  languageCode?: string;
  location: LocationInfo | null;
  onLocationChange: (loc: LocationInfo) => void;
  embedded?: boolean;
}

export function LocationDetector({
  languageCode = "en",
  location,
  onLocationChange,
  embedded = false,
}: LocationDetectorProps) {
  const copy = getUiCopy(languageCode);

  const [isDetecting, setIsDetecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    setErrorMessage(null);
    const matched = FALLBACK_CITY_PRESETS.find((item) => item.id === presetId);
    if (matched && matched.wards.length > 0) {
      setSelectedWard(matched.wards[0]);
    }
  }

  async function handleDetectGps() {
    setErrorMessage(null);

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setIsDetecting(true);
      const ipLoc = await fetchIpFallbackLocation();
      setIsDetecting(false);
      if (ipLoc) {
        onLocationChange(ipLoc);
      } else {
        setErrorMessage(copy.gpsUnavailable);
      }
      return;
    }

    setIsDetecting(true);
    getBrowserPositionWithCoarseFallback(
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
            throw new Error(payload.error || copy.couldNotDetectWard);
          }

          onLocationChange(payload.location);
        } catch (err) {
          setErrorMessage(
            err instanceof Error ? err.message : copy.couldNotDetectWard
          );
        } finally {
          setIsDetecting(false);
        }
      },
      async (geoError) => {
        if (geoError.code !== geoError.PERMISSION_DENIED) {
          const ipLoc = await fetchIpFallbackLocation();
          if (ipLoc) {
            setIsDetecting(false);
            onLocationChange(ipLoc);
            return;
          }
        }
        setIsDetecting(false);
        setErrorMessage(
          geoError.code === geoError.PERMISSION_DENIED
            ? copy.gpsPermissionOff
            : copy.gpsNoFix
        );
      }
    );
  }

  function handleApplyManual() {
    setErrorMessage(null);
    if (selectedPresetId === "custom") {
      if (!customCity.trim() || !customWard.trim()) {
        setErrorMessage(copy.customFieldsError);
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
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[17px] font-bold tracking-[-0.01em] text-[#17181a]">
            {copy.manualTitle}
          </h3>
          <p className="mt-0.5 text-[13px] font-medium text-[#17181a]/70">
            {copy.manualSub}
          </p>
        </div>
        {location?.source === "manual" && (
          <LimeBadge>{copy.manualActiveBadge}</LimeBadge>
        )}
      </div>

      {!embedded && (
        <GhostPill onClick={handleDetectGps}>
          {isDetecting ? copy.detectingGps : copy.detectGpsInstead}
        </GhostPill>
      )}

      <div className="space-y-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="manual-city-select"
            className="px-1 text-[13px] font-bold text-[#17181a]/80"
          >
            {copy.cityLabel}
          </label>
          <LiquiGlass
            radius={20}
            profile="squircle"
            frost={0.16}
            refraction={44}
            bezel={12}
            style={GLASS_PILL_VARS}
            contentClassName="px-3.5 py-1"
          >
            <select
              id="manual-city-select"
              value={selectedPresetId}
              onChange={(e) => handlePresetCityChange(e.target.value)}
              className="min-h-[46px] w-full border-0 bg-transparent text-[16px] font-semibold text-[#17181a] outline-none"
            >
              {FALLBACK_CITY_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.city} ({preset.state})
                </option>
              ))}
              <option value="custom">{copy.otherCityOption}</option>
            </select>
          </LiquiGlass>
        </div>

        {selectedPresetId !== "custom" && activePreset ? (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="manual-ward-select"
              className="px-1 text-[13px] font-bold text-[#17181a]/80"
            >
              {copy.wardLabel}
            </label>
            <LiquiGlass
              radius={20}
              profile="squircle"
              frost={0.16}
              refraction={44}
              bezel={12}
              style={GLASS_PILL_VARS}
              contentClassName="px-3.5 py-1"
            >
              <select
                id="manual-ward-select"
                value={selectedWard}
                onChange={(e) => setSelectedWard(e.target.value)}
                className="min-h-[46px] w-full border-0 bg-transparent text-[16px] font-semibold text-[#17181a] outline-none"
              >
                {activePreset.wards.map((wardName) => (
                  <option key={wardName} value={wardName}>
                    {formatWardDisplay(wardName, languageCode)}
                  </option>
                ))}
              </select>
            </LiquiGlass>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="custom-city-input"
                className="px-1 text-[13px] font-bold text-[#17181a]/80"
              >
                {copy.customCityLabel} <span aria-hidden="true">*</span>
              </label>
              <LiquiGlass
                radius={20}
                profile="squircle"
                frost={0.16}
                refraction={44}
                bezel={12}
                style={GLASS_PILL_VARS}
                contentClassName="px-3.5 py-1"
              >
                <input
                  id="custom-city-input"
                  type="text"
                  required
                  value={customCity}
                  onChange={(e) => {
                    setCustomCity(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={copy.customCityPlaceholder}
                  className="min-h-[46px] w-full border-0 bg-transparent text-[16px] font-medium text-[#17181a] placeholder:text-[#17181a]/45 outline-none"
                />
              </LiquiGlass>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="custom-state-input"
                className="px-1 text-[13px] font-bold text-[#17181a]/80"
              >
                {copy.customStateLabel}
              </label>
              <LiquiGlass
                radius={20}
                profile="squircle"
                frost={0.16}
                refraction={44}
                bezel={12}
                style={GLASS_PILL_VARS}
                contentClassName="px-3.5 py-1"
              >
                <input
                  id="custom-state-input"
                  type="text"
                  value={customState}
                  onChange={(e) => setCustomState(e.target.value)}
                  placeholder={copy.customStatePlaceholder}
                  className="min-h-[46px] w-full border-0 bg-transparent text-[16px] font-medium text-[#17181a] placeholder:text-[#17181a]/45 outline-none"
                />
              </LiquiGlass>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="custom-ward-input"
                className="px-1 text-[13px] font-bold text-[#17181a]/80"
              >
                {copy.customWardLabel} <span aria-hidden="true">*</span>
              </label>
              <LiquiGlass
                radius={20}
                profile="squircle"
                frost={0.16}
                refraction={44}
                bezel={12}
                style={GLASS_PILL_VARS}
                contentClassName="px-3.5 py-1"
              >
                <input
                  id="custom-ward-input"
                  type="text"
                  required
                  value={customWard}
                  onChange={(e) => {
                    setCustomWard(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={copy.customWardPlaceholder}
                  className="min-h-[46px] w-full border-0 bg-transparent text-[16px] font-medium text-[#17181a] placeholder:text-[#17181a]/45 outline-none"
                />
              </LiquiGlass>
            </div>
          </div>
        )}
      </div>

      {errorMessage && (
        <GlassNotice tone="error" role="alert">
          {errorMessage}
        </GlassNotice>
      )}

      <div className="pt-1">
        {embedded ? (
          <GhostPill onClick={handleApplyManual}>{copy.applyManualCta}</GhostPill>
        ) : (
          <Cta
            label={copy.applyManualCta}
            onClick={handleApplyManual}
          />
        )}
      </div>
    </div>
  );
}
