"use client";
import { ArrowLeft, Bell, BookOpen, ChevronDown, CircleHelp, House, ListChecks, Play, RefreshCw, Search, Settings2, ShoppingCart, User, Users, WifiOff, Wrench, X } from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { clock, forMe, friendAlerts, notify, resetDemo, set, useDB, useReady } from "@/lib/store";
import { Avatar, Btn, cx, Logo, Modal, Switch, toast, Toaster } from "../ui";
import { AuthPage } from "../auth";
import { Clip, clipOf } from "../board";
import { Footer } from "../footer";
import * as Buy from "./buy";
import * as Learn from "./learn";
import * as Me from "./me";
import * as Start from "./start";
import * as Exam from "./exam";
import * as Talk from "./counselling";
import * as Pals from "./friends";

type P = Record<string, string>;
type Ctx = { s: string; p: P; go: (s: string, p?: P) => void; back: () => void; reset: (s: string, p?: P) => void; swap: (s: string, p?: P) => void; offline: boolean; setOffline: (v: boolean) => void };
const C = createContext<Ctx>(null!);
export const useNav = () => useContext(C);
export const useL = () => { const hi = useDB(s => s.me.lang === "hi"); return (en: string, h: string) => (hi ? h : en); };

const SCREENS: Record<string, () => ReactNode> = {
  splash: Start.Splash, language: Start.Language, onboarding: Start.Onboarding, login: Start.Login, otp: Start.Otp,
  home: Buy.Home, catalogue: Buy.Catalogue, course: Buy.CourseDetail, cart: Buy.Cart, checkout: Buy.Checkout, paid: Buy.Paid, payfailed: Buy.PayFailed, orders: Buy.Orders, invoice: Buy.Invoice,
  learn: Learn.Chapters, player: Learn.Player, notes: Learn.Notes, bookmarks: Learn.Bookmarks, pdf: Learn.PdfView, live: Learn.LiveClass, recordings: Learn.Recordings, timetable: Learn.Timetable,
  tests: Exam.Tests, testinfo: Exam.TestInfo, test: Exam.TakeTest, result: Exam.Result, solutions: Exam.Solutions, mistakes: Exam.MistakeBook, simulator: Exam.Simulator,
  counselling: Talk.Counselling, counsellor: Talk.CounsellorDetail, session: Talk.SessionDetail, call: Talk.Call,
  doubts: Me.Doubts, ask: Me.Ask, doubt: Me.DoubtDetail, progress: Me.Progress, attendance: Me.Attendance, profile: Me.Profile, edit: Me.Edit, devices: Me.Devices, help: Me.Help, notifications: Me.Notifications,
  friends: Pals.Friends, chat: Pals.Chat,
};
const TABS = [["home", House, "Home", "होम"], ["catalogue", BookOpen, "Courses", "कोर्स"], ["tests", ListChecks, "Tests", "टेस्ट"], ["doubts", CircleHelp, "Doubts", "सवाल"], ["profile", User, "Profile", "प्रोफ़ाइल"]] as const;
const NAV = [["home", "Home", "होम"], ["learn", "My learning", "मेरी पढ़ाई"], ["tests", "Tests", "टेस्ट"], ["doubts", "Doubts", "सवाल"], ["friends", "Friends", "दोस्त"], ["counselling", "Counselling", "काउंसलिंग"]] as const;
/** Screens that take the whole window, without the site header. */
const SOLO = ["splash", "onboarding", "test", "call"], AUTH = ["language", "login", "otp"];
const WIDE = ["home", "catalogue", "course", "learn", "player", "live", "tests", "result", "counselling", "progress", "mistakes", "doubts", "profile", "simulator", "friends"];
const WORKS_OFFLINE = ["splash", "language", "onboarding", "test"];

const older = (a: string, b: string) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); return false; };

export function StudentApp({ start, params = {}, bare }: { start?: string; params?: P; bare?: boolean }) {
  const ready = useReady();
  if (!ready) return <div className="h-dvh grid place-items-center"><Logo size={36} /></div>;
  return <Site start={start} params={params} bare={bare} />;
}

function Site({ start, params, bare }: { start?: string; params: P; bare?: boolean }) {
  const loggedIn = useDB(s => s.me.loggedIn), ver = useDB(s => s.me.version), st = useDB(s => s.settings), lang = useDB(s => s.me.lang);
  const blocked = useDB(s => s.students.find(x => x.id === s.me.id)?.blocked), allNotifs = useDB(s => s.notifs), courses = useDB(s => s.courses), enrolled = useDB(s => s.enrolled);
  const notifs = useMemo(() => forMe({ notifs: allNotifs, courses, enrolled }), [allNotifs, courses, enrolled]);
  const wantsUpdate = start === "update", wantsMaint = start === "maintenance", wantsOffline = start === "offline";
  const first = start && SCREENS[start] ? start : start || loggedIn ? "home" : "login";
  const [stack, setStack] = useState<{ s: string; p: P }[]>([{ s: first, p: params }]);
  const [offline, setOffline] = useState(wantsOffline), [later, setLater] = useState(""), [shot, setShot] = useState(false);
  const [push, setPush] = useState<(typeof notifs)[0] | null>(null);
  const top = stack[stack.length - 1];
  /** Every page has its own address, so the browser's Back button and shared links work. */
  const to = (next: typeof stack, replace?: boolean) => {
    setStack(next); window.scrollTo(0, 0); if (bare) return;
    const t = next[next.length - 1], url = "/student?" + new URLSearchParams({ s: t.s, ...t.p });
    window.history[replace ? "replaceState" : "pushState"]({ stack: next }, "", url);
  };
  const nav: Ctx = {
    ...top, offline, setOffline,
    go: (s, p = {}) => to([...stack, { s, p }]), swap: (s, p = {}) => to([...stack.slice(0, -1), { s, p }], true),
    back: () => to(stack.length > 1 ? stack.slice(0, -1) : [{ s: "home", p: {} }]), reset: (s, p = {}) => to([{ s, p }]),
  };
  const seen = useRef(notifs[0]?.id);
  useEffect(() => {
    const n = notifs[0]; if (!n || n.id === seen.current) return; seen.current = n.id;
    if (Date.now() - n.at < 15e3) { setPush(n); const t = setTimeout(() => setPush(null), 6000); return () => clearTimeout(t); }
  }, [notifs]);
  useEffect(() => {
    const f = (e: MessageEvent) => { if (e.origin === location.origin && e.data?.lms) { set(s => ({ me: { ...s.me, loggedIn: true } })); setStack([{ s: e.data.lms, p: e.data.p ?? {} }]); window.scrollTo(0, 0); } };
    const g = (e: PopStateEvent) => setStack(e.state?.stack ?? [{ s: first, p: params }]);
    window.addEventListener("message", f); window.addEventListener("popstate", g); return () => { window.removeEventListener("message", f); window.removeEventListener("popstate", g); };
  }, []); // eslint-disable-line
  const Screen = SCREENS[top.s] ?? Buy.Home, tab = TABS.some(t => t[0] === top.s);
  const force = older(ver, st.minimum) || wantsUpdate && older(ver, "9"), optional = !force && older(ver, st.latest) && later !== st.latest;
  const L = (en: string, hi: string) => lang === "hi" ? hi : en;
  const update = () => { set(s => ({ me: { ...s.me, version: s.settings.latest } })); to([{ s: "home", p: {} }]); toast(L("Updated to ", "अपडेट हो गया: ") + st.latest); };
  let body: ReactNode, shown = false;
  if (st.maintenance || wantsMaint && stack.length === 1 && top.s === "home") body = <Notice icon={<Wrench size={34} />} title={L("We will be back soon", "हम जल्द लौटेंगे")} text={st.maintenanceNote} foot={L("Your notes, tests and purchases are safe.", "आपके नोट्स, टेस्ट और खरीदारी सुरक्षित हैं।")} />;
  else if (blocked && ![...AUTH, "splash", "onboarding"].includes(top.s)) body = <Notice icon={<User size={34} />} title={L("This account is blocked", "यह खाता ब्लॉक है")} text={`${L("Call support to open it again:", "दोबारा खोलने के लिए कॉल करें:")} ${st.supportPhone}`} />;
  else if (force && !(wantsUpdate && stack.length > 1)) body = <Notice icon={<RefreshCw size={34} />} title={L("Update to continue", "जारी रखने के लिए अपडेट करें")} text={st.updateNote} action={<Btn kind="main" onClick={update}>{L("Update now", "अभी अपडेट करें")}</Btn>} foot={L(`You have version ${ver}.`, `आपका वर्ज़न ${ver} है।`)} />;
  else if (offline && !WORKS_OFFLINE.includes(top.s)) body = <Notice icon={<WifiOff size={34} />} title={L("No internet", "इंटरनेट नहीं है")} text={L("Turn on mobile data or Wi-Fi, then try again. You will return to the same screen.", "मोबाइल डेटा या वाई-फ़ाई चालू करें और फिर कोशिश करें।")} action={<Btn kind="main" onClick={() => setOffline(false)}>{L("Try again", "फिर कोशिश करें")}</Btn>} />;
  else { shown = true; body = <Screen key={top.s + JSON.stringify(top.p)} />; }
  const solo = shown && SOLO.includes(top.s), auth = shown && AUTH.includes(top.s), chrome = shown && !solo && !auth;

  return (
    <C.Provider value={nav}>
      <div lang={lang} className={cx("min-h-dvh canvas flex flex-col", !auth && "app-ice")} style={{ "--w": WIDE.includes(top.s) ? "1240px" : "880px" } as React.CSSProperties}>
        {chrome && <Header unread={notifs.some(n => !n.read)} />}
        {auth ? <AuthPage className="flex-1">{body}</AuthPage>
          : <main className={cx("flex-1 flex flex-col", solo && "min-h-dvh bg-white")}>{body}</main>}
        {chrome && !["player", "live", "chat"].includes(top.s) && <Footer className={tab ? "max-lg:pb-24" : ""} />}
        {tab && chrome && (
          <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 flex border-t border-line bg-white text-ink pb-2 pt-2" aria-label="Main">
            {TABS.map(([k, I, en, hi]) => <button key={k} onClick={() => nav.reset(k)} aria-current={top.s === k ? "page" : undefined} className={cx("flex-1 flex flex-col items-center text-xs font-medium gap-1", top.s === k ? "text-brand" : "text-mute")}><I size={21} />{L(en, hi)}</button>)}
          </nav>
        )}
        {push && !st.maintenance && <button onClick={() => { setPush(null); if (push.go) nav.go(push.go[0], push.go[1]); }} className="a-pop fixed top-20 right-4 left-4 sm:left-auto sm:w-96 z-[70] bg-white border border-line shadow-pop rounded-xl p-4 text-left flex gap-3"><Bell size={20} className="shrink-0 mt-0.5 text-brand" /><span><span className="block font-semibold leading-snug">{push.title}</span><span className="block text-mute line-clamp-2 text-sm mt-0.5">{push.body}</span></span></button>}
        {optional && loggedIn && !st.maintenance && <div className="layer"><div className="a-sheet bg-white rounded-t-2xl p-6 w-full"><h2 className="text-2xl mb-1">{L(`Version ${st.latest} is ready`, `वर्ज़न ${st.latest} आ गया है`)}</h2><p className="text-mute mb-5">{st.updateNote}</p><div className="flex gap-2"><Btn kind="main" className="flex-1" onClick={update}>{L("Update now", "अभी अपडेट करें")}</Btn><Btn kind="line" className="flex-1" onClick={() => setLater(st.latest)}>{L("Later", "बाद में")}</Btn></div></div></div>}
        {shot && <div className="fixed inset-0 z-[65] bg-black text-white grid place-items-center text-center p-8"><div><h2 className="text-2xl mb-2">{L("Recording is blocked", "रिकॉर्डिंग बंद है")}</h2><p className="text-white/75">{L("On Android the app shows a black screen to any recorder or screenshot.", "Android पर रिकॉर्डर या स्क्रीनशॉट में काली स्क्रीन दिखती है।")}</p></div></div>}
        <Toaster inside />
        {!bare && (!solo || top.s === "test") && <DemoTools shot={shot} setShot={setShot} />}
      </div>
    </C.Provider>
  );
}

function Header({ unread }: { unread: boolean }) {
  const n = useNav(), L = useL(), d = useDB(), [open, setOpen] = useState<"" | "courses" | "me">(""), at = n.s;
  useEffect(() => { const f = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !(e.target as Element).closest?.("[data-menu]")) setOpen(""); }; addEventListener("mousedown", f); addEventListener("keydown", f); return () => { removeEventListener("mousedown", f); removeEventListener("keydown", f); }; }, []);
  // A menu never outlives the page it was opened on, and scrolling the page puts it away.
  useEffect(() => { setOpen(""); const f = () => setOpen(""); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [at]);
  const go = (s: string, p?: P) => { setOpen(""); n.reset(s, p); }, exams = [...new Set(d.courses.filter(c => c.published).map(c => c.exam))];
  const alerts = friendAlerts(d);
  const icon = "relative size-10 grid place-items-center rounded-lg hover:bg-white/10 shrink-0";
  return (
    <header className="sticky top-0 z-50 bg-night text-white border-b border-white/10 shadow-[0_12px_30px_-18px_rgb(23_44_69/.8)]">
      <div className="wrap !max-w-[1400px] flex items-center gap-1 sm:gap-2 h-[68px]">
        <button onClick={() => go("home")} aria-label={L("Home page", "होम पेज")} className="mr-1 sm:mr-3"><Logo light size={26} /></button>
        <div data-menu className="relative hidden md:block"><button aria-expanded={open === "courses"} onClick={() => setOpen(open === "courses" ? "" : "courses")} className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 rounded-xl px-3.5 h-10 font-medium whitespace-nowrap">{L("All courses", "सभी कोर्स")}<ChevronDown size={17} /></button>
          {open === "courses" && <div className="a-pop absolute left-0 top-12 w-[560px] bg-white text-ink border border-line rounded-xl shadow-pop p-5 grid grid-cols-2 gap-x-6 gap-y-5">{exams.map(x => <div key={x}><button className="font-semibold hover:text-brand" onClick={() => go("catalogue", { exam: x })}>{x}</button><ul className="mt-1.5 grid gap-1.5">{d.courses.filter(c => c.exam === x && c.published).map(c => <li key={c.id}><button className="text-left text-mute hover:text-brand" onClick={() => go("course", { id: c.id })}>{c.title}</button></li>)}</ul></div>)}<Btn small kind="line" className="self-end" onClick={() => go("catalogue")}>{L("Compare all courses", "सभी कोर्स देखें")}</Btn></div>}</div>
        <nav aria-label="Site" className="hidden xl:flex">{NAV.map(([k, en, hi]) => <button key={k} onClick={() => go(k)} aria-current={n.s === k ? "page" : undefined} className={cx("relative px-2.5 h-10 font-medium rounded-lg whitespace-nowrap", n.s === k ? "text-white after:absolute after:inset-x-2.5 after:-bottom-[14px] after:h-1 after:rounded-t after:bg-lilac" : "text-white/75 hover:text-white")}>{L(en, hi)}</button>)}</nav>
        <LectureSearch />
        <button role="switch" aria-checked={d.me.lang === "hi"} aria-label="Hindi" onClick={() => set(s => ({ me: { ...s.me, lang: s.me.lang === "hi" ? "en" : "hi" } }))} className="h-10 px-2.5 rounded-lg hover:bg-white/10 font-medium shrink-0 max-sm:hidden">{d.me.lang === "hi" ? "English" : "हिन्दी"}</button>
        <button aria-label={L("Friends", "दोस्त") + (alerts ? ` (${alerts})` : "")} onClick={() => go("friends")} className={icon}><Users size={21} />{alerts > 0 && <span className="absolute top-0 right-0 bg-lilac text-night rounded-full min-w-[18px] h-[18px] px-1 text-[11px] grid place-items-center font-semibold num">{alerts}</span>}</button>
        <button aria-label={L("Cart", "कार्ट")} onClick={() => n.go("cart")} className={icon}><ShoppingCart size={21} />{d.cart.length > 0 && <span className="absolute top-0 right-0 bg-lilac text-night rounded-full size-[18px] text-[11px] grid place-items-center font-semibold">{d.cart.length}</span>}</button>
        <button aria-label={L("Notifications", "सूचनाएँ")} onClick={() => n.go("notifications")} className={icon}><Bell size={21} />{unread && <span className="absolute top-2 right-2 size-2.5 bg-lilac rounded-full border-2 border-night" />}</button>
        <div data-menu className="relative shrink-0"><button aria-label={L("Account", "खाता")} aria-expanded={open === "me"} onClick={() => setOpen(open === "me" ? "" : "me")} className={icon}><User size={22} /></button>
          {open === "me" && <div className="a-pop absolute right-0 top-12 w-64 bg-white text-ink border border-line rounded-xl shadow-pop p-2"><div className="px-3 py-2.5 border-b border-line mb-1.5"><b className="font-semibold block">{d.me.name}</b><span className="text-mute text-sm">{d.me.exam}</span></div>{([["learn", "My learning", "मेरी पढ़ाई"], ["mistakes", "Mistake Book", "गलती की कॉपी"], ["progress", "Progress", "प्रगति"], ["friends", "Friends and groups", "दोस्त और ग्रुप"], ["counselling", "Counselling", "काउंसलिंग"], ["orders", "Orders", "ऑर्डर"], ["profile", "Profile and settings", "प्रोफ़ाइल"]] as const).map(([k, en, hi]) => <button key={k} onClick={() => go(k)} className="block w-full text-left px-3 py-2 rounded-lg hover:bg-cloud">{L(en, hi)}</button>)}<button onClick={() => { set(s => ({ me: { ...s.me, loggedIn: false } })); go("login"); }} className="block w-full text-left px-3 py-2 rounded-lg hover:bg-cloud text-brand font-medium">{L("Sign out", "साइन आउट")}</button></div>}</div>
      </div>
    </header>
  );
}

/** Searches inside lectures, not just their titles: each result opens the video at the minute the topic starts. */
function LectureSearch() {
  const n = useNav(), L = useL(), d = useDB(), [q, setQ] = useState(""), [on, setOn] = useState(false), [at, setAt] = useState(0), k = q.trim().toLowerCase(), input = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => k.length < 2 ? [] : d.lectures.filter(l => l.status === "approved").flatMap(l => l.segs.filter(s => (s.title + " " + l.title + " " + l.chapter).toLowerCase().includes(k)).map(s => ({ l, s, first: s.title.toLowerCase().includes(k) }))).sort((a, b) => +b.first - +a.first).slice(0, 6), [k, d.lectures]);
  const cs = k.length < 2 ? [] : d.courses.filter(c => c.published && (c.title + c.exam + c.subjects).toLowerCase().includes(k)).slice(0, 3);
  useEffect(() => { const f = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOn(false); }; addEventListener("mousedown", f); return () => removeEventListener("mousedown", f); }, []);
  const pick = (s: string, p: P) => { setOn(false); setQ(""); input.current?.blur(); n.go(s, p); };
  const rows = [...hits.map(h => () => pick("player", { id: h.l.id, sec: String(h.s.t) })), ...cs.map(c => () => pick("course", { id: c.id }))];
  const type = (v: string) => { setQ(v); setAt(0); setOn(true); };
  const mark = (t: string) => { const x = t.toLowerCase().indexOf(k); return x < 0 ? t : <>{t.slice(0, x)}<mark className="bg-[#d5e2ec] text-inherit rounded-[3px]">{t.slice(x, x + k.length)}</mark>{t.slice(x + k.length)}</>; };
  const row = (x: number) => ({ id: "hit" + x, role: "option", "aria-selected": at === x, tabIndex: -1, onMouseEnter: () => setAt(x), onClick: rows[x], className: cx("w-full flex gap-3 items-center text-left px-3 py-2.5 rounded-xl", at === x && "bg-[#2e425a]") });
  return (
    <div ref={box} className="flex-1 min-w-0 flex justify-end xl:px-2">
      <button aria-label={L("Search lectures", "लेक्चर खोजें")} onClick={() => { setOn(true); setTimeout(() => input.current?.focus(), 30); }} className={cx("sm:hidden size-10 grid place-items-center rounded-lg", on && "hidden")}><Search size={21} /></button>
      <div className={cx("sm:relative sm:block w-full max-w-lg", on ? "max-sm:absolute max-sm:inset-x-0 max-sm:top-0 max-sm:max-w-none max-sm:bg-night max-sm:px-3 max-sm:py-2.5 max-sm:z-10" : "max-sm:hidden")}>
        <form role="search" className="searchbox !border-transparent text-ink h-11 pl-5 pr-1" onSubmit={e => { e.preventDefault(); if (rows[at]) rows[at](); else input.current?.focus(); }}>
          <input ref={input} value={q} role="combobox" aria-expanded={on && k.length > 1} aria-controls="hits" aria-activedescendant={on && rows.length ? "hit" + at : undefined} autoComplete="off" onFocus={() => setOn(true)} onChange={e => type(e.target.value)} onKeyDown={e => { if (e.key === "Escape") { setOn(false); input.current?.blur(); } if (rows.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); setAt((at + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length); } }} aria-label={L("Search inside lectures", "लेक्चर के अंदर खोजें")} placeholder={L("Search any topic", "कोई भी विषय खोजें")} />
          {(q || on) && <button type="button" aria-label={L("Clear", "हटाएँ")} onClick={() => { if (q) { type(""); input.current?.focus(); } else setOn(false); }} className={cx("size-8 grid place-items-center rounded-full text-mute hover:bg-cloud shrink-0", !q && "sm:hidden")}><X size={17} /></button>}
          <button type="submit" aria-label={L("Search", "खोजें")} className="size-9 grid place-items-center rounded-full bg-brand hover:bg-brand2 text-white shrink-0"><Search size={17} strokeWidth={2.4} /></button>
        </form>
        {on && k.length > 1 && <div id="hits" role={rows.length ? "listbox" : undefined} aria-label={L("Results", "नतीजे")} className="a-pop absolute right-0 left-0 sm:left-auto sm:w-[max(100%,420px)] max-sm:inset-x-3 top-[52px] max-sm:top-[68px] bg-white text-ink border border-line rounded-2xl shadow-pop p-2 max-h-[70dvh] overflow-y-auto">
          {hits.length > 0 && <p className="px-3 pt-2 pb-1 text-sm text-mute">{L("Opens at the exact minute", "ठीक उसी मिनट पर खुलेगा")}</p>}
          {hits.map(({ l, s }, x) => <button key={l.id + s.t} {...row(x)}><img src={`/v/${clipOf(l.teacher).v}.jpg`} alt="" className="w-16 h-10 object-cover shrink-0 rounded-md" style={{ objectPosition: clipOf(l.teacher).x }} /><span className="flex-1 min-w-0"><span className="font-medium block truncate">{mark(s.title)}</span><span className="text-mute text-sm block truncate">{mark(l.title)}, {l.teacher}</span></span><span className="num font-semibold text-sm text-brand bg-[#2e425a] rounded-md px-2 py-1 flex items-center gap-1"><Play size={10} fill="currentColor" />{clock(s.t)}</span></button>)}
          {cs.length > 0 && <p className="px-3 pt-3 pb-1 text-sm text-mute">{L("Courses", "कोर्स")}</p>}{cs.map((c, y) => <button key={c.id} {...row(hits.length + y)}><span className="size-8 rounded-lg bg-[#2e425a] text-violet grid place-items-center shrink-0"><BookOpen size={16} /></span><span className="font-medium truncate">{mark(c.title)}</span></button>)}
          {!rows.length && <p className="px-3 py-4 text-mute">{L("Nothing found. Try a chapter name.", "कुछ नहीं मिला। अध्याय का नाम लिखें।")}</p>}
        </div>}
      </div>
    </div>
  );
}

/** For whoever is presenting: things that happen to a device, not on the site. */
function DemoTools({ shot, setShot }: { shot: boolean; setShot: (v: boolean) => void }) {
  const n = useNav(), L = useL(), [o, setO] = useState(false);
  return <div className="fixed left-3 bottom-3 z-[66] max-lg:hidden">{o && <div className="a-pop mb-2 w-72 bg-white border border-line rounded-xl shadow-pop p-4 grid gap-3"><div><b className="font-semibold">Demo controls</b><p className="text-sm text-mute">Only for presenting. Students never see this.</p></div>{([["Internet", !n.offline, () => n.setOffline(!n.offline)], ["Record the screen", shot, () => setShot(!shot)]] as [string, boolean, () => void][]).map(([l, v, f]) => <div key={l} className="flex justify-between items-center"><span>{l}</span><Switch label={l} on={v} onChange={f} /></div>)}<Btn small kind="line" onClick={() => notify({ title: L("Class starts in 10 minutes", "क्लास 10 मिनट में शुरू होगी"), body: "Ionic equilibrium, part 1", to: "me", go: ["timetable"] })}>Send a notification</Btn><Btn small kind="line" onClick={() => { resetDemo(); n.reset("login"); }}>Reset sample data</Btn><Link href="/panels" className="text-center underline underline-offset-4">All panels</Link></div>}<button aria-expanded={o} onClick={() => setO(!o)} title="Demo controls" aria-label="Demo controls" className="size-10 grid place-items-center bg-white border border-line shadow-card rounded-full"><Settings2 size={18} /></button></div>;
}
function Notice({ icon, title, text, action, foot }: { icon: ReactNode; title: string; text: string; action?: ReactNode; foot?: string }) {
  return <div className="flex-1 min-h-dvh flex flex-col"><div className="wrap py-5"><Logo /></div><div className="flex-1 grid place-items-center px-5 pb-24"><div className="text-center max-w-lg"><span className="size-20 rounded-full bg-[#2e425a] text-brand inline-grid place-items-center">{icon}</span><h1 className="wide text-3xl sm:text-4xl mt-6 mb-3">{title}</h1><p className="text-lg text-mute mb-7">{text}</p>{action}{foot && <p className="mt-6 text-mute">{foot}</p>}</div></div></div>;
}

const W = "w-full max-w-[var(--w)] mx-auto px-5 sm:px-8";
export const Wide = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx(W, className)}>{children}</div>;
/** The dark band that opens a main page. The photo keeps a clean slanted edge. */
export function Band({ title, sub, photo, video, x, children }: { title: string; sub?: string; photo?: string; video?: string; x?: string; children?: ReactNode }) {
  const art = "slant absolute right-0 top-0 h-full w-[40%] object-cover max-md:hidden";
  return <section className="relative overflow-hidden bg-night text-white">{video ? <Clip v={video} x={x} className={art} /> : photo && <img src={`/v/${photo}.jpg`} alt="" className={art} style={{ objectPosition: x }} />}<Wide className="relative py-9 sm:py-14"><div className={photo || video ? "md:max-w-[56%]" : ""}><h1 className="wide text-[38px] sm:text-[56px]">{title}</h1>{sub && <p className="text-white/75 sm:text-lg mt-3 max-w-[52ch]">{sub}</p>}{children}</div></Wide></section>;
}
const plain = (s: string) => AUTH.includes(s) || SOLO.includes(s);
/** The back arrow sits in the page's top-left corner, outside the centred column; the title follows below. */
export function Top({ title, right, dark, sub }: { title: string; right?: ReactNode; dark?: boolean; sub?: string }) {
  const n = useNav(), L = useL(), old = plain(n.s);
  const back = <button aria-label="Back" title={L("Back", "पीछे")} onClick={n.back} className={cx("size-11 grid place-items-center rounded-full shrink-0", old && !dark ? "border border-line hover:border-ink" : "bg-white/10 hover:bg-white/20")}><ArrowLeft size={20} /></button>;
  const head = <div className="flex-1 min-w-0"><h1 className={dark ? "text-lg truncate" : old ? "text-2xl sm:text-[28px]" : "wide text-2xl sm:text-[30px]"}>{title}</h1>{sub && <p className="text-white/75 mt-1">{sub}</p>}</div>;
  if (dark) return <header className="shrink-0 flex items-center gap-4 px-4 py-3 text-white">{back}{head}{right}</header>;
  return <header className={cx("shrink-0", !old && "bg-night text-white")}><div className="px-4 pt-4">{back}</div>{(title || sub || right) && <Wide className="flex items-center gap-4 pt-2 pb-6">{head}{right}</Wide>}{!title && !sub && !right && <div className="pb-4" />}</header>;
}
/** Wide pages lay out their own cards. Single-column pages get one white sheet. */
export function Body({ children, className }: { children: ReactNode; className?: string }) {
  const { s } = useNav();
  return plain(s) || WIDE.includes(s) ? <Wide className={cx("pb-14", !plain(s) && "pt-8", className)}>{children}</Wide> : <div className="page w-full max-w-[var(--w)] mx-auto px-4 sm:px-8 pt-5 sm:pt-8 pb-6 lg:pb-16"><div className={cx("p-5 sm:p-8 lg:p-10", className)}>{children}</div></div>;
}
export const Foot = ({ children }: { children: ReactNode }) => { const { s } = useNav(); return <div className={cx("foot sticky lg:static bottom-0 z-30 border-t border-line lg:border-0 mt-auto lg:mt-0 bg-white", !plain(s) && "lg:bg-transparent")}><Wide className="py-4 lg:pt-0 lg:pb-14"><div>{children}</div></Wide></div>; };
export { clock, Modal };
