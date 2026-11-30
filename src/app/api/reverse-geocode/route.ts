import { NextRequest, NextResponse } from "next/server";
import {
  buildLocationFromNominatim,
  NominatimReverseResponse,
} from "@/lib/municipalities";
import { getServerSecret } from "@/lib/server-env";

interface GoogleGeocodeResponse {
  status: string;
  results: {
    formatted_address: string;
    address_components: { long_name: string; types: string[] }[];
  }[];
}

/** Google Geocoding (server key) mapped onto the Nominatim shape used by buildLocationFromNominatim. */
async function googleReverse(lat: number, lon: number, key: string): Promise<NominatimReverseResponse | null> {
  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.searchParams.set("latlng", `${lat},${lon}`);
  url.searchParams.set("language", "en");
  url.searchParams.set("key", key);
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json()) as GoogleGeocodeResponse;
  if (data.status !== "OK" || !data.results.length) return null;
  const pick = (...types: string[]) => {
    for (const r of data.results)
      for (const c of r.address_components)
        if (types.some((t) => c.types.includes(t))) return c.long_name;
    return undefined;
  };
  return {
    display_name: data.results[0].formatted_address,
    address: {
      suburb: pick("sublocality_level_1", "sublocality"),
      neighbourhood: pick("neighborhood", "sublocality_level_2"),
      city: pick("locality"),
      state_district: pick("administrative_area_level_2"),
      state: pick("administrative_area_level_1"),
      postcode: pick("postal_code"),
      country_code: "in",
    },
  };
}

async function nominatimReverse(lat: number, lon: number): Promise<NominatimReverseResponse | null> {
  const u = new URL("https://nominatim.openstreetmap.org/reverse");
  u.searchParams.set("format", "jsonv2");
  u.searchParams.set("lat", String(lat));
  u.searchParams.set("lon", String(lon));
  u.searchParams.set("addressdetails", "1");
  u.searchParams.set("zoom", "18");
  const res = await fetch(u.toString(), {
    headers: { "User-Agent": "VoiceGov-Civic-India/1.0 (civic-grievance-routing)", "Accept-Language": "en" },
    signal: AbortSignal.timeout(5000),
    cache: "no-store",
  });
  return res.ok ? ((await res.json()) as NominatimReverseResponse) : null;
}

interface BigDataCloudResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  postcode?: string;
  localityInfo?: {
    administrative?: Array<{ name?: string; order?: number; adminLevel?: number }>;
  };
}

async function bigDataCloudReverse(lat: number, lon: number): Promise<NominatimReverseResponse | null> {
  const u = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
  u.searchParams.set("latitude", String(lat));
  u.searchParams.set("longitude", String(lon));
  u.searchParams.set("localityLanguage", "en");
  const res = await fetch(u.toString(), {
    signal: AbortSignal.timeout(5000),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const d = (await res.json()) as BigDataCloudResponse;
  const adminNames = (d.localityInfo?.administrative ?? [])
    .map((a) => a.name)
    .filter((n): n is string => Boolean(n));
  const wardMatch = adminNames.find((n) => /\b(ward|zone|division|circle)\b/i.test(n));
  const city = d.city || d.locality || adminNames[adminNames.length - 1];
  const locality = d.locality || adminNames[0] || city;
  if (!city && !locality) return null;
  return {
    display_name: [wardMatch, locality, city, d.principalSubdivision, "India"]
      .filter(Boolean)
      .join(", "),
    address: {
      ward: wardMatch,
      suburb: locality,
      city,
      state: d.principalSubdivision,
      postcode: d.postcode,
      country_code: "in",
    },
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  if (!searchParams.get("lat") || !searchParams.get("lon") || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "Valid latitude and longitude parameters are required." }, { status: 400 });
  }
  try {
    const key = getServerSecret("GOOGLE_MAPS_SERVER_KEY");
    const [googleData, osmData] = await Promise.all([
      key ? googleReverse(lat, lon, key).catch(() => null) : Promise.resolve(null),
      nominatimReverse(lat, lon).catch(() => null),
    ]);

    let data: NominatimReverseResponse | null = googleData
      ? {
          display_name: googleData.display_name || osmData?.display_name,
          address: {
            ...osmData?.address,
            ...googleData.address,
            ward: osmData?.address?.ward || googleData.address?.ward,
            neighbourhood:
              osmData?.address?.neighbourhood || googleData.address?.neighbourhood,
          },
        }
      : osmData;

    if (!data) {
      data = await bigDataCloudReverse(lat, lon).catch(() => null);
    }

    if (!data) {
      return NextResponse.json(
        { error: "Unable to look up this location. Please choose your ward manually." },
        { status: 502 }
      );
    }
    return NextResponse.json({
      location: buildLocationFromNominatim(data, lat, lon),
    });
  } catch {
    return NextResponse.json({ error: "Location lookup failed. Please choose your ward manually." }, { status: 502 });
  }
}
