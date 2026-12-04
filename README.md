# VoiceGov

Mobile-first, voice-first civic grievance intake web application for India built with Next.js (App Router, TypeScript, Tailwind CSS).

## Features

- **Single-Grid Language Selector:** English plus all 22 Scheduled Indian Languages (23 total) in one high-contrast, accessible grid with native script, English name, and large mobile tap targets.
- **Stand-Near-the-Issue Ward Routing:** Google Maps JS map with live GPS (`watchPosition`), tap-to-pin, and Google Geocoding (OpenStreetMap fallback) via (`/api/reverse-geocode`) to detect city, ward/locality, and state, routing strictly to local/state municipal authorities (never Central Government), with a manual city/ward fallback selector for desktop or blocked GPS.
- **Voice Intake & Fallback:** Uses the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) in the selected language locale, paired with an editable transcript box, sample complaint loader, and speech synthesis preview.
- **Gemini Extraction (`/api/process-voice`):** Server-side integration using `@google/genai` (`gemini-3.8-flash` with fallback to `gemini-3.5-flash-lite`, `temperature: 0.2`) returning structured JSON: `{ category, department, ward, summary, confirmationPromptInUserLanguage }`.
- **Mandatory 3-Step Confirmation Gate:** Enforces explicit citizen approval at each step:
  1. Confirm Issue Category & Summary
  2. Confirm Detected Ward & Local Authority
  3. Final Approval -> Prototype ticket ID & Printable/Copyable Receipt. Filing is simulated: the receipt is generated in the browser and is not sent to a municipality.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. (Optional) Configure environment variables to enable Gemini analysis and Google geocoding:
   ```bash
   cp .env.example .env.local
   ```
   Add `GEMINI_API_KEY` and, optionally, `GOOGLE_MAPS_SERVER_KEY`. The app starts without `.env.local`; AI analysis shows a clear key-not-set message and location lookup falls back to OpenStreetMap. Never prefix server keys with `NEXT_PUBLIC_`.

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Production & Docker

### Build & Run Locally
```bash
npm run typecheck
npm run build
npm start
```

### Docker Compose
Build and start without any API keys:
```bash
docker compose up --build
```

Visit [http://localhost:3000](http://localhost:3000). To enable Gemini analysis or Google geocoding, set the corresponding variables in your shell or a local `.env` file before starting Compose; this is optional.

## Quick start (no keys needed)

```bash
docker compose up --build   # open http://localhost:3000
```

The app starts and shows the language screen without any keys. The map uses OpenStreetMap + Leaflet (no key) with live GPS; `GOOGLE_MAPS_SERVER_KEY` optionally enables Google Geocoding. Without `GEMINI_API_KEY`, complaint analysis returns a "key not set" message. To enable either integration, copy `.env.example` to `.env` and add the keys you have.
