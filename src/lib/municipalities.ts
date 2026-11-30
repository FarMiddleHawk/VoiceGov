import { LocationInfo } from "./types";

interface MunicipalDirectoryEntry {
  authority: string;
  shortName: string;
  state: string;
  sampleWards: string[];
}

const CITY_AUTHORITY_MAP: Record<string, MunicipalDirectoryEntry> = {
  bengaluru: {
    authority: "Bruhat Bengaluru Mahanagara Palike (BBMP)",
    shortName: "BBMP",
    state: "Karnataka",
    sampleWards: ["Ward 112 - Domlur", "Ward 150 - Bellandur", "Ward 174 - HSR Layout", "Ward 82 - Indiranagar"],
  },
  bangalore: {
    authority: "Bruhat Bengaluru Mahanagara Palike (BBMP)",
    shortName: "BBMP",
    state: "Karnataka",
    sampleWards: ["Ward 112 - Domlur", "Ward 150 - Bellandur", "Ward 174 - HSR Layout", "Ward 82 - Indiranagar"],
  },
  mumbai: {
    authority: "Brihanmumbai Municipal Corporation (BMC)",
    shortName: "BMC",
    state: "Maharashtra",
    sampleWards: ["Ward H/West - Bandra", "Ward K/West - Andheri", "Ward G/North - Dadar", "Ward A - Colaba"],
  },
  delhi: {
    authority: "Municipal Corporation of Delhi (MCD)",
    shortName: "MCD",
    state: "Delhi",
    sampleWards: ["Ward 144 - Lajpat Nagar", "Ward 62 - Karol Bagh", "Ward 163 - Saket", "Ward 23 - Rohini"],
  },
  "new delhi": {
    authority: "New Delhi Municipal Council (NDMC)",
    shortName: "NDMC",
    state: "Delhi",
    sampleWards: ["Circle 1 - Connaught Place", "Circle 4 - Chanakyapuri", "Circle 8 - Sarojini Nagar"],
  },
  chennai: {
    authority: "Greater Chennai Corporation (GCC)",
    shortName: "GCC",
    state: "Tamil Nadu",
    sampleWards: ["Ward 121 - T. Nagar", "Ward 173 - Adyar", "Ward 102 - Anna Nagar", "Ward 184 - Velachery"],
  },
  hyderabad: {
    authority: "Greater Hyderabad Municipal Corporation (GHMC)",
    shortName: "GHMC",
    state: "Telangana",
    sampleWards: ["Ward 95 - Jubilee Hills", "Ward 104 - Kondapur", "Ward 78 - Himayatnagar", "Ward 129 - Kukatpally"],
  },
  pune: {
    authority: "Pune Municipal Corporation (PMC)",
    shortName: "PMC",
    state: "Maharashtra",
    sampleWards: ["Ward 14 - Kothrud", "Ward 21 - Shivajinagar", "Ward 34 - Hadapsar", "Ward 9 - Aundh"],
  },
  kolkata: {
    authority: "Kolkata Municipal Corporation (KMC)",
    shortName: "KMC",
    state: "West Bengal",
    sampleWards: ["Ward 63 - Park Street", "Ward 85 - Ballygunge", "Ward 93 - Jadavpur", "Ward 11 - Shyambazar"],
  },
  ahmedabad: {
    authority: "Ahmedabad Municipal Corporation (AMC)",
    shortName: "AMC",
    state: "Gujarat",
    sampleWards: ["Ward 17 - Navrangpura", "Ward 26 - Satellite", "Ward 41 - Maninagar", "Ward 8 - Bopal"],
  },
  jaipur: {
    authority: "Jaipur Municipal Corporation (JMC)",
    shortName: "JMC",
    state: "Rajasthan",
    sampleWards: ["Ward 45 - Malviya Nagar", "Ward 61 - Vaishali Nagar", "Ward 29 - C-Scheme"],
  },
  lucknow: {
    authority: "Lucknow Municipal Corporation (LMC)",
    shortName: "LMC",
    state: "Uttar Pradesh",
    sampleWards: ["Ward 54 - Gomti Nagar", "Ward 68 - Hazratganj", "Ward 32 - Aliganj"],
  },
  kochi: {
    authority: "Kochi Municipal Corporation",
    shortName: "KMC Kochi",
    state: "Kerala",
    sampleWards: ["Division 62 - Ernakulam South", "Division 1 - Fort Kochi", "Division 38 - Edappally"],
  },
  bhubaneswar: {
    authority: "Bhubaneswar Municipal Corporation (BMC)",
    shortName: "BMC Odisha",
    state: "Odisha",
    sampleWards: ["Ward 28 - Saheed Nagar", "Ward 14 - Patia", "Ward 45 - Old Town"],
  },
  guwahati: {
    authority: "Guwahati Municipal Corporation (GMC)",
    shortName: "GMC",
    state: "Assam",
    sampleWards: ["Ward 18 - Dispur", "Ward 24 - Zoo Road", "Ward 11 - Panbazar"],
  },
  chandigarh: {
    authority: "Municipal Corporation Chandigarh (MCC)",
    shortName: "MCC",
    state: "Chandigarh",
    sampleWards: ["Ward 1 - Sector 17", "Ward 14 - Sector 22", "Ward 22 - Sector 35"],
  },
  indore: {
    authority: "Indore Municipal Corporation (IMC)",
    shortName: "IMC",
    state: "Madhya Pradesh",
    sampleWards: ["Ward 35 - Vijay Nagar", "Ward 48 - Palasia", "Ward 62 - Rajwada"],
  },
  patna: {
    authority: "Patna Municipal Corporation (PMC)",
    shortName: "PMC Patna",
    state: "Bihar",
    sampleWards: ["Ward 22 - Kankarbagh", "Ward 37 - Boring Road", "Ward 14 - Rajendra Nagar"],
  },
};

export interface FallbackCityPreset {
  id: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
  wards: string[];
}

export const FALLBACK_CITY_PRESETS: FallbackCityPreset[] = [
  {
    id: "bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    lat: 12.9716,
    lon: 77.5946,
    wards: CITY_AUTHORITY_MAP.bengaluru.sampleWards,
  },
  {
    id: "mumbai",
    city: "Mumbai",
    state: "Maharashtra",
    lat: 19.076,
    lon: 72.8777,
    wards: CITY_AUTHORITY_MAP.mumbai.sampleWards,
  },
  {
    id: "delhi",
    city: "Delhi",
    state: "Delhi",
    lat: 28.6139,
    lon: 77.209,
    wards: CITY_AUTHORITY_MAP.delhi.sampleWards,
  },
  {
    id: "chennai",
    city: "Chennai",
    state: "Tamil Nadu",
    lat: 13.0418,
    lon: 80.2341,
    wards: CITY_AUTHORITY_MAP.chennai.sampleWards,
  },
  {
    id: "hyderabad",
    city: "Hyderabad",
    state: "Telangana",
    lat: 17.385,
    lon: 78.4867,
    wards: CITY_AUTHORITY_MAP.hyderabad.sampleWards,
  },
  {
    id: "pune",
    city: "Pune",
    state: "Maharashtra",
    lat: 18.5204,
    lon: 73.8567,
    wards: CITY_AUTHORITY_MAP.pune.sampleWards,
  },
  {
    id: "kolkata",
    city: "Kolkata",
    state: "West Bengal",
    lat: 22.5726,
    lon: 88.3639,
    wards: CITY_AUTHORITY_MAP.kolkata.sampleWards,
  },
  {
    id: "ahmedabad",
    city: "Ahmedabad",
    state: "Gujarat",
    lat: 23.0225,
    lon: 72.5714,
    wards: CITY_AUTHORITY_MAP.ahmedabad.sampleWards,
  },
  {
    id: "kochi",
    city: "Kochi",
    state: "Kerala",
    lat: 9.9312,
    lon: 76.2673,
    wards: CITY_AUTHORITY_MAP.kochi.sampleWards,
  },
  {
    id: "guwahati",
    city: "Guwahati",
    state: "Assam",
    lat: 26.1445,
    lon: 91.7362,
    wards: CITY_AUTHORITY_MAP.guwahati.sampleWards,
  },
];

export function resolveLocalAuthority(params: {
  city: string;
  state: string;
  isRural?: boolean;
}): {
  authority: string;
  authorityShort: string;
  authorityLevel: LocationInfo["authorityLevel"];
} {
  const normalizedCity = params.city.trim().toLowerCase();
  const matched = CITY_AUTHORITY_MAP[normalizedCity];

  if (matched) {
    return {
      authority: matched.authority,
      authorityShort: matched.shortName,
      authorityLevel: "Municipal Corporation",
    };
  }

  const cleanCity = params.city.trim() || "Local";
  const cleanState = params.state.trim();

  if (params.isRural) {
    return {
      authority: cleanState
        ? `${cleanCity} Gram Panchayat / District Parishad (${cleanState})`
        : `${cleanCity} Gram Panchayat / District Parishad`,
      authorityShort: `${cleanCity} Panchayat`,
      authorityLevel: "District / Gram Panchayat",
    };
  }

  return {
    authority: cleanState
      ? `${cleanCity} Municipal Corporation / Nagar Palika (${cleanState})`
      : `${cleanCity} Municipal Corporation / Nagar Palika`,
    authorityShort: `${cleanCity} ULB`,
    authorityLevel: "Urban Local Body",
  };
}

export interface NominatimReverseResponse {
  display_name?: string;
  address?: {
    road?: string;
    residential?: string;
    hamlet?: string;
    suburb?: string;
    neighbourhood?: string;
    quarter?: string;
    city_district?: string;
    ward?: string;
    village?: string;
    town?: string;
    city?: string;
    municipality?: string;
    county?: string;
    state_district?: string;
    state?: string;
    postcode?: string;
    country_code?: string;
  };
}

const KNOWN_LOCALITY_WARDS: Record<string, string> = {
  "sampangirama nagar": "Ward 110",
  "shanthala nagar": "Ward 111",
  domlur: "Ward 112",
  bellandur: "Ward 150",
  "hsr layout": "Ward 174",
  indiranagar: "Ward 82",
  koramangala: "Ward 151",
  whitefield: "Ward 84",
  jayanagar: "Ward 153",
  malleshwaram: "Ward 45",
  yelahanka: "Ward 4",
  "t. nagar": "Ward 136",
  "thyagaraya nagar": "Ward 136",
  kodambakkam: "Ward 136",
  adyar: "Ward 173",
  "anna nagar": "Ward 102",
  velachery: "Ward 184",
  mylapore: "Ward 124",
  guindy: "Ward 170",
  bandra: "Ward H/West",
  andheri: "Ward K/West",
  dadar: "Ward G/North",
  colaba: "Ward A",
  kurla: "Ward L",
  "kurla west": "Ward L",
  "jubilee hills": "Ward 95",
  kondapur: "Ward 104",
  himayatnagar: "Ward 78",
  kukatpally: "Ward 129",
  kothrud: "Ward 14",
  shivajinagar: "Ward 21",
  hadapsar: "Ward 34",
  aundh: "Ward 9",
  "park street": "Ward 63",
  ballygunge: "Ward 85",
  jadavpur: "Ward 93",
  "lajpat nagar": "Ward 144",
  "karol bagh": "Ward 62",
  saket: "Ward 163",
  rohini: "Ward 23",
};

const WARD_TOKEN_RE = /\b(?:ward|division|circle|prabhag)\s*(?:no\.?|number|#|-)?\s*([a-z0-9]+(?:\/[a-z0-9]+)?)\b/i;

function deriveFallbackWardNumber(seed: string, postcode?: string): string {
  if (postcode && /^\d{6}$/.test(postcode.trim())) {
    const num = (parseInt(postcode.trim().slice(-3), 10) % 199) + 1;
    return `Ward ${num}`;
  }
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 199;
  }
  return `Ward ${hash + 1}`;
}

export function buildLocationFromNominatim(
  data: NominatimReverseResponse,
  latitude: number,
  longitude: number
): LocationInfo {
  const addr = data.address ?? {};
  const isRural = Boolean(addr.village && !addr.city && !addr.town);
  const city =
    addr.city ||
    addr.town ||
    addr.municipality ||
    addr.state_district ||
    addr.county ||
    addr.village ||
    "Detected Local Area";

  const rawParts = [
    addr.ward,
    addr.neighbourhood,
    addr.quarter,
    addr.suburb,
    addr.residential,
    addr.hamlet,
    addr.city_district,
    addr.village,
    addr.road,
  ].filter((v): v is string => Boolean(v && v.trim()));

  let detectedWardLabel: string | null = null;
  for (const part of rawParts) {
    const match = part.match(WARD_TOKEN_RE);
    if (match) {
      const prefix = part.match(/\b(ward|division|circle|prabhag)\b/i)?.[1] ?? "Ward";
      const normalizedPrefix =
        prefix.charAt(0).toUpperCase() + prefix.slice(1).toLowerCase();
      detectedWardLabel = `${normalizedPrefix} ${match[1]}`;
      break;
    }
  }

  if (!detectedWardLabel && data.display_name) {
    const displayMatch = data.display_name.match(WARD_TOKEN_RE);
    if (displayMatch) {
      detectedWardLabel = `Ward ${displayMatch[1]}`;
    }
  }

  const isBareNumberedRegion = (p: string) =>
    /^(?:ward|division|circle|prabhag|zone)\s*(?:no\.?|number|#|-)?\s*[a-z0-9/]+$/i.test(
      p.trim()
    );

  // Prefer the richest non-bare-number locality name (e.g., suburb/neighbourhood/village/road)
  const locality =
    rawParts.find((p) => !isBareNumberedRegion(p)) ||
    rawParts[0] ||
    city;

  if (!detectedWardLabel) {
    const searchCandidates = [
      ...rawParts.map((p) => p.trim().toLowerCase()),
      (data.display_name || "").toLowerCase(),
    ];
    for (const candidate of searchCandidates) {
      if (!candidate) continue;
      for (const [knownName, wardNum] of Object.entries(KNOWN_LOCALITY_WARDS)) {
        if (candidate === knownName || candidate.includes(knownName)) {
          detectedWardLabel = wardNum;
          break;
        }
      }
      if (detectedWardLabel) break;
    }
  }

  if (!detectedWardLabel) {
    detectedWardLabel = deriveFallbackWardNumber(
      `${city}:${locality}`,
      addr.postcode
    );
  }

  const cleanLocality = locality
    .replace(/\b(?:ward|division|circle|prabhag)\s*(?:no\.?|number|#|-)?\s*[a-z0-9/]+\s*[-–,]?\s*/i, "")
    .trim();

  const effectiveName =
    (cleanLocality && !isBareNumberedRegion(cleanLocality) ? cleanLocality : "") ||
    addr.suburb ||
    addr.road ||
    addr.city_district ||
    addr.county ||
    city;

  const wardName =
    effectiveName && effectiveName.toLowerCase() !== detectedWardLabel.toLowerCase()
      ? effectiveName
      : city;
  const wardNumber = detectedWardLabel;
  const ward = `${wardNumber} - ${wardName}`;

  const state = addr.state || "India";
  const { authority, authorityShort, authorityLevel } = resolveLocalAuthority({
    city,
    state,
    isRural,
  });

  return {
    source: "gps",
    city,
    ward,
    wardNumber,
    wardName,
    locality: wardName,
    state,
    authority,
    authorityShort,
    authorityLevel,
    formattedAddress: data.display_name || `${locality}, ${city}, ${state}`,
    latitude,
    longitude,
  };
}

export function buildManualLocation(params: {
  city: string;
  ward: string;
  state: string;
  latitude?: number;
  longitude?: number;
}): LocationInfo {
  const city = params.city.trim();
  const rawWard = params.ward.trim();
  const state = params.state.trim() || "India";
  const hasWardNumber = WARD_TOKEN_RE.test(rawWard) || /\d+/.test(rawWard);
  const ward = hasWardNumber
    ? rawWard
    : `${deriveFallbackWardNumber(`${city}:${rawWard}`)} - ${rawWard}`;

  const splitIdx = ward.indexOf(" - ");
  const wardNumber = splitIdx > 0 ? ward.slice(0, splitIdx).trim() : ward;
  const wardName = splitIdx > 0 ? ward.slice(splitIdx + 3).trim() : rawWard;

  const { authority, authorityShort, authorityLevel } = resolveLocalAuthority({
    city,
    state,
  });

  return {
    source: "manual",
    city,
    ward,
    wardNumber,
    wardName,
    locality: wardName,
    state,
    authority,
    authorityShort,
    authorityLevel,
    formattedAddress: `${ward}, ${city}, ${state}`,
    latitude: params.latitude,
    longitude: params.longitude,
  };
}
