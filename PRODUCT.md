# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary (confirmed):** urban residents of Indian cities who are comfortable using a phone but prefer speaking in their own language over typing into English, form-heavy grievance portals. They are typically standing near the problem (garbage, a pothole, a dead streetlight, a water or drainage fault) with a phone in hand, outdoors, and want it reported to the right office without learning how the municipality is organised.

**Also supported, not the design centre:** elderly users, low-literacy users, and first-time smartphone users.

**Secondary buyers (from the pitch deck, not yet engaged):** municipal corporations that want cleaner, pre-routed, categorised complaints.

**Current evaluators:** VoiceGov is a Scaler x Wispr Flow Voice Hackathon prototype, so judges also see it.

## Product Purpose

VoiceGov lets a citizen speak a civic complaint in English or any of India's 22 Scheduled Languages, detects the ward from where they are standing, and turns the speech into a structured grievance addressed to the correct local body.

It exists because regional-language speakers struggle with English, form-heavy portals: complaints go unfiled or reach the wrong ward.

Success for the citizen: a complaint is captured correctly, in their language, routed to the right ward and department, and they leave with a reference they understand and can keep.

## Positioning

Voice-first intake in the citizen's own language, combined with stand-near-the-issue ward routing and a mandatory citizen confirmation before anything is issued. The citizen never has to know the category, the department, or the ward name; they only have to speak and confirm.

## Operating Context

- Used on a phone, outdoors, at the site of the issue. Desktop and blocked-GPS use is a supported fallback, not the main case.
- Flow: choose language → confirm location on a map (live GPS or tap a pin; manual city/ward picker as fallback) → speak the complaint (editable transcript, typed input as fallback, spoken read-back) → 3-step confirmation → ticket receipt (copyable, printable).
- The complaint is extracted into: category, department, ward, an English summary for the municipality, and a confirmation read-back in the user's language.
- Planned pilot: Bengaluru, through residents' welfare associations and ward-level volunteer groups, shared via WhatsApp community groups.

## Capabilities and Constraints

**Fixed commitments (confirmed; future work must preserve these):**

1. **All 23 languages.** English plus all 22 Scheduled Languages are always offered, in native script with the English name, in a single grid.
2. **3-step confirmation.** The citizen explicitly confirms (1) issue category and summary, (2) detected ward and local authority, (3) final submission. No step is skipped or merged.
3. **Local bodies only.** Complaints route to municipal or state authorities, never to the Central Government.
4. **Works without keys.** The app starts and degrades gracefully when a key or service is missing: typed input instead of voice, OpenStreetMap instead of Google Geocoding, a manual ward picker instead of GPS, and a clear "key not set" or retry message instead of a crash.

**Built today:**

- Language grid, map with live GPS and tap-to-pin, reverse geocoding (`/api/reverse-geocode`, Google Geocoding with OpenStreetMap fallback), manual picker covering ten cities (Bengaluru, Mumbai, Delhi, Chennai, Hyderabad, Pune, Kolkata, Ahmedabad, Kochi, Guwahati).
- Voice intake through the browser Web Speech API in the selected locale, with speech synthesis preview.
- Gemini extraction (`/api/process-voice`), server-side key only, with a lighter fallback model.
- Receipt screen with copy and print.

**Prototype status (confirmed; be honest about it):**

- **Filing is simulated.** The ticket ID is generated in the browser and nothing is sent to any municipality. Future work must not present the ticket as officially lodged, or use "official" framing as a factual claim, until a real municipal integration exists.
- Ward detection comes from geocoded locality names, not official ward-boundary data.
- Browser speech recognition support varies by language and browser.

**Not built (deck roadmap, undecided scope and timing):** audio-based speech-to-text, ticket status tracking, SMS/WhatsApp updates, a ward-office dashboard or email digest, official ward-boundary data, municipal integrations.

**Terminology:** grievance, ward, local authority / municipal body, department, category, ticket ID, receipt.

## Brand Commitments

- Name: **VoiceGov**.
- Tagline in use: "Multilingual Civic Grievance & Local Ward Routing".
- No logo, voice guide, or binding visual references have been confirmed.

## Evidence on Hand

- Pitch deck: `VoiceGov-Pitch-Deck.pdf` (problem, users, dependencies, launch plan).
- Working prototype in `src/`; earlier single-file version in `VoiceGov.jsx`.
- Language list: `src/lib/languages.ts`. City and authority data: `src/lib/municipalities.ts`.

**Absent; do not fabricate:** user testimonials, pilot results, usage numbers, municipal partnerships or endorsements, government affiliation, resolved-complaint statistics. The deck uses India's 2025 urban population (~522 million; World Bank indicator `SP.URB.TOTL`) only as a broad audience ceiling; reachable grievance-app users and city-level demand remain unvalidated.

## Product Principles

1. **The citizen's language is the interface.** Anything the citizen must understand or approve is available in the language they chose, spoken as well as written.
2. **The citizen stays in control.** Nothing is issued on the AI's interpretation alone; every extraction is shown back and confirmed.
3. **Location does the routing.** The citizen should never need to know which ward or department owns the problem.
4. **Never dead-end.** Every dependency (voice, GPS, maps, AI) has a working fallback the citizen can reach.
5. **Claim only what is true.** The product says what actually happened to the complaint, not what a finished system would do.

## Accessibility & Inclusion

- Mobile-first with large tap targets and high contrast, usable outdoors.
- Native-script rendering for all 22 Scheduled Languages plus English.
- Voice in, speech read-back out, with typed input always available.
- Elderly, low-literacy, and first-time smartphone users are named audiences; flows must stay usable for them.
- No formal standard (such as a WCAG level) has been set yet.
