import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { LanguageOption, LocationInfo, ProcessedGrievance } from "@/lib/types";

const PRIMARY_MODEL = "gemini-3.8-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

interface ProcessVoiceRequestBody {
  transcript?: string;
  language?: LanguageOption;
  location?: LocationInfo;
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description:
        "Standard municipal civic issue category such as Roads & Footpaths, Streetlighting, Solid Waste & Sanitation, Water Supply, Storm Water & Drainage, Public Health, or Parks & Civic Amenities.",
    },
    department: {
      type: Type.STRING,
      description:
        "Specific local or state municipal department under the provided municipal authority. Never a central government ministry.",
    },
    ward: {
      type: Type.STRING,
      description:
        "Confirmed ward/locality name for routing, preserving the provided ward or refining from the complaint if mentioned.",
    },
    summary: {
      type: Type.STRING,
      description:
        "Clear, factual, 1-2 sentence English summary of the citizen's grievance suitable for an official municipal ticket.",
    },
    confirmationPromptInUserLanguage: {
      type: Type.STRING,
      description:
        "A polite, clear 1-2 sentence confirmation prompt written strictly in the user's chosen language and native script asking them to verify the issue summary and ward before filing.",
    },
  },
  required: [
    "category",
    "department",
    "ward",
    "summary",
    "confirmationPromptInUserLanguage",
  ],
};

function buildPrompt(
  transcript: string,
  language: LanguageOption,
  location: LocationInfo
): string {
  return [
    "You are VoiceGov, an Indian civic grievance intake and municipal routing assistant.",
    "Analyze the citizen's spoken complaint and produce structured JSON for local municipal routing.",
    "",
    "STRICT ROUTING RULES:",
    "- Route ONLY to a local/state municipal or panchayat department under the detected local authority below. NEVER route to any Central Government ministry or national portal.",
    `- Detected Local Authority: ${location.authority} (${location.authorityLevel})`,
    `- Detected City/Area: ${location.city}, ${location.state}`,
    `- Detected Ward/Locality: ${location.ward}`,
    `- Citizen Preferred Language: ${language.englishName} (${language.nativeName}, code: ${language.code})`,
    "",
    "OUTPUT REQUIREMENTS:",
    "1. category: Concise municipal grievance category.",
    `2. department: Specific department within ${location.authorityShort} (e.g., "Electrical / Streetlighting Division — ${location.authorityShort}").`,
    `3. ward: Confirm "${location.ward}" (include specific street/landmark from transcript if helpful).`,
    "4. summary: Clear, factual English summary (1-2 sentences) capturing exact issue, duration, and location cues.",
    `5. confirmationPromptInUserLanguage: Write strictly in ${language.englishName} (${language.nativeName}) using its authentic native script, summarizing the issue and ward and asking the citizen to confirm before submitting.`,
    "",
    `Citizen Complaint Transcript:\n"""${transcript}"""`,
  ].join("\n");
}

async function generateWithModel(
  ai: GoogleGenAI,
  model: string,
  prompt: string
): Promise<Omit<ProcessedGrievance, "modelUsed">> {
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      temperature: 0.2,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error(`Empty response returned by ${model}`);
  }

  const parsed = JSON.parse(rawText) as Partial<Omit<ProcessedGrievance, "modelUsed">>;

  if (
    !parsed.category ||
    !parsed.department ||
    !parsed.ward ||
    !parsed.summary ||
    !parsed.confirmationPromptInUserLanguage
  ) {
    throw new Error(`Incomplete structured JSON from ${model}`);
  }

  return {
    category: parsed.category.trim(),
    department: parsed.department.trim(),
    ward: parsed.ward.trim(),
    summary: parsed.summary.trim(),
    confirmationPromptInUserLanguage:
      parsed.confirmationPromptInUserLanguage.trim(),
  };
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Server configuration error: GEMINI_API_KEY is missing. Set it in .env.local or environment variables.",
      },
      { status: 500 }
    );
  }

  let body: ProcessVoiceRequestBody;
  try {
    body = (await request.json()) as ProcessVoiceRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const transcript = body.transcript?.trim() ?? "";
  const language = body.language;
  const location = body.location;

  if (transcript.length < 5) {
    return NextResponse.json(
      { error: "Please provide a spoken or typed complaint (at least 5 characters)." },
      { status: 400 }
    );
  }

  if (!language?.code || !language?.englishName || !language?.nativeName) {
    return NextResponse.json(
      { error: "Valid language selection is required." },
      { status: 400 }
    );
  }

  if (!location?.city || !location?.ward || !location?.authority) {
    return NextResponse.json(
      { error: "Valid city, ward, and local municipal authority are required." },
      { status: 400 }
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildPrompt(transcript, language, location);

  try {
    const result = await generateWithModel(ai, PRIMARY_MODEL, prompt);
    return NextResponse.json({
      grievance: { ...result, modelUsed: PRIMARY_MODEL },
    });
  } catch (primaryError) {
    console.warn(
      `[VoiceGov] Primary model ${PRIMARY_MODEL} failed, falling back to ${FALLBACK_MODEL}:`,
      primaryError
    );

    try {
      const fallbackResult = await generateWithModel(ai, FALLBACK_MODEL, prompt);
      return NextResponse.json({
        grievance: { ...fallbackResult, modelUsed: FALLBACK_MODEL },
      });
    } catch (fallbackError) {
      console.error(
        `[VoiceGov] Fallback model ${FALLBACK_MODEL} also failed:`,
        fallbackError
      );
      return NextResponse.json(
        {
          error:
            "Unable to process the grievance with Gemini right now. Please verify GEMINI_API_KEY and try again.",
        },
        { status: 502 }
      );
    }
  }
}
