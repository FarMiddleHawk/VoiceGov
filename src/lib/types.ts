export interface LanguageOption {
  code: string;
  iso639: string;
  speechLocale: string;
  englishName: string;
  nativeName: string;
  sampleComplaint: string;
  dir?: "ltr" | "rtl";
}

export interface LocationInfo {
  source: "gps" | "manual";
  city: string;
  ward: string;
  wardNumber?: string;
  wardName?: string;
  locality: string;
  state: string;
  authority: string;
  authorityShort: string;
  authorityLevel: "Municipal Corporation" | "Urban Local Body" | "District / Gram Panchayat";
  formattedAddress: string;
  latitude?: number;
  longitude?: number;
}

export interface GrievanceIssueItem {
  category: string;
  department: string;
  summary: string;
  categoryInUserLanguage?: string;
  departmentInUserLanguage?: string;
  summaryInUserLanguage?: string;
}

export interface ProcessedGrievance {
  category: string;
  department: string;
  ward: string;
  summary: string;
  confirmationPromptInUserLanguage: string;
  categoryInUserLanguage?: string;
  departmentInUserLanguage?: string;
  summaryInUserLanguage?: string;
  issues?: GrievanceIssueItem[];
  modelUsed: string;
}

export interface GrievanceTicket {
  ticketId: string;
  createdAtIso: string;
  language: LanguageOption;
  location: LocationInfo;
  transcript: string;
  grievance: ProcessedGrievance;
  slaTarget: string;
}
