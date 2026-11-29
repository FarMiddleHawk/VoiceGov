import fs from "node:fs";

function parseEnvLine(content: string, key: string): string | undefined {
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const k = trimmed.slice(0, eqIndex).trim();
    if (k !== key) continue;
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1).trim();
    }
    if (val) return val;
  }
  return undefined;
}

const SECRET_FILE_CANDIDATES: Record<string, string[]> = {
  GEMINI_API_KEY: [
    "/etc/secrets/GEMINI_API_KEY",
    "/etc/secrets/.env.local",
    "/etc/secrets/.env",
  ],
  GOOGLE_MAPS_SERVER_KEY: [
    "/etc/secrets/GOOGLE_MAPS_SERVER_KEY",
    "/etc/secrets/.env.local",
    "/etc/secrets/.env",
  ],
};

/**
 * Reads a server-only secret from process.env first, falling back to Render's
 * /etc/secrets mount (e.g. Secret Files named .env.local, .env, or <KEY>).
 */
export function getServerSecret(
  key: "GEMINI_API_KEY" | "GOOGLE_MAPS_SERVER_KEY"
): string | undefined {
  const fromEnv = process.env[key]?.trim();
  if (fromEnv) return fromEnv;

  for (const filePath of SECRET_FILE_CANDIDATES[key]) {
    try {
      if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) continue;
      const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8").trim();
      if (!raw) continue;
      if (filePath.endsWith(`/${key}`)) {
        return parseEnvLine(raw, key) ?? raw;
      }
      const parsed = parseEnvLine(raw, key);
      if (parsed) return parsed;
    } catch {
      // Ignore unreadable secret paths
    }
  }

  return undefined;
}
