import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/server-env";
import { LanguageOption, LocationInfo, ProcessedGrievance } from "@/lib/types";

const PRIMARY_MODEL = "gemini-3.8-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const PRIMARY_TIMEOUT_MS = 5500;
const FALLBACK_TIMEOUT_MS = 12000;

interface ProcessVoiceRequestBody {
  mode?: "analyze" | "transcribe" | "edit-transcript" | "edit-grievance";
  transcript?: string;
  previousTranscript?: string;
  editInstruction?: string;
  currentGrievance?: ProcessedGrievance;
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

function isModelOverloadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /503|timed out|high demand|overloaded|unavailable/i.test(msg);
}

function buildAnalyzePrompt(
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
    `3. ward: Confirm "${location.ward}" preserving BOTH the ward number and ward/locality name (never drop the ward number).`,
    "4. summary: Clear, factual English summary (1-2 sentences) capturing exact issue, duration, and location cues.",
    `5. confirmationPromptInUserLanguage: Write strictly in ${language.englishName} (${language.nativeName}) using its authentic native script, summarizing the issue and ward and asking the citizen to confirm before submitting.`,
    `6. categoryInUserLanguage, departmentInUserLanguage, summaryInUserLanguage: Write strictly in ${language.englishName} (${language.nativeName}) using its authentic native script so the citizen sees the entire UI in their chosen language.`,
    "",
    `Citizen Complaint Transcript:\n"""${transcript}"""`,
  ].join("\n");
}

function buildEditGrievancePrompt(
  current: ProcessedGrievance,
  language: LanguageOption,
  location: LocationInfo,
  editInstruction?: string
): string {
  return [
    "You are VoiceGov, a hands-free voice-first Indian civic grievance assistant.",
    "The citizen is reviewing their structured grievance and spoke an edit/correction.",
    "Apply ONLY what the citizen asked to change while keeping all unchanged fields intact and routing strictly to the local/state municipal authority (never Central Govt).",
    "",
    `Local Authority: ${location.authority} (${location.authorityLevel})`,
    `City/State: ${location.city}, ${location.state}`,
    `Preferred Language: ${language.englishName} (${language.nativeName}, code: ${language.code})`,
    "",
    `Current Structured Grievance JSON:\n${JSON.stringify({
      category: current.category,
      department: current.department,
      ward: current.ward,
      summary: current.summary,
      confirmationPromptInUserLanguage: current.confirmationPromptInUserLanguage,
      categoryInUserLanguage: current.categoryInUserLanguage,
      departmentInUserLanguage: current.departmentInUserLanguage,
      summaryInUserLanguage: current.summaryInUserLanguage,
    })}`,
    "",
    editInstruction
      ? `Citizen's Spoken Edit Instruction:\n"""${editInstruction}"""`
      : "Listen to the citizen's attached audio edit instruction and update the grievance JSON accordingly.",
  ].join("\n");
}

function buildEditTranscriptPrompt(
  previousTranscript: string,
  language: LanguageOption,
  editInstruction?: string
): string {
  return [
    `You are editing a citizen's civic complaint written in ${language.englishName} (${language.nativeName}).`,
    "Apply the citizen's spoken edit instruction to the existing complaint (modify, add, correct, or replace as requested).",
    `Return ONLY the complete updated complaint text in ${language.englishName} (${language.nativeName}) using its authentic script, with no quotes or commentary.`,
    "",
    `Existing Complaint:\n"""${previousTranscript}"""`,
    "",
    editInstruction
      ? `Spoken Edit Instruction:\n"""${editInstruction}"""`
      : "Listen to the attached audio edit instruction and return the updated complaint text.",
  ].join("\n");
}

function parseGrievanceResponse(rawText: string, model: string): Omit<ProcessedGrievance, "modelUsed"> {
  const cleaned = rawText.trim();
  if (!cleaned) {
    throw new Error(`Empty response returned by ${model}`);
  }
  const parsed = JSON.parse(cleaned) as Partial<Omit<ProcessedGrievance, "modelUsed">>;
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
    confirmationPromptInUserLanguage: parsed.confirmationPromptInUserLanguage.trim(),
    categoryInUserLanguage: parsed.categoryInUserLanguage?.trim() || parsed.category.trim(),
    departmentInUserLanguage: parsed.departmentInUserLanguage?.trim() || parsed.department.trim(),
    summaryInUserLanguage: parsed.summaryInUserLanguage?.trim() || parsed.summary.trim(),
  };
}

/**
 * Rotates across all configured API keys and primary/fallback models so quota-exhausted
 * keys automatically fail over to backup keys.
 */
async function executeWithKeyAndModelFallback<T>(params: {
  apiKeys: string[];
  modelsOrder: Array<{ model: string; timeoutMs: number }>;
  run: (ai: GoogleGenAI, model: string, timeoutMs: number) => Promise<T>;
}): Promise<{ data: T; modelUsed: string; keyIndex: number }> {
  let primaryGloballyOverloaded = false;
  let lastError: unknown = null;

  for (let i = 0; i < params.apiKeys.length; i += 1) {
    const ai = new GoogleGenAI({ apiKey: params.apiKeys[i] });

    for (const entry of params.modelsOrder) {
      if (primaryGloballyOverloaded && entry.model === PRIMARY_MODEL && params.modelsOrder.length > 1) {
        continue;
      }
      try {
        const data = await params.run(ai, entry.model, entry.timeoutMs);
        return { data, modelUsed: entry.model, keyIndex: i };
      } catch (err) {
        lastError = err;
        console.warn(
          `[VoiceGov] Key #${i + 1} model ${entry.model} failed:`,
          err instanceof Error ? err.message : err
        );
        if (entry.model === PRIMARY_MODEL && isModelOverloadError(err)) {
          primaryGloballyOverloaded = true;
        }
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All configured Gemini API keys and models failed.");
}

export async function POST(request: NextRequest) {
  const apiKeys = getGeminiApiKeys();
  if (apiKeys.length === 0) {
    return NextResponse.json(
      {
        error:
          "Server configuration error: GEMINI_API_KEY is missing. Set GEMINI_API_KEY (and optional GEMINI_API_KEY_2, GEMINI_API_KEY_3) in .env.local or Render Environment Variables.",
      },
      { status: 500 }
    );
  }

  let body: ProcessVoiceRequestBody;
  try {
    body = (await request.json()) as ProcessVoiceRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const language = body.language;
  if (!language?.code || !language?.englishName || !language?.nativeName) {
    return NextResponse.json({ error: "Valid language selection is required." }, { status: 400 });
  }

  // 1. Audio transcription mode (fast model first)
  if (body.mode === "transcribe") {
    const audioBase64 = body.audioBase64?.trim() ?? "";
    const audioMimeType = body.audioMimeType?.trim() || "audio/webm";
    if (!audioBase64) {
      return NextResponse.json({ error: "Audio data is required for transcription." }, { status: 400 });
    }

    try {
      const { data, modelUsed } = await executeWithKeyAndModelFallback({
        apiKeys,
        modelsOrder: [
          { model: FALLBACK_MODEL, timeoutMs: FALLBACK_TIMEOUT_MS },
          { model: PRIMARY_MODEL, timeoutMs: PRIMARY_TIMEOUT_MS },
        ],
        run: async (ai, model, timeoutMs) => {
          const response = await withTimeout(
            ai.models.generateContent({
              model,
              contents: [
                {
                  role: "user",
                  parts: [
                    { inlineData: { mimeType: audioMimeType, data: audioBase64 } },
                    {
                      text: `Transcribe this spoken civic grievance accurately in ${language.englishName} (${language.nativeName}) using its authentic script. Return ONLY the verbatim transcript text with no commentary or quotes.`,
                    },
                  ],
                },
              ],
              config: { temperature: 0.2 },
            }),
            timeoutMs,
            model
          );
          const text = response.text?.trim() ?? "";
          if (!text) throw new Error(`Empty transcription returned by ${model}`);
          return text;
        },
      });
      return NextResponse.json({ transcript: data, modelUsed });
    } catch {
      return NextResponse.json(
        { error: "Could not transcribe audio right now. Please try speaking again or load a sample." },
        { status: 502 }
      );
    }
  }

  // 2. Voice-only transcript edit mode
  if (body.mode === "edit-transcript") {
    const previousTranscript = body.previousTranscript?.trim() ?? "";
    const editInstruction = body.editInstruction?.trim() ?? "";
    const audioBase64 = body.audioBase64?.trim() ?? "";
    const audioMimeType = body.audioMimeType?.trim() || "audio/webm";

    if (!previousTranscript || (!editInstruction && !audioBase64)) {
      return NextResponse.json(
        { error: "Existing complaint and spoken edit instruction are required." },
        { status: 400 }
      );
    }

    try {
      const prompt = buildEditTranscriptPrompt(previousTranscript, language, editInstruction || undefined);
      const { data, modelUsed } = await executeWithKeyAndModelFallback({
        apiKeys,
        modelsOrder: [
          { model: FALLBACK_MODEL, timeoutMs: FALLBACK_TIMEOUT_MS },
          { model: PRIMARY_MODEL, timeoutMs: PRIMARY_TIMEOUT_MS },
        ],
        run: async (ai, model, timeoutMs) => {
          const contents = audioBase64
            ? [
                {
                  role: "user" as const,
                  parts: [
                    { inlineData: { mimeType: audioMimeType, data: audioBase64 } },
                    { text: prompt },
                  ],
                },
              ]
            : prompt;

          const response = await withTimeout(
            ai.models.generateContent({
              model,
              contents,
              config: { temperature: 0.2 },
            }),
            timeoutMs,
            model
          );
          const updated = response.text?.trim() ?? "";
          if (!updated) throw new Error(`Empty edit returned by ${model}`);
          return updated;
        },
      });
      return NextResponse.json({ transcript: data, modelUsed });
    } catch {
      return NextResponse.json(
        { error: "Could not apply voice edit right now. Please speak your correction again." },
        { status: 502 }
      );
    }
  }

  const location = body.location;
  if (!location?.city || !location?.ward || !location?.authority) {
    return NextResponse.json(
      { error: "Valid city, ward, and local municipal authority are required." },
      { status: 400 }
    );
  }

  // 3. Voice-only grievance edit mode (from confirmation Steps 1-3)
  if (body.mode === "edit-grievance") {
    const currentGrievance = body.currentGrievance;
    const editInstruction = body.editInstruction?.trim() ?? "";
    const audioBase64 = body.audioBase64?.trim() ?? "";
    const audioMimeType = body.audioMimeType?.trim() || "audio/webm";

    if (!currentGrievance || (!editInstruction && !audioBase64)) {
      return NextResponse.json(
        { error: "Current grievance and spoken edit instruction are required." },
        { status: 400 }
      );
    }

    try {
      const prompt = buildEditGrievancePrompt(
        currentGrievance,
        language,
        location,
        editInstruction || undefined
      );
      const { data, modelUsed } = await executeWithKeyAndModelFallback({
        apiKeys,
        modelsOrder: [
          { model: PRIMARY_MODEL, timeoutMs: PRIMARY_TIMEOUT_MS },
          { model: FALLBACK_MODEL, timeoutMs: FALLBACK_TIMEOUT_MS },
        ],
        run: async (ai, model, timeoutMs) => {
          const contents = audioBase64
            ? [
                {
                  role: "user" as const,
                  parts: [
                    { inlineData: { mimeType: audioMimeType, data: audioBase64 } },
                    { text: prompt },
                  ],
                },
              ]
            : prompt;

          const response = await withTimeout(
            ai.models.generateContent({
              model,
              contents,
              config: {
                temperature: 0.2,
                responseMimeType: "application/json",
                responseSchema: RESPONSE_SCHEMA,
              },
            }),
            timeoutMs,
            model
          );
          return parseGrievanceResponse(response.text ?? "", model);
        },
      });
      return NextResponse.json({ grievance: { ...data, modelUsed } });
    } catch {
      return NextResponse.json(
        { error: "Unable to apply voice edit right now. Please try speaking again." },
        { status: 502 }
      );
    }
  }

  // 4. Default analyze mode (primary gemini-3.8-flash -> fallback gemini-3.5-flash-lite across keys)
  const transcript = body.transcript?.trim() ?? "";
  if (transcript.length < 5) {
    return NextResponse.json(
      { error: "Please provide a spoken complaint (at least 5 characters)." },
      { status: 400 }
    );
  }

  const prompt = buildAnalyzePrompt(transcript, language, location);

  try {
    const { data, modelUsed } = await executeWithKeyAndModelFallback({
      apiKeys,
      modelsOrder: [
        { model: PRIMARY_MODEL, timeoutMs: PRIMARY_TIMEOUT_MS },
        { model: FALLBACK_MODEL, timeoutMs: FALLBACK_TIMEOUT_MS },
      ],
      run: async (ai, model, timeoutMs) => {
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
        return parseGrievanceResponse(response.text ?? "", model);
      },
    });

    return NextResponse.json({
      grievance: { ...data, modelUsed },
    });
  } catch (err) {
    console.error("[VoiceGov] All Gemini keys/models failed:", err);
    return NextResponse.json(
      {
        error:
          "Unable to process the grievance with Gemini right now (API quota or connection limit reached). Please verify your GEMINI_API_KEY(s) and try again.",
      },
      { status: 502 }
    );
  }
}
