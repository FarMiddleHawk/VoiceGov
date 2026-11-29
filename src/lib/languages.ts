import { LanguageOption } from "./types";

/**
 * English + all 22 Scheduled Indian Languages (Eighth Schedule, Constitution of India).
 * Presented in a single flat grid without any two-tier split.
 */
export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: "en",
    iso639: "en",
    speechLocale: "en-IN",
    englishName: "English",
    nativeName: "English",
    sampleComplaint:
      "Three streetlights near the main bus stop have been dark for five days and garbage has not been collected from the corner bin.",
  },
  {
    code: "as",
    iso639: "as",
    speechLocale: "as-IN",
    englishName: "Assamese",
    nativeName: "অসমীয়া",
    sampleComplaint:
      "আমাৰ ৱাৰ্ডৰ মুখ্য পথত যোৱা চাৰি দিন ধৰি পথৰ লাইট জ্বলা নাই আৰু নলা বন্ধ হৈ পানী জমা হৈছে।",
  },
  {
    code: "bn",
    iso639: "bn",
    speechLocale: "bn-IN",
    englishName: "Bengali",
    nativeName: "বাংলা",
    sampleComplaint:
      "আমাদের পাড়ার মোড়ে রাস্তার আলো পাঁচ দিন ধরে খারাপ হয়ে আছে এবং আবর্জনা পরিষ্কার করা হয়নি।",
  },
  {
    code: "brx",
    iso639: "brx",
    speechLocale: "hi-IN",
    englishName: "Bodo",
    nativeName: "बड़ो",
    sampleComplaint:
      "जोंनि ओनसोलनि लामायाव हाबग्रा खाम्फाया बा बोसोरनिफ्राय खामाव फैयो आरो दै जमा जादों।",
  },
  {
    code: "doi",
    iso639: "doi",
    speechLocale: "hi-IN",
    englishName: "Dogri",
    nativeName: "डोगरी",
    sampleComplaint:
      "साडे मोहल्ले च पिछले चार दिनें शा सड़क दी लाइट बंद ऐ ते नाली च पानी रुकदा पया ऐ।",
  },
  {
    code: "gu",
    iso639: "gu",
    speechLocale: "gu-IN",
    englishName: "Gujarati",
    nativeName: "ગુજરાતી",
    sampleComplaint:
      "અમારા વિસ્તારમાં છેલ્લા ત્રણ દિવસથી સ્ટ્રીટ લાઇટ બંધ છે અને કચરાની ગાડી નિયમિત આવતી નથી.",
  },
  {
    code: "hi",
    iso639: "hi",
    speechLocale: "hi-IN",
    englishName: "Hindi",
    nativeName: "हिन्दी",
    sampleComplaint:
      "हमारे वार्ड की मुख्य सड़क पर बड़ा गड्ढा है और पिछले चार दिनों से स्ट्रीट लाइट भी खराब पड़ी है।",
  },
  {
    code: "kn",
    iso639: "kn",
    speechLocale: "kn-IN",
    englishName: "Kannada",
    nativeName: "ಕನ್ನಡ",
    sampleComplaint:
      "ನಮ್ಮ ವಾರ್ಡ್ ಮುಖ್ಯ ರಸ್ತೆಯಲ್ಲಿ ಕಳೆದ ಐದು ದಿನಗಳಿಂದ ಬೀದಿ ದೀಪಗಳು ಉರಿಯುತ್ತಿಲ್ಲ ಮತ್ತು ಕಸವನ್ನು ತೆರವುಗೊಳಿಸಿಲ್ಲ.",
  },
  {
    code: "ks",
    iso639: "ks",
    speechLocale: "ur-IN",
    englishName: "Kashmiri",
    nativeName: "کٲشُر",
    dir: "rtl",
    sampleComplaint:
      "اسان ہندس وارڈس منز سڑک خراب چھےٚ تہٕ نٲلؠ چھےٚ بند گمژ ییمہٕ سٟتؠ آب جمع چھُ گژھان۔",
  },
  {
    code: "kok",
    iso639: "kok",
    speechLocale: "kok-IN",
    englishName: "Konkani",
    nativeName: "कोंकणी",
    sampleComplaint:
      "आमच्या वॉर्डांतल्या मुखेल रस्त्याचेर उदक सांचलां आनी रातीची स्ट्रीट लायट चार दीस बंद आसा.",
  },
  {
    code: "mai",
    iso639: "mai",
    speechLocale: "hi-IN",
    englishName: "Maithili",
    nativeName: "मैथिली",
    sampleComplaint:
      "हमरा वार्डक मुख्य सड़क पर कचरा जमा अछि आ तीन दिन सँ बिजली के खंभा के बत्ती बंद अछि।",
  },
  {
    code: "ml",
    iso639: "ml",
    speechLocale: "ml-IN",
    englishName: "Malayalam",
    nativeName: "മലയാളം",
    sampleComplaint:
      "ഞങ്ങളുടെ വാർഡിലെ പ്രധാന റോഡിൽ വലിയ കുഴിയുണ്ട്, കൂടാതെ നാല് ദിവസമായി തെരുവുവിളക്കുകൾ കത്തുന്നില്ല.",
  },
  {
    code: "mni",
    iso639: "mni",
    speechLocale: "bn-IN",
    englishName: "Manipuri",
    nativeName: "ꯃꯩꯇꯩꯂꯣꯟ",
    sampleComplaint:
      "ঐখোয়গী ৱার্দকী লম্বীদা ঈশিং তুংশিল্লি অমসুং মৈ থাংবা নুমিৎ মরি লৈরে।",
  },
  {
    code: "mr",
    iso639: "mr",
    speechLocale: "mr-IN",
    englishName: "Marathi",
    nativeName: "मराठी",
    sampleComplaint:
      "आमच्या प्रभागातील मुख्य रस्त्यावर खड्डे पडले आहेत आणि चार दिवसांपासून पथदिवे बंद आहेत.",
  },
  {
    code: "ne",
    iso639: "ne",
    speechLocale: "ne-NP",
    englishName: "Nepali",
    nativeName: "नेपाली",
    sampleComplaint:
      "हाम्रो वडाको मुख्य सडकमा ढल थुनिएर पानी जमेको छ र तीन दिनदेखि सडक बत्ती बलेको छैन।",
  },
  {
    code: "or",
    iso639: "or",
    speechLocale: "or-IN",
    englishName: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    sampleComplaint:
      "ଆମ ୱାର୍ଡର ମୁଖ୍ୟ ରାସ୍ତାରେ ଗତ ଚାରି ଦିନ ଧରି ଷ୍ଟ୍ରିଟ୍ ଲାଇଟ୍ ଜଳୁନାହିଁ ଏବଂ ନାଳ ସଫା ହୋଇନାହିଁ।",
  },
  {
    code: "pa",
    iso639: "pa",
    speechLocale: "pa-IN",
    englishName: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    sampleComplaint:
      "ਸਾਡੇ ਵਾਰਡ ਦੀ ਮੁੱਖ ਸੜਕ ਉੱਤੇ ਸਟਰੀਟ ਲਾਈਟ ਪਿਛਲੇ ਚਾਰ ਦਿਨਾਂ ਤੋਂ ਬੰਦ ਹੈ ਅਤੇ ਕੂੜਾ ਨਹੀਂ ਚੁੱਕਿਆ ਗਿਆ।",
  },
  {
    code: "sa",
    iso639: "sa",
    speechLocale: "hi-IN",
    englishName: "Sanskrit",
    nativeName: "संस्कृतम्",
    sampleComplaint:
      "अस्माकं क्षेत्रे मुख्यमार्गे जलनिकासः अवरुद्धः अस्ति तथा रात्रौ दीपस्तम्भाः न प्रज्वलन्ति।",
  },
  {
    code: "sat",
    iso639: "sat",
    speechLocale: "hi-IN",
    englishName: "Santali",
    nativeName: "ᱥᱟᱱᱛᱟᱲᱤ",
    sampleComplaint:
      "ᱟᱞᱮᱭᱟᱜ ᱣᱟᱨᱰ ᱨᱮᱱᱟᱜ ᱢᱩᱬ ᱥᱚᱲᱚᱠ ᱨᱮ ᱫᱟᱜ ᱡᱟᱢᱟᱣ ᱟᱠᱟᱱᱟ ᱟᱨ ᱥᱚᱲᱚᱠ ᱞᱟᱭᱤᱴ ᱵᱟᱝ ᱡᱩᱞᱩᱜ ᱠᱟᱱᱟ᱾",
  },
  {
    code: "sd",
    iso639: "sd",
    speechLocale: "sd-IN",
    englishName: "Sindhi",
    nativeName: "سنڌي",
    dir: "rtl",
    sampleComplaint:
      "اسان جي وارڊ جي مکيه روڊ تي چار ڏينهن کان اسٽريٽ لائٽ بند آهي ۽ گندگي جمع ٿي وئي آهي.",
  },
  {
    code: "ta",
    iso639: "ta",
    speechLocale: "ta-IN",
    englishName: "Tamil",
    nativeName: "தமிழ்",
    sampleComplaint:
      "எங்கள் வார்டு பிரதான சாலையில் கடந்த நான்கு நாட்களாக தெருவிளக்கு எரியவில்லை, குப்பையும் அகற்றப்படவில்லை.",
  },
  {
    code: "te",
    iso639: "te",
    speechLocale: "te-IN",
    englishName: "Telugu",
    nativeName: "తెలుగు",
    sampleComplaint:
      "మా వార్డు ప్రధాన రహదారిపై నాలుగు రోజులుగా వీధి దీపాలు వెలగడం లేదు మరియు చెత్త తొలగించలేదు.",
  },
  {
    code: "ur",
    iso639: "ur",
    speechLocale: "ur-IN",
    englishName: "Urdu",
    nativeName: "اردو",
    dir: "rtl",
    sampleComplaint:
      "ہمارے وارڈ کی مرکزی سڑک پر چار دن سے اسٹریٹ لائٹ خراب ہے اور نالی بند ہونے سے پانی جمع ہو رہا ہے۔",
  },
];
