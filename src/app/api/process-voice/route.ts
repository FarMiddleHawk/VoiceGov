import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/server-env";
import { LanguageOption, LocationInfo, ProcessedGrievance } from "@/lib/types";

const PRIMARY_MODEL = "gemini-3.8-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const PRIMARY_TIMEOUT_MS = 5500;
const FALLBACK_TIMEOUT_MS = 12000;

interface ProcessVoiceRequestBody {
  mode?:
    | "analyze"
    | "transcribe"
    | "normalize-transcript"
    | "edit-transcript"
    | "edit-grievance";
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
        "Standard municipal civic issue category (or all detected categories joined with ' & ', e.g. 'Streetlighting & Solid Waste Management', when multiple issues are reported).",
    },
    department: {
      type: Type.STRING,
      description:
        "Specific local or state municipal department(s) under the provided municipal authority (join multiple departments with ' & ' if multiple issues are reported). Never a central government ministry.",
    },
    ward: {
      type: Type.STRING,
      description:
        "Confirmed ward/locality name for routing, preserving BOTH the ward number and locality name.",
    },
    summary: {
      type: Type.STRING,
      description:
        "Clear, factual, 1-2 sentence English summary capturing ALL distinct civic issues reported by the citizen.",
    },
    confirmationPromptInUserLanguage: {
      type: Type.STRING,
      description:
        "A polite, clear 1-2 sentence confirmation prompt written strictly in the user's chosen language and native script asking them to verify ALL summarized issues and ward before filing.",
    },
    categoryInUserLanguage: {
      type: Type.STRING,
      description:
        "All detected municipal grievance categories translated into the user's chosen language and native script (joined with ' & ' if multiple).",
    },
    departmentInUserLanguage: {
      type: Type.STRING,
      description:
        "All routed municipal department names translated/explained in the user's chosen language and native script (joined with ' & ' if multiple).",
    },
    summaryInUserLanguage: {
      type: Type.STRING,
      description:
        "Clear 1-2 sentence summary covering ALL reported issues written strictly in the user's chosen language and native script.",
    },
    issues: {
      type: Type.ARRAY,
      description:
        "List of every distinct civic issue mentioned in the complaint (1 item for single-issue, 2+ items when multiple issues such as streetlighting AND waste collection/drainage are mentioned).",
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          department: { type: Type.STRING },
          summary: { type: Type.STRING },
          categoryInUserLanguage: { type: Type.STRING },
          departmentInUserLanguage: { type: Type.STRING },
          summaryInUserLanguage: { type: Type.STRING },
        },
        required: [
          "category",
          "department",
          "summary",
          "categoryInUserLanguage",
          "departmentInUserLanguage",
          "summaryInUserLanguage",
        ],
      },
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
    "issues",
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

const NATIVE_SCRIPT_BY_CODE: Record<string, string> = {
  as: "Bengali–Assamese script (অসমীয়া)",
  bn: "Bengali script (বাংলা)",
  brx: "Devanagari script (देवनागरी)",
  doi: "Devanagari script (देवनागरी)",
  gu: "Gujarati script (ગુજરાતી)",
  hi: "Devanagari script (देवनागरी)",
  kn: "Kannada script (ಕನ್ನಡ)",
  ks: "Perso-Arabic Kashmiri script (کٲشُر)",
  kok: "Devanagari script (देवनागरी)",
  mai: "Devanagari script (देवनागरी)",
  ml: "Malayalam script (മലയാളം)",
  mni: "Meitei Mayek script (ꯃꯩꯇꯩ ꯃꯌꯦꯛ)",
  mr: "Devanagari script (देवनागरी)",
  ne: "Devanagari script (देवनागरी)",
  or: "Odia script (ଓଡ଼ିଆ)",
  pa: "Gurmukhi script (ਗੁਰਮੁਖੀ)",
  sa: "Devanagari script (देवनागरी)",
  sat: "Ol Chiki script (ᱥᱟᱱᱛᱟᱲᱤ)",
  sd: "Arabic Sindhi script (سنڌي)",
  ta: "Tamil script (தமிழ்)",
  te: "Telugu script (తెలుగు)",
  ur: "Perso-Arabic Urdu script (اردو)",
};

function getNativeScriptInstruction(language: LanguageOption): string {
  if (language.code === "en") {
    return "Write strictly in clear English.";
  }
  const scriptName =
    NATIVE_SCRIPT_BY_CODE[language.code] ?? `${language.nativeName} authentic native script`;
  return `Write STRICTLY in ${language.englishName} (${language.nativeName}) using ${scriptName}. NEVER output Romanized, transliterated, or Hinglish text in English/Latin letters (e.g. for Hindi write 'बहुत दिन से...' in Devanagari, NEVER 'bahut din se...'). Write even common loanwords (such as ward, bus stop, street light) in ${scriptName}.`;
}

function isPredominantlyLatin(text: string): boolean {
  const letters = text.match(/\p{L}/gu) ?? [];
  if (letters.length < 4) return false;
  const latinCount = (text.match(/[A-Za-z]/g) ?? []).length;
  return latinCount >= 4 && latinCount / letters.length > 0.35;
}

function assertNativeTranscriptText(
  rawText: string | undefined,
  language: LanguageOption,
  model: string,
  actionLabel: string
): string {
  const text = rawText?.trim() ?? "";
  if (!text) throw new Error(`Empty ${actionLabel} returned by ${model}`);
  if (language.code !== "en" && isPredominantlyLatin(text)) {
    throw new Error(
      `${model} returned Romanized text instead of ${language.nativeName} script`
    );
  }
  return text;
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
    "1. Detect EVERY distinct civic issue in the complaint (do NOT drop secondary issues—e.g. if both broken streetlights AND uncollected garbage/drainage are mentioned, list BOTH in `issues` and combine them in `category` and `department`).",
    `2. issues: Return one entry per distinct civic issue, each with its own category and local department under ${location.authorityShort}.`,
    `3. category & department: Combine all detected categories (e.g. "Streetlighting & Solid Waste Management") and departments (e.g. "Electrical / Streetlighting Division & Solid Waste Management Department — ${location.authorityShort}").`,
    `4. ward: Confirm "${location.ward}" preserving BOTH the ward number and ward/locality name (never drop the ward number).`,
    "5. summary: Clear, factual English summary (1-2 sentences) capturing ALL reported issues, duration, and location cues.",
    `6. confirmationPromptInUserLanguage: ${getNativeScriptInstruction(language)} Summarize all issues and the ward and ask the citizen to confirm before submitting.`,
    `7. categoryInUserLanguage, departmentInUserLanguage, summaryInUserLanguage (and each item's localized fields in issues): ${getNativeScriptInstruction(language)}`,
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
    `Localized Fields Rule: For confirmationPromptInUserLanguage, categoryInUserLanguage, departmentInUserLanguage, summaryInUserLanguage, and localized issues fields: ${getNativeScriptInstruction(language)}`,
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
      issues: current.issues,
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
    getNativeScriptInstruction(language),
    "Return ONLY the complete updated complaint text with no quotes or commentary.",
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

  const issues = Array.isArray(parsed.issues)
    ? parsed.issues
        .filter((item) => item?.category && item?.department && item?.summary)
        .map((item) => ({
          category: item.category.trim(),
          department: item.department.trim(),
          summary: item.summary.trim(),
          categoryInUserLanguage:
            item.categoryInUserLanguage?.trim() || item.category.trim(),
          departmentInUserLanguage:
            item.departmentInUserLanguage?.trim() || item.department.trim(),
          summaryInUserLanguage:
            item.summaryInUserLanguage?.trim() || item.summary.trim(),
        }))
    : undefined;

  const dedupeJoin = (vals: string[]) =>
    Array.from(new Set(vals.map((v) => v.trim()).filter(Boolean))).join(" & ");

  const combinedCategory =
    issues && issues.length > 1
      ? dedupeJoin(issues.map((i) => i.category))
      : parsed.category.trim();

  const combinedDepartment =
    issues && issues.length > 1
      ? dedupeJoin(issues.map((i) => i.department))
      : parsed.department.trim();

  const combinedCategoryLocal =
    issues && issues.length > 1
      ? dedupeJoin(issues.map((i) => i.categoryInUserLanguage || i.category))
      : parsed.categoryInUserLanguage?.trim() || combinedCategory;

  const combinedDepartmentLocal =
    issues && issues.length > 1
      ? dedupeJoin(issues.map((i) => i.departmentInUserLanguage || i.department))
      : parsed.departmentInUserLanguage?.trim() || combinedDepartment;

  return {
    category: combinedCategory,
    department: combinedDepartment,
    ward: parsed.ward.trim(),
    summary: parsed.summary.trim(),
    confirmationPromptInUserLanguage: parsed.confirmationPromptInUserLanguage.trim(),
    categoryInUserLanguage: combinedCategoryLocal,
    departmentInUserLanguage: combinedDepartmentLocal,
    summaryInUserLanguage: parsed.summaryInUserLanguage?.trim() || parsed.summary.trim(),
    issues,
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
        error: "Key Not Set",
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
                      text: [
                        `Transcribe this spoken civic grievance accurately in ${language.englishName} (${language.nativeName}).`,
                        getNativeScriptInstruction(language),
                        "Return ONLY the verbatim transcript text with no commentary or quotes.",
                      ].join(" "),
                    },
                  ],
                },
              ],
              config: { temperature: 0.2 },
            }),
            timeoutMs,
            model
          );
          return assertNativeTranscriptText(
            response.text,
            language,
            model,
            "transcription"
          );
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

  // 1b. Normalize Romanized/transliterated speech recognition text into authentic native script
  if (body.mode === "normalize-transcript") {
    const rawTranscript = body.transcript?.trim() ?? "";
    if (!rawTranscript) {
      return NextResponse.json(
        { error: "Transcript text is required for script normalization." },
        { status: 400 }
      );
    }
    if (language.code === "en") {
      return NextResponse.json({ transcript: rawTranscript });
    }

    try {
      const prompt = [
        `Convert the following citizen civic complaint into proper ${language.englishName} (${language.nativeName}).`,
        "The input may be Romanized / Hinglish / transliterated speech-to-text output (for example 'bahut din se hamara ghar ko kachra gaadi nahi aa rahi hai') or from an upstream regional locale.",
        getNativeScriptInstruction(language),
        "Preserve the exact spoken meaning, facts, numbers, and natural phrasing without summarizing or translating to another language. Return ONLY the rewritten text with no quotes or commentary.",
        "",
        `Input:\n"""${rawTranscript}"""`,
      ].join("\n");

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
              contents: prompt,
              config: { temperature: 0.1 },
            }),
            timeoutMs,
            model
          );
          return assertNativeTranscriptText(
            response.text,
            language,
            model,
            "normalization"
          );
        },
      });
      return NextResponse.json({ transcript: data, modelUsed });
    } catch {
      return NextResponse.json({ transcript: rawTranscript });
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
          return assertNativeTranscriptText(response.text, language, model, "edit");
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
