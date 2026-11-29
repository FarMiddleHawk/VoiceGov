import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { getServerSecret } from "@/lib/server-env";
import { LanguageOption, LocationInfo, ProcessedGrievance } from "@/lib/types";

const PRIMARY_MODEL = "gemini-3.8-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const PRIMARY_TIMEOUT_MS = 5500;
const FALLBACK_TIMEOUT_MS = 12000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${ms}ms`));
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

interface ProcessVoiceRequestBody {
  mode?: "analyze" | "transcribe";
  transcript?: string;
  audioBase64?: string;
  audioMimeType?: string;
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
    categoryInUserLanguage: {
      type: Type.STRING,
      description:
        "The same municipal grievance category translated into the user's chosen language and native script (or English if English is chosen).",
    },
    departmentInUserLanguage: {
      type: Type.STRING,
      description:
        "The municipal department name translated/explained in the user's chosen language and native script (or English if English is chosen).",
    },
    summaryInUserLanguage: {
      type: Type.STRING,
      description:
        "Clear 1-2 sentence summary of the grievance written strictly in the user's chosen language and native script.",
    },
  },
  required: [
    "category",
    "department",
    "ward",
    "summary",
    "confirmationPromptInUserLanguage",
    "categoryInUserLanguage",
    "departmentInUserLanguage",
    "summaryInUserLanguage",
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
    `6. categoryInUserLanguage, departmentInUserLanguage, summaryInUserLanguage: Write strictly in ${language.englishName} (${language.nativeName}) using its authentic native script so the citizen sees the entire UI in their chosen language.`,
    "",
    `Citizen Complaint Transcript:\n"""${transcript}"""`,
  ].join("\n");
}

async function generateWithModel(
  ai: GoogleGenAI,
  model: string,
  prompt: string,
  timeoutMs: number
): Promise<Omit<ProcessedGrievance, "modelUsed">> {
  const response = await withTimeout(
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
    timeoutMs,
    model
  );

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
    categoryInUserLanguage: parsed.categoryInUserLanguage?.trim() || parsed.category.trim(),
    departmentInUserLanguage: parsed.departmentInUserLanguage?.trim() || parsed.department.trim(),
    summaryInUserLanguage: parsed.summaryInUserLanguage?.trim() || parsed.summary.trim(),
  };
}

async function transcribeAudioWithModel(
  ai: GoogleGenAI,
  model: string,
  audioBase64: string,
  audioMimeType: string,
  language: LanguageOption,
  timeoutMs: number
): Promise<string> {
  const response = await withTimeout(
    ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: audioMimeType,
                data: audioBase64,
              },
            },
            {
              text: `Transcribe this spoken civic grievance accurately in ${language.englishName} (${language.nativeName}) using its authentic script. Return ONLY the verbatim transcript text with no commentary or quotes.`,
            },
          ],
        },
      ],
      config: {
        temperature: 0.2,
      },
    }),
    timeoutMs,
    model
  );

  const text = response.text?.trim() ?? "";
  if (!text) {
    throw new Error(`Empty transcription returned by ${model}`);
  }
  return text;
}

export async function POST(request: NextRequest) {
  const apiKey = getServerSecret("GEMINI_API_KEY");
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

  const language = body.language;
  if (!language?.code || !language?.englishName || !language?.nativeName) {
    return NextResponse.json(
      { error: "Valid language selection is required." },
      { status: 400 }
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  if (body.mode === "transcribe") {
    const audioBase64 = body.audioBase64?.trim() ?? "";
    const audioMimeType = body.audioMimeType?.trim() || "audio/webm";
    if (!audioBase64) {
      return NextResponse.json(
        { error: "Audio data is required for transcription." },
        { status: 400 }
      );
    }

    try {
      const transcriptText = await transcribeAudioWithModel(
        ai,
        FALLBACK_MODEL,
        audioBase64,
        audioMimeType,
        language,
        FALLBACK_TIMEOUT_MS
      );
      return NextResponse.json({
        transcript: transcriptText,
        modelUsed: FALLBACK_MODEL,
      });
    } catch (fastErr) {
      console.warn(
        `[VoiceGov] Fast audio transcription ${FALLBACK_MODEL} failed, trying ${PRIMARY_MODEL}:`,
        fastErr
      );
      try {
        const primaryText = await transcribeAudioWithModel(
          ai,
          PRIMARY_MODEL,
          audioBase64,
          audioMimeType,
          language,
          PRIMARY_TIMEOUT_MS
        );
        return NextResponse.json({
          transcript: primaryText,
          modelUsed: PRIMARY_MODEL,
        });
      } catch (primaryErr) {
        console.error(
          `[VoiceGov] Audio transcription ${PRIMARY_MODEL} also failed:`,
          primaryErr
        );
        return NextResponse.json(
          {
            error:
              "Could not transcribe audio right now. Please type your complaint or load a sample below.",
          },
          { status: 502 }
        );
      }
    }
  }

  const transcript = body.transcript?.trim() ?? "";
  const location = body.location;

  if (transcript.length < 5) {
    return NextResponse.json(
      { error: "Please provide a spoken or typed complaint (at least 5 characters)." },
      { status: 400 }
    );
  }

  if (!location?.city || !location?.ward || !location?.authority) {
    return NextResponse.json(
      { error: "Valid city, ward, and local municipal authority are required." },
      { status: 400 }
    );
  }

  const prompt = buildPrompt(transcript, language, location);

  try {
    const result = await generateWithModel(ai, PRIMARY_MODEL, prompt, PRIMARY_TIMEOUT_MS);
    return NextResponse.json({
      grievance: { ...result, modelUsed: PRIMARY_MODEL },
    });
  } catch (primaryError) {
    console.warn(
      `[VoiceGov] Primary model ${PRIMARY_MODEL} failed, falling back to ${FALLBACK_MODEL}:`,
      primaryError
    );

    try {
      const fallbackResult = await generateWithModel(ai, FALLBACK_MODEL, prompt, FALLBACK_TIMEOUT_MS);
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
