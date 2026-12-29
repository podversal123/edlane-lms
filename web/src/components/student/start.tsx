"use client";
import { useEffect, useRef, useState } from "react";
import { set, useDB } from "@/lib/store";
import { OrGoogle } from "../auth";
import { Board, Clip } from "../board";
import { Btn, Bubble, cx, Logo } from "../ui";
import { Body, Foot, Top, useL, useNav } from "./site";

export function Splash() {
  const n = useNav(), L = useL(), done = useDB(s => s.me.onboarded), app = useDB(s => s.settings.appName);
  useEffect(() => { const t = setTimeout(() => n.reset(done ? "login" : "language"), 2200); return () => clearTimeout(t); }, []); // eslint-disable-line
  return (
    <button onClick={() => n.reset(done ? "login" : "language")} className="relative flex-1 min-h-dvh bg-night text-white grid place-items-center text-center overflow-hidden">
      <Clip v="campus" className="absolute inset-0 size-full opacity-35" />
      <span className="relative a-pop"><Logo size={84} light /><span className="block text-xl mt-3">{L("Get it wrong once.", "गलती बस एक बार।")}</span></span>
    </button>
  );
}
export function Language() {
  const n = useNav(), lang = useDB(s => s.me.lang), L = useL();
  return (
    <><Body><h1 className="wide text-3xl sm:text-4xl mb-2">{L("Choose your language", "अपनी भाषा चुनें")}</h1><p className="text-mute text-lg mb-8">{L("You can change it later in Profile.", "इसे बाद में प्रोफ़ाइल में बदल सकते हैं।")}</p>
      <div role="radiogroup" className="grid gap-3">{([["en", "English", "A"], ["hi", "हिन्दी", "अ"]] as const).map(([k, l, c]) => <button key={k} role="radio" aria-checked={lang === k} onClick={() => set(s => ({ me: { ...s.me, lang: k } }))} className={cx("flex items-center gap-4 p-4 rounded-xl border-2 text-xl font-semibold text-left", lang === k ? "border-ink" : "border-line")}><Bubble on={lang === k} size={46}>{c}</Bubble>{l}</button>)}</div>
    </Body><Foot><Btn kind="main" full onClick={() => n.go("onboarding")}>{L("Continue", "आगे बढ़ें")}</Btn></Foot></>
  );
}
export function Onboarding() {
  const n = useNav(), L = useL(), [i, setI] = useState(0), lec = useDB(s => s.lectures[1]);
  const [sec, setSec] = useState(840); useEffect(() => { const t = setInterval(() => setSec(s => s > 1000 ? 840 : s + 4), 200); return () => clearInterval(t); }, []);
  const pages = [
    [L("Classes that wait for you", "क्लास जो आपका इंतज़ार करे"), L("Live and recorded lectures. Pause, add a note, continue from the same second.", "लाइव और रिकॉर्डेड लेक्चर। रोकें, नोट लिखें, वहीं से फिर शुरू करें।"), "bg-night text-white"],
    [L("Tests like the real paper", "असली परीक्षा जैसे टेस्ट"), L("Timer, negative marking and a rank as soon as you submit.", "टाइमर, नेगेटिव मार्किंग और जमा करते ही रैंक।"), "bg-violet text-white"],
    [L("Mistakes that fix themselves", "हर गलती का इलाज"), L("A wrong answer opens the exact minute of the lecture that explains it.", "गलत जवाब पर लेक्चर का वही मिनट खुलता है जो उसे समझाता है।"), "bg-brand text-white"],
  ];
  const finish = () => { set(s => ({ me: { ...s.me, onboarded: true } })); n.reset("login"); };
  return (
    <div className={cx("flex-1 min-h-dvh flex flex-col p-6 transition-colors duration-300 [&>*]:w-full [&>*]:max-w-xl [&>*]:mx-auto", pages[i][2])}>
      <button onClick={finish} className="text-right font-semibold p-2">{L("Skip", "छोड़ें")}</button>
      <div className="flex-1 grid place-items-center py-4">
        {i === 0 && <div className="relative w-full aspect-video rounded-2xl overflow-hidden"><Board lecture={lec} sec={sec} /></div>}
        {i === 1 && <div className="grid grid-cols-5 gap-3">{Array.from({ length: 25 }, (_, k) => <Bubble key={k} size={46} tone="light" on={[0, 1, 3, 5, 6, 7, 9, 11, 12].includes(k)}>{k + 1}</Bubble>)}</div>}
        {i === 2 && <div className="w-full grid gap-3"><div className="bg-white text-ink rounded-2xl p-4 flex items-center gap-3"><Bubble on tone="bad">A</Bubble><span className="font-semibold text-lg">{L("Question 1, wrong", "सवाल 1, गलत")}</span></div><div className="relative w-full aspect-video rounded-2xl overflow-hidden"><Board lecture={lec} sec={sec} /></div><div className="bg-white text-ink rounded-2xl p-4 flex items-center gap-3"><Bubble on tone="ok">B</Bubble><span className="font-semibold text-lg">{L("Tried again, right", "फिर किया, सही")}</span></div></div>}
      </div>
      <h1 className="wide text-4xl mb-3">{pages[i][0]}</h1><p className="text-lg min-h-[5.2rem]">{pages[i][1]}</p>
      <div className="flex justify-between items-center mt-4"><span className="flex gap-2">{pages.map((_, k) => <button key={k} aria-label={`Page ${k + 1}`} onClick={() => setI(k)} className={cx("size-4 rounded-full border-2 border-current", k === i && "bg-current")} />)}</span><Btn kind="white" onClick={() => i < 2 ? setI(i + 1) : finish()}>{i < 2 ? L("Next", "आगे") : L("Start", "शुरू करें")}</Btn></div>
    </div>
  );
}
export function Login() {
  const n = useNav(), L = useL(), [ph, setPh] = useState(n.p.ph ?? ""), [err, setErr] = useState(""), [join, setJoin] = useState(false);
  const send = () => /^[6-9]\d{9}$/.test(ph) ? n.go("otp", { ph }) : setErr(L("Enter a 10-digit Indian mobile number.", "10 अंकों का मोबाइल नंबर लिखें।"));
  const google = () => { set(s => ({ me: { ...s.me, loggedIn: true, onboarded: true } })); n.reset("home"); };
  return (
    <form onSubmit={e => { e.preventDefault(); send(); }}><h1 className="wide text-[40px] sm:text-5xl text-center">{join ? L("Sign up", "साइन अप") : L("Login", "लॉग इन")}</h1><p className="text-mute text-center text-lg mt-3 mb-9">{L("No password. We send a code by SMS.", "पासवर्ड नहीं चाहिए। SMS पर कोड आएगा।")}</p>
      <div className="flex items-baseline justify-between mb-2"><label className="font-semibold text-lg" htmlFor="ph">{L("Mobile number", "मोबाइल नंबर")}</label><button type="button" className="text-mute hover:!text-white" onClick={() => { setPh("9000000011"); setErr(""); }}>{L("Use the sample number", "सैंपल नंबर भरें")}</button></div>
      <div className="auth-glass flex items-center rounded-2xl text-lg"><span className="pl-5 pr-3 font-semibold">+91</span><input id="ph" value={ph} onChange={e => { setPh(e.target.value.replace(/\D/g, "").slice(0, 10)); setErr(""); }} inputMode="numeric" autoComplete="tel-national" className="flex-1 min-w-0 h-14 pr-4 bg-transparent outline-none num tracking-wide" placeholder={L("Enter your mobile number", "मोबाइल नंबर लिखें")} /></div>
      {err && <p role="alert" className="text-deep font-semibold mt-2">{err}</p>}
      <Btn type="submit" kind="main" full className="mt-6">{L("Send code", "कोड भेजें")}</Btn>
      <OrGoogle or={L("or", "या")} label={L("Continue with Google", "Google से जारी रखें")} onClick={google} />
      <p className="text-center text-mute mt-7">{join ? L("Already have an account?", "पहले से अकाउंट है?") : L("Don't have an account?", "अकाउंट नहीं है?")} <button type="button" className="font-semibold text-white hover:underline underline-offset-4" onClick={() => setJoin(!join)}>{join ? L("Login", "लॉग इन") : L("Sign up", "साइन अप")}</button></p>
    </form>
  );
}
export function Otp() {
  const n = useNav(), L = useL(), [v, setV] = useState(""), [err, setErr] = useState(""), [left, setLeft] = useState(30), ref = useRef<HTMLInputElement>(null), st = useDB(s => s.settings);
  useEffect(() => { ref.current?.focus(); const t = setInterval(() => setLeft(x => Math.max(0, x - 1)), 1000); return () => clearInterval(t); }, []);
  const check = (c: string) => { if (c === "123456") { set(s => ({ me: { ...s.me, loggedIn: true, onboarded: true } })); n.reset("home"); } else { setErr(L("That code is not right. Check the SMS and try again.", "कोड सही नहीं है। SMS देखकर फिर लिखें।")); setV(""); } };
  return (
    <><Top title="" /><Body><h1 className="wide text-4xl mb-2">{L("Enter the code", "कोड लिखें")}</h1><p className="text-mute text-lg mb-6">{L("Sent to", "भेजा गया")} +91 {n.p.ph || "9000000011"}</p>
      <div className="relative"><div className="flex justify-between" aria-hidden>{Array.from({ length: 6 }, (_, i) => <span key={i} className={cx("size-12 sm:size-14 rounded-lg border-2 grid place-items-center text-2xl font-semibold num", v[i] ? "border-ink" : i === v.length ? "border-brand" : "border-line")}>{v[i]}</span>)}</div>
        <input ref={ref} aria-label="6-digit code" value={v} inputMode="numeric" autoComplete="one-time-code" onChange={e => { const c = e.target.value.replace(/\D/g, "").slice(0, 6); setV(c); setErr(""); if (c.length === 6) check(c); }} className="absolute inset-0 opacity-0 w-full" /></div>
      {err && <p role="alert" className="text-deep font-semibold mt-3">{err}</p>}
      <p className="mt-6">{left ? L(`Send again in ${left} s`, `${left} सेकंड में दोबारा भेजें`) : <button className="font-semibold underline underline-offset-4" onClick={() => setLeft(30)}>{L("Send the code again", "कोड दोबारा भेजें")}</button>}</p>
      <div className="mt-8 bg-cloud rounded-xl p-4"><p className="font-semibold">{L("SMS preview", "SMS का नमूना")}</p><p>{st.sms.replace("{app}", st.appName).replace("{otp}", "123456")}</p><button className="mt-2 font-semibold underline underline-offset-4" onClick={() => { setV("123456"); setTimeout(() => check("123456"), 300); }}>{L("Fill the code", "कोड भरें")}</button></div>
    </Body></>
  );
}
