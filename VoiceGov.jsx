/**
 * VoiceGov — React + Tailwind. Mobile-first, WCAG AAA palette.
 * tailwind.config.js → theme.extend.colors:
 *   navy:'#0A1F44', ink:'#1B2A4A', saffron:'#FF9933', emerald:{gov:'#05572C'}, mist:'#C9D1E0'
 * Fonts: add Noto Sans (+ Noto Sans Ol Chiki, Noto Sans Meetei Mayek) in index.html.
 */
import { useRef, useState } from 'react';

/* ---------- data ---------- */
export const LANGUAGES = [
  ['en', 'English', 'English'], ['as', 'অসমীয়া', 'Assamese'], ['bn', 'বাংলা', 'Bengali'],
  ['brx', 'बड़ो', 'Bodo'], ['doi', 'डोगरी', 'Dogri'], ['gu', 'ગુજરાતી', 'Gujarati'],
  ['hi', 'हिन्दी', 'Hindi'], ['kn', 'ಕನ್ನಡ', 'Kannada'], ['ks', 'کٲشُر', 'Kashmiri'],
  ['kok', 'कोंकणी', 'Konkani'], ['mai', 'मैथिली', 'Maithili'], ['ml', 'മലയാളം', 'Malayalam'],
  ['mni', 'ꯃꯩꯇꯩꯂꯣꯟ', 'Manipuri'], ['mr', 'मराठी', 'Marathi'], ['ne', 'नेपाली', 'Nepali'],
  ['or', 'ଓଡ଼ିଆ', 'Odia'], ['pa', 'ਪੰਜਾਬੀ', 'Punjabi'], ['sa', 'संस्कृतम्', 'Sanskrit'],
  ['sat', 'ᱥᱟᱱᱛᱟᱲᱤ', 'Santali'], ['sd', 'سنڌي', 'Sindhi'], ['ta', 'தமிழ்', 'Tamil'],
  ['te', 'తెలుగు', 'Telugu'], ['ur', 'اردو', 'Urdu'],
].map(([code, native, en]) => ({ code, native, en }));

export const WARDS = [ // replace with reverse-geocode / ward-boundary lookup
  { id: '151', name: 'Ward 151 · Koramangala', body: 'Greater Bengaluru Authority', cx: 30, cy: 40, short: '151 Koramangala' },
  { id: '174', name: 'Ward 174 · Jayanagar', body: 'Greater Bengaluru Authority', cx: 62, cy: 68, short: '174 Jayanagar' },
  { id: '112', name: 'Ward 112 · Indiranagar', body: 'Greater Bengaluru Authority', cx: 72, cy: 27, short: '112 Indiranagar' },
];

/* ---------- API (connect here) ---------- */
export async function processVoice({ audio, text, lang, wardId }) {
  const body = new FormData();
  if (audio) body.append('audio', audio, 'complaint.webm');
  if (text) body.append('text', text);
  body.append('lang', lang);
  body.append('ward', wardId);
  const res = await fetch('/api/process-voice', { method: 'POST', body });
  if (!res.ok) throw new Error('process-voice failed');
  return res.json(); // expected: { category, summary, ward?: {id,name,body}, ticketId? }
}

/* ---------- primitives ---------- */
const focus = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-navy focus-visible:ring-[6px] focus-visible:ring-saffron';
const Primary = ({ className = '', ...p }) => (
  <button type="button" {...p} className={`min-h-[60px] w-full rounded-2xl bg-saffron px-4 text-xl font-extrabold text-navy ${focus} ${className}`} />
);
const Outline = ({ className = '', ...p }) => (
  <button type="button" {...p} className={`min-h-[52px] w-full rounded-xl border-2 border-navy bg-white px-4 text-lg font-bold text-navy ${focus} ${className}`} />
);
const Tricolor = () => (
  <div className="flex h-1.5" aria-hidden="true">
    <i className="flex-1 bg-saffron" /><i className="flex-1 bg-white" /><i className="flex-1 bg-emerald-gov" />
  </div>
);

/* ---------- shell ---------- */
export function Header({ onBack, lang }) {
  return (
    <header className="flex-none bg-navy text-white">
      <div className="flex items-center gap-3 px-4 py-3">
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Go back" className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white ${focus}`}>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
        )}
        <div className="min-w-0 flex-1">
          <div className="text-[22px] font-extrabold leading-tight">VoiceGov</div>
          <div className="text-sm">Citizen Grievance Portal · India</div>
        </div>
        {lang && <div className="rounded-lg bg-white px-2.5 py-1.5 text-[15px] font-bold text-navy">{lang.native}</div>}
      </div>
      <Tricolor />
    </header>
  );
}

/* ---------- View 1: language grid ---------- */
export function LanguageGrid({ selected, onSelect }) {
  return (
    <>
      <h1 className="mb-1 text-[26px] font-extrabold leading-tight">Choose your language</h1>
      <p className="mb-4 text-[17px] text-ink">भाषा चुनें · Select to continue</p>
      <div className="grid grid-cols-2 gap-2.5">
        {LANGUAGES.map((l) => (
          <button key={l.code} type="button" lang={l.code} aria-pressed={selected === l.code} onClick={() => onSelect(l.code)}
            className={`flex min-h-[84px] flex-col items-start justify-center gap-0.5 rounded-2xl border-2 border-navy px-3.5 py-2.5 text-left ${focus} ${selected === l.code ? 'bg-navy text-white' : 'bg-white text-navy'}`}>
            <span className="text-[22px] font-bold leading-snug">{l.native}</span>
            <span className="text-[15px]">{l.en}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- View 2: voice & ward ---------- */
export function WardChip({ wardId, detected, onChange }) {
  const ward = WARDS.find((w) => w.id === wardId);
  return (
    <section aria-label="Issue location" className="mb-5 flex items-center gap-3 rounded-2xl border-[3px] border-emerald-gov px-3.5 py-3">
      <div className="min-w-0 flex-1">
        <span className="mb-1.5 inline-block rounded-full bg-emerald-gov px-2.5 py-1 text-sm font-bold text-white">{detected ? 'Auto-detected ward' : 'Ward selected manually'}</span>
        <div className="text-[17px] font-extrabold leading-snug">{ward.name}</div>
      </div>
      <button type="button" onClick={onChange} className={`min-h-[48px] rounded-xl border-2 border-navy bg-white px-3.5 text-base font-bold text-navy ${focus}`}>Change</button>
    </section>
  );
}

/* View 2: map. Tap to drop a pin → nearest ward (mock). Swap pickWard() for a real ward-boundary / reverse-geocode call, or embed Leaflet/Mapbox here. */
const pickWard = (x, y) => [...WARDS].sort((a, b) => Math.hypot(a.cx - x, a.cy - y) - Math.hypot(b.cx - x, b.cy - y))[0];

export function MapScreen({ wardId, pin, detected, onPick, onConfirm }) {
  const ward = WARDS.find((w) => w.id === wardId);
  const tap = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
    onPick({ pin: { x, y }, wardId: pickWard(x, y).id, detected: false });
  };
  return (
    <>
      <h1 className="mb-1.5 text-[26px] font-extrabold leading-tight">Stand near the issue</h1>
      <p className="mb-3.5 text-[17px] leading-snug text-ink">Tap the map to place the pin exactly where the problem is.</p>
      <button type="button" onClick={tap} aria-label="Map. Tap to place the pin on the issue location. You can also choose a ward from the list below."
        className={`relative block h-[300px] w-full cursor-crosshair touch-manipulation overflow-hidden rounded-2xl border-[3px] border-navy bg-[#EEF2F8] p-0 ${focus}`}>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <rect x="5" y="6" width="22" height="22" rx="3" fill="#CDE8D6" />
          <path d="M0 84 C20 72 36 92 60 82 S90 88 100 78 L100 100 L0 100Z" fill="#BFD9F2" />
          <g fill="none" stroke="#fff" strokeWidth="2.2" vectorEffect="non-scaling-stroke"><path d="M0 22H100M0 62H100M20 0V100M82 0V100M0 8L60 100" /></g>
          <g fill="none" stroke="#FF9933" strokeWidth="4" vectorEffect="non-scaling-stroke"><path d="M0 44H100M50 0V100" /></g>
        </svg>
        {WARDS.map((w) => (
          <span key={w.id} style={{ left: `${w.cx}%`, top: `${w.cy + 4}%` }} className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-1.5 py-0.5 text-[13px] font-bold text-navy">{w.short}</span>
        ))}
        <span style={{ left: `${pin.x}%`, top: `${pin.y}%` }} className="pointer-events-none absolute block -translate-x-1/2 -translate-y-full leading-none">
          <svg aria-hidden="true" width="44" height="52" viewBox="0 0 44 52"><path d="M22 50C22 50 4 32 4 20a18 18 0 0136 0c0 12-18 30-18 30z" fill="#FF9933" stroke="#0A1F44" strokeWidth="3" /><circle cx="22" cy="20" r="7" fill="#0A1F44" /></svg>
        </span>
      </button>

      <section aria-label="Selected location" className="my-3.5 rounded-2xl border-[3px] border-emerald-gov p-3.5">
        <span className="mb-2 inline-block rounded-full bg-emerald-gov px-3 py-1.5 text-[15px] font-bold text-white">{detected ? 'Auto-detected ward' : 'Ward selected manually'}</span>
        <div className="text-[19px] font-extrabold">{ward.name}</div>
        <div className="mb-3 text-base text-ink">{ward.body}</div>
        <label htmlFor="ward" className="mb-1.5 block text-base font-bold">Or choose your ward from the list</label>
        <select id="ward" value={wardId} onChange={(e) => { const w = WARDS.find((x) => x.id === e.target.value); onPick({ pin: { x: w.cx, y: w.cy }, wardId: w.id, detected: false }); }}
          className={`min-h-[52px] w-full rounded-xl border-2 border-navy bg-white px-3 text-[17px] text-navy ${focus}`}>
          {WARDS.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </section>
      <Outline className="mb-2.5" onClick={() => onPick({ pin: { x: WARDS[0].cx, y: WARDS[0].cy }, wardId: WARDS[0].id, detected: true })}>Use my current location</Outline>{/* TODO: navigator.geolocation → ward lookup */}
      <Primary onClick={onConfirm}>Confirm location</Primary>
    </>
  );
}

export function Waveform({ active, bars = 24 }) {
  return (
    <div aria-hidden="true" className="flex h-14 items-center justify-center gap-1">
      {Array.from({ length: bars }, (_, i) => (
        <span key={i} className={`h-14 w-1.5 origin-center rounded-[3px] ${active ? 'animate-[vgwave_0.9s_ease-in-out_infinite] bg-emerald-gov' : 'scale-y-[.12] bg-navy'}`}
          style={active ? { animationDelay: `${(i % 7) * 70}ms`, animationDuration: `${600 + (i % 5) * 120}ms` } : undefined} />
      ))}
    </div>
  );
}
/* tailwind.config.js → keyframes: { vgwave: { '0%,100%': { transform: 'scaleY(.25)' }, '50%': { transform: 'scaleY(1)' } } } */

export function MicButton({ recording, onToggle }) {
  return (
    <button type="button" onClick={onToggle} aria-pressed={recording}
      aria-label={recording ? 'Stop recording and send' : 'Start recording your complaint'}
      className={`flex h-40 w-40 items-center justify-center rounded-full border-[6px] border-navy ${focus} ${recording ? 'animate-pulse bg-emerald-gov text-white' : 'bg-saffron text-navy'}`}>
      {recording
        ? <svg aria-hidden="true" width="56" height="56" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
        : <svg aria-hidden="true" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></svg>}
    </button>
  );
}

export function VoiceScreen({ lang, wardId, detected, onChangeLocation, onResult }) {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [textMode, setTextMode] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const rec = useRef(null);
  const chunks = useRef([]);

  const send = async (payload) => {
    setBusy(true); setError('');
    try { onResult(await processVoice({ ...payload, lang, wardId })); }
    catch { setError('Could not process. Please try again.'); }
    finally { setBusy(false); }
  };

  const toggleMic = async () => {
    if (busy) return;
    if (!recording) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      rec.current = new MediaRecorder(stream); chunks.current = [];
      rec.current.ondataavailable = (e) => chunks.current.push(e.data);
      rec.current.onstop = () => { stream.getTracks().forEach((t) => t.stop()); send({ audio: new Blob(chunks.current, { type: 'audio/webm' }) }); };
      rec.current.start(); setRecording(true);
    } else { rec.current.stop(); setRecording(false); }
  };

  const status = busy ? 'Processing your complaint…' : recording ? 'Listening… tap to stop' : 'Tap the microphone and speak';

  return (
    <>
      <h1 className="mb-1.5 text-[26px] font-extrabold leading-tight">Describe the issue</h1>
      <p className="mb-4 text-[17px] leading-snug text-ink">Speak in your own words. We will do the rest.</p>
      <WardChip wardId={wardId} detected={detected} onChange={onChangeLocation} />

      {!textMode ? (
        <div className="mb-5 flex flex-col items-center gap-3.5">
          <Waveform active={recording} />
          <MicButton recording={recording} onToggle={toggleMic} />
        </div>
      ) : (
        <div className="mb-5">
          <label htmlFor="cmp" className="mb-1.5 block text-base font-bold">Type your complaint</label>
          <textarea id="cmp" rows={4} value={text} onChange={(e) => setText(e.target.value)}
            className={`w-full rounded-xl border-2 border-navy bg-white p-3 text-[17px] leading-snug text-navy ${focus}`} />
          <Primary className="mt-3.5 !min-h-[56px] !text-[19px]" onClick={() => text.trim() && !busy && send({ text: text.trim() })}>Send complaint</Primary>
        </div>
      )}

      <div role="status" aria-live="polite" className="mb-4 text-center text-[19px] font-bold">{error || status}</div>
      <Outline onClick={() => { setTextMode(!textMode); setRecording(false); }}>
        {textMode ? 'Use voice instead' : 'Type instead'}
      </Outline>
    </>
  );
}

/* ---------- View 3: 3-step confirm + receipt ---------- */
export function ConfirmFlow({ result, ward, lang, onBack, onSubmit }) {
  const [step, setStep] = useState(1);
  const Row = ({ k, v }) => (<><div className="text-base font-bold text-emerald-gov">{k}</div><div className="mb-2.5 text-[19px] font-extrabold">{v}</div></>);

  return (
    <>
      <div className="mb-2 text-[17px] font-bold">Step {step} of 3</div>
      <div className="mb-[18px] flex gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((n) => <div key={n} className={`h-2 flex-1 rounded ${n <= step ? 'bg-emerald-gov' : 'bg-mist'}`} />)}
      </div>

      <section className="rounded-2xl border-[3px] border-navy p-[18px]">
        {step === 1 && (<>
          <h1 className="mb-3 text-[22px] font-extrabold leading-tight">Issue category &amp; summary</h1>
          <span className="mb-3 inline-block rounded-full bg-navy px-3.5 py-1.5 text-base font-bold text-white">{result.category}</span>
          <p className="text-lg leading-normal">{result.summary}</p>
        </>)}
        {step === 2 && (<>
          <h1 className="mb-3 text-[22px] font-extrabold leading-tight">Detected ward &amp; municipal body</h1>
          <Row k="Ward" v={ward.name} /><Row k="Municipal body" v={ward.body} />
        </>)}
        {step === 3 && (<>
          <h1 className="mb-3 text-[22px] font-extrabold leading-tight">Create prototype receipt</h1>
          <p className="mb-2.5 text-lg leading-normal">Create a demo receipt for this <b>{result.category}</b> issue in <b>{ward.name}</b>, {ward.body}?</p>
          <p className="mb-2.5 text-base font-bold text-ink">Prototype only: nothing will be sent to a municipal authority.</p>
          <p className="text-base text-ink">Language: {lang.native} ({lang.en}). You will get a demo Ticket ID.</p>
        </>)}
      </section>

      <Primary className="mt-[18px]" onClick={() => (step < 3 ? setStep(step + 1) : onSubmit())}>
        {step === 3 ? 'Create demo receipt' : 'Confirm & Next'}
      </Primary>
      <Outline className="mt-2.5" onClick={step > 1 ? () => setStep(step - 1) : onBack}>{step > 1 ? 'Back' : 'Re-record complaint'}</Outline>
    </>
  );
}

export function Receipt({ ticket, result, ward, onRestart }) {
  return (
    <>
      <div className="mb-4 text-center">
        <div className="mx-auto mb-2.5 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-emerald-gov text-white">
          <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
        </div>
        <h1 className="text-[26px] font-extrabold">Prototype receipt</h1>
      </div>
      <section aria-label="Prototype grievance receipt" className="overflow-hidden rounded-2xl border-[3px] border-navy">
        <div className="bg-navy px-4 py-3 text-base font-bold text-white">Demo ticket ID</div>
        <Tricolor />
        <dl className="p-4">
          <dt className="text-base font-bold text-ink">Ticket ID</dt>
          <dd className="mb-3.5 break-all text-[28px] font-extrabold tracking-wide">{ticket}</dd>
          <dt className="text-base font-bold text-ink">Category</dt>
          <dd className="mb-2.5 text-lg font-bold">{result.category}</dd>
          <dt className="text-base font-bold text-ink">Ward &amp; body</dt>
          <dd className="mb-2.5 text-lg font-bold">{ward.name}, {ward.body}</dd>
          <dt className="text-base font-bold text-ink">Status</dt>
          <dd><span className="inline-block rounded-full bg-emerald-gov px-3.5 py-1.5 text-base font-bold text-white">Not sent to any authority</span></dd>
        </dl>
      </section>
      <Primary className="mt-[18px]" onClick={onRestart}>File another grievance</Primary>
    </>
  );
}

/* ---------- app (single-page flow) ---------- */
export default function VoiceGovApp() {
  const [screen, setScreen] = useState('lang'); // lang | voice | confirm | receipt
  const [langCode, setLangCode] = useState(null);
  const [wardId, setWardId] = useState('151');
  const [pin, setPin] = useState({ x: WARDS[0].cx, y: WARDS[0].cy });
  const [detected, setDetected] = useState(true); // set from geolocation → ward lookup
  const [result, setResult] = useState(null);
  const [ticket, setTicket] = useState('');

  const lang = LANGUAGES.find((l) => l.code === langCode);
  const ward = WARDS.find((w) => w.id === wardId);
  const back = screen === 'map' ? () => setScreen('lang') : screen === 'voice' ? () => setScreen('map') : screen === 'confirm' ? () => setScreen('voice') : null;

  const submit = async () => {
    // TODO: POST confirmed payload to your submit endpoint; use its ticketId
    setTicket(result.ticketId || `VG-${new Date().getFullYear()}-BLR-${Math.floor(100000 + Math.random() * 900000)}`);
    setScreen('receipt');
  };

  return (
    <div className="mx-auto flex h-screen max-w-md flex-col bg-white font-sans text-navy">
      <Header onBack={back} lang={screen !== 'lang' ? lang : null} />
      <main className="flex-1 overflow-y-auto px-4 pb-7 pt-5">
        {screen === 'lang' && <LanguageGrid selected={langCode} onSelect={(c) => { setLangCode(c); setScreen('map'); }} />}
        {screen === 'map' && <MapScreen wardId={wardId} pin={pin} detected={detected}
          onPick={(p) => { setPin(p.pin); setWardId(p.wardId); setDetected(p.detected); }} onConfirm={() => setScreen('voice')} />}
        {screen === 'voice' && <VoiceScreen lang={langCode} wardId={wardId} detected={detected}
          onChangeLocation={() => setScreen('map')}
          onResult={(r) => { setResult(r); setScreen('confirm'); }} />}
        {screen === 'confirm' && <ConfirmFlow result={result} ward={ward} lang={lang} onBack={() => setScreen('voice')} onSubmit={submit} />}
        {screen === 'receipt' && <Receipt ticket={ticket} result={result} ward={ward}
          onRestart={() => { setScreen('lang'); setLangCode(null); setResult(null); }} />}
      </main>
    </div>
  );
}
