import { NextResponse } from "next/server";
import { getGeminiApiKeys, getServerSecret } from "@/lib/server-env";

export async function GET() {
  const geminiKeys = getGeminiApiKeys();
  const hasGoogleMaps = Boolean(getServerSecret("GOOGLE_MAPS_SERVER_KEY"));

  return NextResponse.json({
    ok: true,
    service: "voicegov",
    geminiConfigured: geminiKeys.length > 0,
    geminiKeyCount: geminiKeys.length,
    geocoding: hasGoogleMaps ? "google+osm+bigdatacloud" : "osm+bigdatacloud",
  });
}
