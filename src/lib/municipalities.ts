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
    sampleWards: ["Navrangpura Ward", "Satellite Ward", "Maninagar Ward", "Bopal Ward"],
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
    sampleWards: ["Gomti Nagar Ward", "Hazratganj Ward", "Aliganj Ward"],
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
  wards: string[];
}

export const FALLBACK_CITY_PRESETS: FallbackCityPreset[] = [
  {
    id: "bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    wards: CITY_AUTHORITY_MAP.bengaluru.sampleWards,
  },
  {
    id: "mumbai",
    city: "Mumbai",
    state: "Maharashtra",
    wards: CITY_AUTHORITY_MAP.mumbai.sampleWards,
  },
  {
    id: "delhi",
    city: "Delhi",
    state: "Delhi",
    wards: CITY_AUTHORITY_MAP.delhi.sampleWards,
  },
  {
    id: "chennai",
    city: "Chennai",
    state: "Tamil Nadu",
    wards: CITY_AUTHORITY_MAP.chennai.sampleWards,
  },
  {
    id: "hyderabad",
    city: "Hyderabad",
    state: "Telangana",
    wards: CITY_AUTHORITY_MAP.hyderabad.sampleWards,
  },
  {
    id: "pune",
    city: "Pune",
    state: "Maharashtra",
    wards: CITY_AUTHORITY_MAP.pune.sampleWards,
  },
  {
    id: "kolkata",
    city: "Kolkata",
    state: "West Bengal",
    wards: CITY_AUTHORITY_MAP.kolkata.sampleWards,
  },
  {
    id: "ahmedabad",
    city: "Ahmedabad",
    state: "Gujarat",
    wards: CITY_AUTHORITY_MAP.ahmedabad.sampleWards,
  },
  {
    id: "kochi",
    city: "Kochi",
    state: "Kerala",
    wards: CITY_AUTHORITY_MAP.kochi.sampleWards,
  },
  {
    id: "guwahati",
    city: "Guwahati",
    state: "Assam",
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

  const locality =
    addr.ward ||
    addr.suburb ||
    addr.neighbourhood ||
    addr.quarter ||
    addr.city_district ||
    addr.village ||
    city;

  const ward = addr.ward
    ? addr.ward
    : locality !== city
      ? `${locality} Ward / Zone`
      : `${city} Central Ward`;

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
    locality,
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
}): LocationInfo {
  const city = params.city.trim();
  const ward = params.ward.trim();
  const state = params.state.trim() || "India";
  const { authority, authorityShort, authorityLevel } = resolveLocalAuthority({
    city,
    state,
  });

  return {
    source: "manual",
    city,
    ward,
    locality: ward,
    state,
    authority,
    authorityShort,
    authorityLevel,
    formattedAddress: `${ward}, ${city}, ${state}`,
  };
}
