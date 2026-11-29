import fs from "node:fs";

function parseEnvEntries(content: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const k = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1).trim();
    }
    if (k && val) out[k] = val;
  }
  return out;
}

const SECRET_FILE_CANDIDATES: Record<string, string[]> = {
  GEMINI_API_KEY: [
    "/etc/secrets/GEMINI_API_KEY",
    "/etc/secrets/GEMINI_API_KEYS",
    "/etc/secrets/.env.local",
    "/etc/secrets/.env",
  ],
  GOOGLE_MAPS_SERVER_KEY: [
    "/etc/secrets/GOOGLE_MAPS_SERVER_KEY",
    "/etc/secrets/.env.local",
    "/etc/secrets/.env",
  ],
};

function readSecretFilesMap(): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const filePath of SECRET_FILE_CANDIDATES.GEMINI_API_KEY) {
    try {
      if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) continue;
      const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8").trim();
      if (!raw) continue;
      if (filePath.endsWith("/GEMINI_API_KEY") && !raw.includes("=")) {
        merged.GEMINI_API_KEY = raw;
      } else if (filePath.endsWith("/GEMINI_API_KEYS") && !raw.includes("=")) {
        merged.GEMINI_API_KEYS = raw;
      } else {
        Object.assign(merged, parseEnvEntries(raw));
      }
    } catch {
      // Ignore unreadable secret paths
    }
  }
  return merged;
}

/**
 * Returns all configured Gemini API keys in priority order for automatic quota fallback.
 * Supports GEMINI_API_KEY, GEMINI_API_KEY_1..5, GEMINI_API_KEYS (comma/newline separated),
 * and Render /etc/secrets files.
 */
export function getGeminiApiKeys(): string[] {
  const fileVars = readSecretFilesMap();
  const readVar = (name: string): string | undefined =>
    process.env[name]?.trim() || fileVars[name]?.trim();

  const keys: string[] = [];
  const pushUnique = (candidate?: string) => {
    if (!candidate) return;
    for (const part of candidate.split(/[\n,;]+/)) {
      const cleaned = part.trim();
      if (cleaned && !keys.includes(cleaned)) {
        keys.push(cleaned);
      }
    }
  };

  pushUnique(readVar("GEMINI_API_KEY"));
  pushUnique(readVar("GEMINI-API-KEY"));
  pushUnique(readVar("GEMINI_API_KEY_1"));
  pushUnique(readVar("GEMINI_API_KEY_2"));
  pushUnique(readVar("GEMINI_API_KEY_3"));
  pushUnique(readVar("GEMINI_API_KEY_4"));
  pushUnique(readVar("GEMINI_API_KEY_5"));
  pushUnique(readVar("GEMINI_API_KEYS"));

  return keys;
}

/**
 * Reads a server-only secret from process.env first, falling back to Render's
 * /etc/secrets mount (e.g. Secret Files named .env.local, .env, or <KEY>).
 */
export function getServerSecret(
  key: "GEMINI_API_KEY" | "GOOGLE_MAPS_SERVER_KEY"
): string | undefined {
  if (key === "GEMINI_API_KEY") {
    return getGeminiApiKeys()[0];
  }

  const fromEnv = process.env[key]?.trim();
  if (fromEnv) return fromEnv;

  for (const filePath of SECRET_FILE_CANDIDATES[key]) {
    try {
      if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) continue;
      const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8").trim();
      if (!raw) continue;
      if (filePath.endsWith(`/${key}`) && !raw.includes("=")) {
        return raw;
      }
      const parsed = parseEnvEntries(raw)[key];
      if (parsed) return parsed;
    } catch {
      // Ignore unreadable secret paths
    }
  }

  return undefined;
}
