import { LanguageOption } from "./types";

export interface UiCopy {
  goBack: string;
  chooseLanguageTitle: string;
  chooseLanguageSub: string;
  standNearTitle: string;
  standNearSub: string;
  hideManualPicker: string;
  openManualPicker: string;
  confirmLocationCta: string;
  changeLocation: string;
  mapAriaLabel: string;
  findingLocation: string;
  detectingWard: string;
  followingLiveGps: string;
  useLiveLocation: string;
  detectedWardBadge: string;
  gpsNeedsHttps: string;
  gpsPermissionOff: string;
  gpsNoFix: string;
  gpsUnavailable: string;
  mapLoadFailed: string;
  couldNotDetectWard: string;
  manualTitle: string;
  manualSub: string;
  manualActiveBadge: string;
  detectGpsInstead: string;
  detectingGps: string;
  cityLabel: string;
  wardLabel: string;
  otherCityOption: string;
  customCityLabel: string;
  customCityPlaceholder: string;
  customStateLabel: string;
  customStatePlaceholder: string;
  customWardLabel: string;
  customWardPlaceholder: string;
  customFieldsError: string;
  applyManualCta: string;
  describeTitle: string;
  describeSub: (lang: LanguageOption) => string;
  micStartAria: string;
  micStopAria: string;
  micTranscribingAria: string;
  analysingStatus: string;
  transcribingStatus: string;
  recordingAudioStatus: string;
  listeningStatus: string;
  tapToSpeakStatus: (lang: LanguageOption) => string;
  loadSampleChip: string;
  readAloudChip: string;
  stopAudioChip: string;
  editByVoiceChip: string;
  cancelEditChip: string;
  voiceAutoOnChip: string;
  voiceAutoOffChip: string;
  complaintLabel: string;
  complaintVoiceEmpty: string;
  complaintEditModeBanner: string;
  applyingVoiceEditStatus: string;
  voiceEditAppliedMsg: string;
  complaintPlaceholder: (lang: LanguageOption) => string;
  analyseCta: string;
  pleaseWaitCta: string;
  loadedSampleMsg: (lang: LanguageOption) => string;
  speechTtsUnavailable: string;
  speechBrowserUnsupported: string;
  switchedToAudioMsg: string;
  recordingAudioMsg: (lang: LanguageOption) => string;
  noAudioCapturedMsg: string;
  transcribingAudioMsg: (lang: LanguageOption) => string;
  transcribedDoneMsg: string;
  micBlockedMsg: string;
  noSpeechMsg: string;
  voiceStoppedMsg: string;
  stepOf3: (step: number) => string;
  step1Title: string;
  step2Title: string;
  step3Title: string;
  step3SummaryHeading: string;
  voiceConfirmPrompt: string;
  voiceConfirmListening: string;
  voiceConfirmProcessing: string;
  voiceEditConfirmSuccess: string;
  step1Speech: (category: string, prompt: string) => string;
  step2Speech: (ward: string, authority: string, department: string) => string;
  step3Speech: (category: string, summary: string, ward: string, authority: string) => string;
  listenChip: (lang: LanguageOption) => string;
  wardKey: string;
  municipalBodyKey: string;
  departmentKey: string;
  finalSubmitPrompt: (category: string, ward: string, authority: string) => string;
  finalLanguageLine: (lang: LanguageOption) => string;
  confirmAndNextCta: string;
  submitGrievanceCta: string;
  backBtn: string;
  editComplaintBtn: string;
  submittedTitle: string;
  officialTicketBadge: string;
  ticketIdKey: string;
  categoryKey: string;
  wardAndBodyKey: string;
  summaryKey: string;
  filedKey: string;
  registeredBadge: string;
  copyReceiptBtn: string;
  printReceiptBtn: string;
  copiedMsg: string;
  copyBlockedMsg: string;
  fileAnotherCta: string;
  slideHintPrefix: string;
}

const EN_COPY: UiCopy = {
  goBack: "Go back",
  chooseLanguageTitle: "Choose your language",
  chooseLanguageSub: "भाषा चुनें · English and all 22 scheduled languages",
  standNearTitle: "Stand near the issue",
  standNearSub: "Confirm the detected location, or tap the map to move the pin.",
  hideManualPicker: "Hide manual picker",
  openManualPicker: "Can't use the map? Choose city and ward",
  confirmLocationCta: "Confirm location",
  changeLocation: "Change",
  mapAriaLabel: "Map. Tap to place the pin on the issue location.",
  findingLocation: "Finding your live location…",
  detectingWard: "Detecting your ward…",
  followingLiveGps: "● Following your live GPS",
  useLiveLocation: "Use my live location",
  detectedWardBadge: "Detected ward",
  gpsNeedsHttps: "GPS needs HTTPS or localhost. Tap the map to place the pin, or choose your ward below.",
  gpsPermissionOff:
    "Location permission is off. Allow location for this site (lock icon in the address bar) and macOS Location Services for your browser, then tap Use my live location. Or tap the map.",
  gpsNoFix: "Could not get a GPS fix. Tap the map to place the pin, or choose your ward below.",
  gpsUnavailable: "GPS unavailable. Tap the map or choose your ward below.",
  mapLoadFailed: "Map could not load. Choose your ward below.",
  couldNotDetectWard: "Could not detect ward. Choose manually below.",
  manualTitle: "Choose city & ward manually",
  manualSub: "Routes strictly to your local or state municipal body.",
  manualActiveBadge: "Manual active",
  detectGpsInstead: "Use live GPS instead",
  detectingGps: "Detecting GPS ward…",
  cityLabel: "City / Municipal Area",
  wardLabel: "Ward / Zone",
  otherCityOption: "Other Indian City / Town / Village",
  customCityLabel: "City / Town / Village",
  customCityPlaceholder: "e.g., Mysuru",
  customStateLabel: "State / UT",
  customStatePlaceholder: "e.g., Karnataka",
  customWardLabel: "Ward / Locality",
  customWardPlaceholder: "e.g., Ward 18 - Kuvempunagar",
  customFieldsError: "Please enter both your city/town name and ward/locality.",
  applyManualCta: "Apply manual city & ward",
  describeTitle: "Describe the issue",
  describeSub: (lang) => `Speak in ${lang.englishName}. We will do the rest.`,
  micStartAria: "Start recording your complaint",
  micStopAria: "Stop recording",
  micTranscribingAria: "Transcribing recorded audio",
  analysingStatus: "Analysing your complaint…",
  transcribingStatus: "Transcribing audio…",
  recordingAudioStatus: "Recording audio… tap to stop",
  listeningStatus: "Listening… tap to stop",
  tapToSpeakStatus: (lang) => `Tap to speak (${lang.nativeName})`,
  loadSampleChip: "Load sample complaint",
  readAloudChip: "Read aloud",
  stopAudioChip: "Stop audio",
  editByVoiceChip: "Edit by voice",
  cancelEditChip: "Cancel voice edit",
  voiceAutoOnChip: "Voice guide: On",
  voiceAutoOffChip: "Voice guide: Off",
  complaintLabel: "Spoken complaint",
  complaintVoiceEmpty: "Tap the mic above and speak your complaint. No typing needed.",
  complaintEditModeBanner: "Voice edit active: speak what you want to add, remove, or change.",
  applyingVoiceEditStatus: "Updating complaint from your voice…",
  voiceEditAppliedMsg: "Updated your complaint by voice.",
  complaintPlaceholder: (lang) => `Speak in ${lang.englishName}…`,
  analyseCta: "Analyse complaint",
  pleaseWaitCta: "Please wait…",
  loadedSampleMsg: (lang) => `Loaded sample ${lang.englishName} complaint.`,
  speechTtsUnavailable: "Audio read-back is not supported in this browser.",
  speechBrowserUnsupported:
    "Voice capture isn't supported in this browser. Tap Load sample complaint.",
  switchedToAudioMsg:
    "Switched to direct microphone audio recording. Speak now, then tap stop.",
  recordingAudioMsg: (lang) =>
    `Recording audio in ${lang.englishName}… Tap stop when finished.`,
  noAudioCapturedMsg:
    "No audio captured. Tap the mic again to speak.",
  transcribingAudioMsg: (lang) =>
    `Transcribing your ${lang.englishName} audio…`,
  transcribedDoneMsg: "Captured by voice. Say 'Analyse' or tap Edit by voice to adjust.",
  micBlockedMsg:
    "Microphone permission blocked. Allow mic access or tap Load sample complaint.",
  noSpeechMsg: "No speech detected. Tap the mic and speak clearly.",
  voiceStoppedMsg: "Voice capture stopped. Tap the mic to speak again.",
  stepOf3: (step) => `Step ${step} of 3`,
  step1Title: "Issue category & summary",
  step2Title: "Detected ward & municipal body",
  step3Title: "Review summary & submit",
  step3SummaryHeading: "Grievance summary before submitting",
  voiceConfirmPrompt: "Tap mic & say 'Confirm', 'Back', or speak any edit",
  voiceConfirmListening: "Listening… say 'Confirm' or speak your edit",
  voiceConfirmProcessing: "Updating grievance from your voice…",
  voiceEditConfirmSuccess: "Updated details from your voice.",
  step1Speech: (category, prompt) => `Step 1. Category: ${category}. ${prompt} Say Confirm to continue, or speak any change.`,
  step2Speech: (ward, authority, department) => `Step 2. Routing to ${ward}, ${authority}, ${department}. Say Confirm to continue, or speak any change.`,
  step3Speech: (category, summary, ward, authority) => `Final step. ${category} grievance for ${ward}, ${authority}. Summary: ${summary}. Say Submit to file your ticket, or speak any edit.`,
  listenChip: (lang) => `Listen (${lang.nativeName})`,
  wardKey: "Ward",
  municipalBodyKey: "Municipal body",
  departmentKey: "Department",
  finalSubmitPrompt: (category, ward, authority) =>
    `Submit this ${category} grievance to ${ward}, ${authority}?`,
  finalLanguageLine: (lang) =>
    `Language: ${lang.nativeName} (${lang.englishName}). You will get a Ticket ID.`,
  confirmAndNextCta: "Confirm & Next",
  submitGrievanceCta: "Submit grievance",
  backBtn: "Back",
  editComplaintBtn: "Edit complaint",
  submittedTitle: "Grievance submitted",
  officialTicketBadge: "Official Grievance Ticket",
  ticketIdKey: "Ticket ID",
  categoryKey: "Category",
  wardAndBodyKey: "Ward and body",
  summaryKey: "Summary",
  filedKey: "Filed",
  registeredBadge: "Registered",
  copyReceiptBtn: "Copy receipt",
  printReceiptBtn: "Print receipt",
  copiedMsg: "Receipt copied.",
  copyBlockedMsg: "Copy blocked. Use Print instead.",
  fileAnotherCta: "File another grievance",
  slideHintPrefix: "Slide →",
};

const TA_COPY: UiCopy = {
  goBack: "பின்செல்",
  chooseLanguageTitle: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
  chooseLanguageSub: "ஆங்கிலம் மற்றும் 22 அட்டவணை இந்திய மொழிகள்",
  standNearTitle: "பிரச்சனை உள்ள இடத்திற்கு அருகில் நிற்கவும்",
  standNearSub:
    "கண்டறியப்பட்ட இடத்தை உறுதிப்படுத்தவும், அல்லது வரைபடத்தைத் தட்டி முள் அடையாளத்தை நகர்த்தவும்.",
  hideManualPicker: "கைமுறை தேர்வை மறை",
  openManualPicker:
    "வரைபடத்தைப் பயன்படுத்த முடியவில்லையா? நகரம் மற்றும் வார்டைத் தேர்ந்தெடுக்கவும்",
  confirmLocationCta: "இடத்தை உறுதிப்படுத்து",
  changeLocation: "மாற்று",
  mapAriaLabel: "வரைபடம். பிரச்சனை உள்ள இடத்தில் முள் வைக்க தட்டவும்.",
  findingLocation: "உங்கள் நேரலை இருப்பிடத்தைக் கண்டறிகிறது…",
  detectingWard: "உங்கள் வார்டைக் கண்டறிகிறது…",
  followingLiveGps: "● உங்கள் நேரலை GPS பின்தொடரப்படுகிறது",
  useLiveLocation: "என் நேரலை இருப்பிடத்தைப் பயன்படுத்து",
  detectedWardBadge: "கண்டறியப்பட்ட வார்டு",
  gpsNeedsHttps:
    "GPS-க்கு HTTPS அல்லது localhost தேவை. வரைபடத்தைத் தட்டவும் அல்லது கீழே வார்டைத் தேர்ந்தெடுக்கவும்.",
  gpsPermissionOff:
    "இருப்பிட அனுமதி முடக்கப்பட்டுள்ளது. உலாவியில் அனுமதியை இயக்கி மீண்டும் முயற்சிக்கவும், அல்லது வரைபடத்தைத் தட்டவும்.",
  gpsNoFix:
    "GPS சிக்னல் கிடைக்கவில்லை. வரைபடத்தைத் தட்டவும் அல்லது கீழே வார்டைத் தேர்ந்தெடுக்கவும்.",
  gpsUnavailable:
    "GPS கிடைக்கவில்லை. வரைபடத்தைத் தட்டவும் அல்லது கீழே வார்டைத் தேர்ந்தெடுக்கவும்.",
  mapLoadFailed:
    "வரைபடம் ஏற்ற முடியவில்லை. கீழே உங்கள் வார்டைத் தேர்ந்தெடுக்கவும்.",
  couldNotDetectWard:
    "வார்டைக் கண்டறிய முடியவில்லை. கீழே கைமுறையாகத் தேர்ந்தெடுக்கவும்.",
  manualTitle: "நகரம் மற்றும் வார்டை கைமுறையாகத் தேர்ந்தெடுக்கவும்",
  manualSub:
    "உங்கள் உள்ளூர் அல்லது மாநில நகராட்சி அமைப்பிற்கு மட்டுமே புகார் அனுப்பப்படும்.",
  manualActiveBadge: "கைமுறை தேர்வு செயலில்",
  detectGpsInstead: "நேரலை GPS ஐப் பயன்படுத்து",
  detectingGps: "GPS வார்டைக் கண்டறிகிறது…",
  cityLabel: "நகரம் / நகராட்சி பகுதி",
  wardLabel: "வார்டு / மண்டலம்",
  otherCityOption: "பிற இந்திய நகரம் / பேரூராட்சி / கிராமம்",
  customCityLabel: "நகரம் / ஊர் / கிராமம்",
  customCityPlaceholder: "எ.கா., மதுரை",
  customStateLabel: "மாநிலம் / யூனியன் பிரதேசம்",
  customStatePlaceholder: "எ.கா., தமிழ்நாடு",
  customWardLabel: "வார்டு / பகுதி",
  customWardPlaceholder: "எ.கா., வார்டு 18 - அண்ணா நகர்",
  customFieldsError:
    "தயவுசெய்து உங்கள் நகரம்/ஊர் பெயர் மற்றும் வார்டு/பகுதியை உள்ளிடவும்.",
  applyManualCta: "நகரம் & வார்டை உறுதிப்படுத்து",
  describeTitle: "பிரச்சனையை விவரிக்கவும்",
  describeSub: () => "தமிழில் பேசுங்கள். மீதியை நாங்கள் பார்த்துக்கொள்கிறோம்.",
  micStartAria: "உங்கள் புகாரைப் பதிவு செய்யத் தொடங்குங்கள்",
  micStopAria: "பதிவை நிறுத்து",
  micTranscribingAria: "ஒலி எழுத்தாக மாற்றப்படுகிறது",
  analysingStatus: "உங்கள் புகாரை ஆய்வு செய்கிறது…",
  transcribingStatus: "ஒலி எழுத்தாக மாற்றப்படுகிறது…",
  recordingAudioStatus: "ஒலிப்பதிவு நடைபெறுகிறது… நிறுத்த தட்டவும்",
  listeningStatus: "கேட்கிறது… நிறுத்த தட்டவும்",
  tapToSpeakStatus: () => "பேசத் தட்டவும் (தமிழ்)",
  loadSampleChip: "மாதிரி புகாரை ஏற்று",
  readAloudChip: "சத்தமாக வாசி",
  stopAudioChip: "ஒலியை நிறுத்து",
  editByVoiceChip: "குரல் மூலம் திருத்து",
  cancelEditChip: "திருத்தத்தை ரத்து செய்",
  voiceAutoOnChip: "குரல் வழிகாட்டி: இயக்கம்",
  voiceAutoOffChip: "குரல் வழிகாட்டி: நிறுத்தம்",
  complaintLabel: "குரல் மூலம் பதிவு செய்யப்பட்ட புகார்",
  complaintVoiceEmpty: "மேலே உள்ள மைக்கைத் தட்டி உங்கள் புகாரைப் பேசுங்கள். தட்டச்சு தேவையில்லை.",
  complaintEditModeBanner: "குரல் திருத்தம் செயலில்: சேர்க்க அல்லது மாற்ற வேண்டியதைப் பேசுங்கள்.",
  applyingVoiceEditStatus: "உங்கள் குரலின்படி புகார் புதுப்பிக்கப்படுகிறது…",
  voiceEditAppliedMsg: "உங்கள் குரலின்படி புகார் திருத்தப்பட்டது.",
  complaintPlaceholder: () => "தமிழில் பேசுங்கள்…",
  analyseCta: "புகாரை ஆய்வு செய்",
  pleaseWaitCta: "காத்திருக்கவும்…",
  loadedSampleMsg: () => "மாதிரி தமிழ் புகார் ஏற்றப்பட்டது.",
  speechTtsUnavailable: "இந்த உலாவியில் ஒலி வாசிப்பு ஆதரிக்கப்படவில்லை.",
  speechBrowserUnsupported:
    "இந்த உலாவியில் குரல் பதிவு ஆதரிக்கப்படவில்லை. மாதிரி புகாரை ஏற்றவும்.",
  switchedToAudioMsg:
    "நேரடி மைக் ஒலிப்பதிவுக்கு மாற்றப்பட்டது. பேசிவிட்டு நிறுத்த தட்டவும்.",
  recordingAudioMsg: () => "தமிழில் ஒலிப்பதிவு நடைபெறுகிறது… முடிந்ததும் நிறுத்த தட்டவும்.",
  noAudioCapturedMsg:
    "ஒலி பதிவாகவில்லை. மீண்டும் மைக்கைத் தட்டிப் பேசுங்கள்.",
  transcribingAudioMsg: () => "உங்கள் தமிழ் ஒலி எழுத்தாக மாற்றப்படுகிறது…",
  transcribedDoneMsg: "குரல் பதிவு செய்யப்பட்டது. மாற்ற 'குரல் மூலம் திருத்து' என்பதைத் தட்டவும்.",
  micBlockedMsg:
    "மைக் அனுமதி தடுக்கப்பட்டுள்ளது. அனுமதி அளிக்கவும் அல்லது மாதிரி புகாரை ஏற்றவும்.",
  noSpeechMsg:
    "பேச்சு கேட்கவில்லை. மைக்கைத் தட்டித் தெளிவாகப் பேசுங்கள்.",
  voiceStoppedMsg:
    "குரல் பதிவு நின்றது. மீண்டும் பேச மைக்கைத் தட்டவும்.",
  stepOf3: (step) => `படி ${step} / 3`,
  step1Title: "பிரச்சனை வகை & சுருக்கம்",
  step2Title: "கண்டறியப்பட்ட வார்டு & நகராட்சி",
  step3Title: "சுருக்கத்தைச் சரிபார்த்து சமர்ப்பி",
  step3SummaryHeading: "சமர்ப்பிக்கும் முன் புகார் சுருக்கம்",
  voiceConfirmPrompt: "மைக்கைத் தட்டி 'சரி' / 'சமர்ப்பி' எனக் கூறுங்கள் அல்லது திருத்தத்தைப் பேசுங்கள்",
  voiceConfirmListening: "கேட்கிறது… 'சரி' எனக் கூறுங்கள் அல்லது மாற்றத்தைப் பேசுங்கள்",
  voiceConfirmProcessing: "உங்கள் குரலின்படி விவரங்கள் புதுப்பிக்கப்படுகின்றன…",
  voiceEditConfirmSuccess: "உங்கள் குரலின்படி விவரங்கள் திருத்தப்பட்டன.",
  step1Speech: (category, prompt) => `படி ஒன்று. வகை: ${category}. ${prompt} தொடர 'சரி' எனக் கூறுங்கள், அல்லது மாற்றத்தைப் பேசுங்கள்.`,
  step2Speech: (ward, authority, department) => `படி இரண்டு. ${ward}, ${authority}, ${department} துறைக்கு அனுப்பப்படும். தொடர 'சரி' எனக் கூறுங்கள், அல்லது மாற்றத்தைப் பேசுங்கள்.`,
  step3Speech: (category, summary, ward, authority) => `இறுதிப் படி. ${ward}, ${authority} அமைப்புக்கான ${category} புகார். சுருக்கம்: ${summary}. சமர்ப்பிக்க 'சமர்ப்பி' எனக் கூறுங்கள், அல்லது மாற்றத்தைப் பேசுங்கள்.`,
  listenChip: () => "கேள் (தமிழ்)",
  wardKey: "வார்டு",
  municipalBodyKey: "நகராட்சி அமைப்பு",
  departmentKey: "துறை",
  finalSubmitPrompt: (category, ward, authority) =>
    `இந்த "${category}" புகாரை ${ward}, ${authority} அமைப்பிற்கு சமர்ப்பிக்கவா?`,
  finalLanguageLine: () =>
    "மொழி: தமிழ் (Tamil). உங்களுக்கு புகார் எண் (Ticket ID) வழங்கப்படும்.",
  confirmAndNextCta: "உறுதிசெய்து தொடரவும்",
  submitGrievanceCta: "புகாரை சமர்ப்பி",
  backBtn: "பின்செல்",
  editComplaintBtn: "புகாரை திருத்து",
  submittedTitle: "புகார் சமர்ப்பிக்கப்பட்டது",
  officialTicketBadge: "அதிகாரப்பூர்வ புகார் ரசீது",
  ticketIdKey: "புகார் எண்",
  categoryKey: "வகை",
  wardAndBodyKey: "வார்டு மற்றும் அமைப்பு",
  summaryKey: "சுருக்கம்",
  filedKey: "பதிவு நேரம்",
  registeredBadge: "பதிவு செய்யப்பட்டது",
  copyReceiptBtn: "ரசீதை நகலெடு",
  printReceiptBtn: "ரசீதை அச்சிடு",
  copiedMsg: "ரசீது நகலெடுக்கப்பட்டது.",
  copyBlockedMsg: "நகலெடுக்க முடியவில்லை. அச்சிடும் பொத்தானைப் பயன்படுத்தவும்.",
  fileAnotherCta: "மற்றொரு புகாரை பதிவு செய்",
  slideHintPrefix: "நகர்த்து →",
};

export function getUiCopy(languageCode: string): UiCopy {
  if (languageCode === "ta") return TA_COPY;
  return EN_COPY;
}

export function formatWardDisplay(ward: string, languageCode: string): string {
  if (languageCode !== "ta") return ward;
  return ward
    .replace(/\bWard\b/gi, "வார்டு")
    .replace(/\bDivision\b/gi, "பிரிவு")
    .replace(/\bCircle\b/gi, "வட்டம்")
    .replace(/\bZone\b/gi, "மண்டலம்");
}
