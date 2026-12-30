"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Menu, Play, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Clip } from "@/components/board";
import { offPct, TEACHER } from "@/components/course-card";
import { Footer } from "@/components/footer";
import { Journey } from "@/components/landing/story";
import { Avatar, Btn, cx, Logo, Tex } from "@/components/ui";
import { seed, type Subject } from "@/lib/seed";
import { clock, inr, isRight, rankOf, cohort, set } from "@/lib/store";

const S = seed(), Q = S.questions[0], LEC = S.lectures[1], DOUBT = S.doubts.find(d => d.id === "db1")!;
type Go = (u: string) => void;
const WRAP = "mx-auto w-full max-w-[1760px] px-5 sm:px-12";
/** Every raised surface below the film is the same pane: white on the ice page, with a hairline. */
const PANE = "rounded-3xl border border-line bg-white";

function PhoneForm({ go, dark }: { go: Go; dark?: boolean }) {
  const [ph, setPh] = useState("");
  return <form className={cx("w-full max-w-[440px] bg-white rounded-full p-1.5 flex items-center text-ink border", dark ? "border-transparent" : "border-line")} onSubmit={e => { e.preventDefault(); go("/student?s=login" + (ph ? "&ph=" + ph : "")); }}><span className="pl-5 pr-3 font-medium">+91</span><input value={ph} onChange={e => setPh(e.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" aria-label="Mobile number" placeholder="Mobile number" className="flex-1 min-w-0 h-12 text-base outline-none num bg-transparent" /><Btn type="submit" kind="main" className="!min-h-12 shrink-0 !rounded-full !px-6">Start free</Btn></form>;
}

const SUBJECTS: Subject[] = ["Physics", "Chemistry", "Maths", "Biology"];

/** The score simulator itself, working on the sample test: same marks, same ranks as the one inside. */
function WhatIf() {
  const a = S.attempts[0], t = S.tests.find(x => x.id === a.testId)!, bad = t.qids.map(id => S.questions.find(q => q.id === id)!).filter(q => !isRight(q, a.answers[q.id])), topics = [...new Set(bad.map(q => q.topic))], [on, setOn] = useState<string[]>([topics[0]]);
  const gain = (x: string) => bad.filter(q => q.topic === x).reduce((s, q) => s + t.pos + (a.answers[q.id]?.length ? t.neg : 0), 0), score = a.score + on.reduce((s, x) => s + gain(x), 0), full = t.qids.length * t.pos, all = cohort(t), N = 24;
  const slot = (x: number) => Math.min(N - 1, Math.max(0, Math.floor(x / full * N))), bins = Array.from({ length: N }, (_, i) => all.filter(x => slot(x) === i).length), top = Math.max(...bins), me = slot(score);
  return <div className={cx(PANE, "overflow-hidden size-full")}><div className="px-6 sm:px-9 pt-7 sm:pt-8">
    <div className="flex justify-between items-end"><p><span className="text-mute block">Marks</span><span className="hd num text-[44px] sm:text-[52px] leading-none font-bold">{score}</span><span className="text-mute num text-xl"> / {full}</span></p><p className="text-right" aria-live="polite"><span className="text-mute block">Rank in {all.length}</span><span className="hd num text-[44px] sm:text-[52px] leading-none font-bold text-brand">{rankOf(t, score)}</span></p></div>
    <div role="img" aria-label={`Marks of a sample batch. You are at ${score}.`} className="relative flex items-end gap-[3px] h-28 sm:h-32 mt-9">{bins.map((n, i) => <span key={i} className="flex-1 rounded-t-[3px] transition-colors duration-500" style={{ height: `${Math.max(3, n / top * 78)}%`, background: i < me ? "color-mix(in srgb, var(--color-ink) 45%, transparent)" : i === me ? "#ff693d" : "color-mix(in srgb, var(--color-ink) 16%, transparent)" }} />)}
      <span className="absolute inset-y-0 w-0 transition-[left] duration-500 ease-out border-l border-ink/60" style={{ left: `${(me + .5) / N * 100}%` }}><b className={cx("absolute -top-6 text-sm font-semibold", me > N - 4 ? "right-0" : "-left-3")}>You</b></span></div></div>
    <div className="border-t border-line px-6 sm:px-9 py-2">{topics.map(x => { const o = on.includes(x); return <button key={x} role="checkbox" aria-checked={o} onClick={() => setOn(o ? on.filter(y => y !== x) : [...on, x])} className="w-full flex items-center gap-4 min-h-14 border-b border-line last:border-0 text-left text-lg"><span className={cx("size-6 rounded-md border-2 grid place-items-center shrink-0", o ? "bg-brand border-brand" : "border-ink/30")}>{o && <Check size={16} strokeWidth={3} />}</span><span className="flex-1 font-medium">{x}</span><span className="num font-semibold text-ok">+{gain(x)}</span></button>; })}</div></div>;
}

/** A full screen of film, the headline on its quiet side, and nothing else competing with them. */
function Hero({ go }: { go: Go }) {
  return (
    <section className="relative min-h-dvh flex items-center max-lg:flex-col max-lg:items-stretch pt-[72px] overflow-hidden bg-cloud text-ink">
      <figure className="lp-film"><Clip v="hero" x="62%" label="A student listening to a lecture on a laptop and writing notes" className="size-full" /></figure><span aria-hidden className="lp-circle" />
      <div className="lp-panel">
        <h1 className="rise">Learn from<br />the question<br /><mark className="lp-mark">you got wrong</mark></h1>
        <p className="rise [animation-delay:.12s] lp-note">Live classes, tests and doubts for JEE, NEET and Boards.</p>
        <div className="rise [animation-delay:.24s] flex flex-wrap items-center gap-4 mt-7"><Btn kind="gold" className="!rounded-full !px-9 !min-h-14 !text-base" onClick={() => go("/student?s=login")}>Start free</Btn><a href="#courses" className="ice-fill rounded-full px-9 min-h-14 inline-flex items-center font-semibold border transition-colors">See courses</a></div>
      </div>
    </section>
  );
}

/** One thing to try: its own screen, words on one side and the real thing on the other, sliding in as it arrives. */
function Show({ id, title, lead, flip, children }: { id?: string; title: string; lead: string; flip?: boolean; children: React.ReactNode }) {
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const s = el.current!;
    if (s.getBoundingClientRect().top > innerHeight * 0.8) s.classList.add("armed");
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { s.classList.add("in"); eye.disconnect(); } }, { threshold: 0.25 });
    eye.observe(s);
    return () => eye.disconnect();
  }, []);
  return (
    <section ref={el} id={id} className="show scroll-mt-[72px] bg-night text-white overflow-hidden">
      <div className={cx(WRAP, "show-wrap grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20 items-center")}>
        <div className={cx("show-words", flip && "lg:order-2")}><h2 className="max-w-[12ch]">{title}</h2><p className="lead mt-4 max-w-[40ch] text-mute">{lead}</p></div>
        <div className="show-body min-w-0">{children}</div>
      </div>
    </section>
  );
}
const step = (i: number) => ({ "--i": i }) as React.CSSProperties;

function Try() {
  const [pick, setPick] = useState<string | null>(null), right = pick === Q.answer[0];
  return (
    <>
      <Show id="how" title="Answer this one" lead="A real question from the sample test. Pick an option and see the answer at once.">
        <p className="pop text-xl sm:text-2xl leading-relaxed font-semibold" style={step(0)}><Tex>{Q.text}</Tex></p>
        <div role="radiogroup" aria-label="Answer" className="grid sm:grid-cols-2 gap-3 mt-7">{Q.options.map((o, i) => { const k = String(i), on = pick === k; return <button key={k} role="radio" aria-checked={on} onClick={() => setPick(k)} style={step(i + 1)} className={cx("pop solid flex items-center gap-4 h-[72px] px-5 rounded-2xl text-left text-lg", on && "on")}><b className="size-9 shrink-0 rounded-xl grid place-items-center bg-night text-white">{"ABCD"[i]}</b><Tex>{o}</Tex></button>; })}</div>
        <div aria-live="polite" className="pop mt-6 min-h-[5rem]" style={step(5)}>{pick === null ? <p className="text-mute">Pick any option to see the answer.</p> : right ? <p><b className="font-semibold">Right.</b> <Tex>{Q.solution}</Tex></p> : <><p><b className="font-semibold">Not quite.</b> This is taught from <span className="num">{clock(840)}</span> to <span className="num">{clock(1060)}</span> in the lecture {LEC.title}.</p><Link href="/student?s=player&id=l2&sec=840" className="inline-flex items-center gap-2 mt-3 font-semibold underline underline-offset-4 decoration-brand"><Play size={15} fill="currentColor" />Play that part</Link></>}</div>
      </Show>

      <Show id="subjects" flip title="Watch a free lecture" lead="One lecture in each subject is open to everyone. No payment needed.">
        <ul className="grid gap-3">{SUBJECTS.map((sub, i) => { const t = TEACHER[sub], free = S.lectures.find(l => l.teacher === t && l.free)!; return <li key={sub} className="pop" style={step(i)}><Link href={"/student?s=player&id=" + free.id} className="solid group flex items-center gap-4 px-5 py-4 rounded-2xl"><span className="size-12 shrink-0 rounded-full grid place-items-center bg-night text-white transition-colors group-hover:bg-brand"><Play size={16} fill="currentColor" /></span><span className="min-w-0 flex-1"><span className="block text-lg font-bold">{sub}</span><span className="block text-sm text-mute">{free.title}</span></span><span className="num text-sm text-mute whitespace-nowrap">{Math.round(free.dur / 60)} min</span></Link></li>; })}</ul>
      </Show>

      <Show title="See your rank" lead="Tick a topic you could fix and watch your marks and rank move.">
        <div className="pop rank" style={step(0)}><WhatIf /></div>
        <Link href="/student?s=simulator&id=a1" style={step(2)} className="pop ice-fill mt-5 inline-flex items-center rounded-full border px-7 min-h-12 font-semibold">Try the full score simulator</Link>
      </Show>

      <Show flip title="Stuck? Ask right there" lead="Pause the lecture and send your doubt. The teacher sees the same second of the video.">
        <div className="flex flex-col gap-5">
          <p className="pop solid self-end max-w-[85%] rounded-3xl rounded-br-md px-6 py-5 text-lg" style={step(0)}>{DOUBT.text}</p>
          <div className="pop self-start flex gap-3 max-w-[92%]" style={step(3)}><Avatar name={DOUBT.replies[0].by} size={44} /><p className="solid rounded-3xl rounded-bl-md px-6 py-5 text-lg"><b className="block font-bold text-sm">{DOUBT.replies[0].by}, at {clock(DOUBT.sec!)}</b>{DOUBT.replies[0].text}</p></div>
          <Link href={`/student?s=player&id=${DOUBT.lectureId}&sec=${DOUBT.sec}`} className="pop self-start mt-2" style={step(5)}><Btn kind="main" className="!rounded-full !px-8">Ask a doubt</Btn></Link>
        </div>
      </Show>
    </>
  );
}

const EXAMS = ["JEE", "NEET", "Boards"] as const;
function Courses({ go }: { go: Go }) {
  const [x, setX] = useState<string>("JEE"), list = S.courses.filter(c => c.exam === x);
  const buy = (id: string, price: number) => { if (price) set(s => ({ cart: s.enrolled.includes(id) ? s.cart : [...new Set([...s.cart, id])] })); go("/student?s=course&id=" + id); };
  return (
    <section id="courses" className="bg-cloud scroll-mt-[72px] text-ink"><div className={cx(WRAP, "pt-4 md:pt-0 pb-6")}>
      <div className="flex flex-wrap items-end justify-between gap-6 mb-8"><h2>Courses</h2><div role="tablist" aria-label="Exam" className="flex gap-1 rounded-full border border-line bg-white p-1.5">{EXAMS.map(k => <button key={k} role="tab" aria-selected={x === k} onClick={() => setX(k)} className={cx("h-11 px-6 rounded-full font-semibold transition-colors", x === k ? "bg-ink text-white" : "text-mute hover:text-ink")}>{k}</button>)}</div></div>
      <div className={cx("grid md:grid-cols-2 gap-5", list.length > 2 && "lg:grid-cols-3")}>{list.map(c => <article key={c.id} className={cx(PANE, "flex flex-col p-7 sm:p-9 transition-colors hover:border-brand")}>
        <p className="flex flex-wrap gap-2 text-sm font-semibold">{c.subjects.map(x => <span key={x} className="bg-ink rounded-full px-3 py-1">{x}</span>)}</p>
        <h3 className="mt-3"><button className="text-left hover:text-brand" onClick={() => go("/student?s=course&id=" + c.id)}>{c.title}</button></h3>
        <p className="mt-3 text-mute max-w-[46ch]">{c.about}</p>
        <div className="mt-auto pt-10"><div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6"><p className="num">{c.price ? <><s className="text-mute">{inr(c.mrp)}</s> <span className="font-medium text-brand">{offPct(c)}% off</span><b className="block text-4xl font-semibold tracking-tight">{inr(c.price)}</b></> : <b className="text-4xl font-semibold">Free</b>}</p><Btn kind="main" className="!rounded-full !px-8 !min-h-12" onClick={() => buy(c.id, c.price)}>{c.price ? "Buy now" : "Start free"}</Btn></div></div>
      </article>)}</div>
    </div></section>
  );
}

const NAV = [["#how", "Try a question"], ["#subjects", "Subjects"], ["#why", "Why Edlane"], ["#courses", "Courses"]] as const;
export default function Home() {
  const router = useRouter(), go: Go = u => router.push(u), [menu, setMenu] = useState(false);
  return (
    <div className="lp">
      <header className={cx("fixed inset-x-0 top-0 z-50 transition-colors duration-300", menu ? "bg-white border-b border-line" : "bg-cloud")}><div className={cx(WRAP, "h-[72px] flex items-center gap-4")}><Link href="/" className="mr-auto lg:mr-12"><Logo size={27} /></Link>
        <nav aria-label="Main" className="hidden lg:flex gap-8 flex-1">{NAV.map(([h, l]) => <a key={h} href={h} className="py-2 font-medium hover:underline underline-offset-[6px]">{l}</a>)}</nav>
        <Btn small kind="main" className="!min-h-10 !px-6 !rounded-full !bg-ink !text-night" onClick={() => go("/student?s=login")}>Log in</Btn><button aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className="lg:hidden size-11 -mr-2 grid place-items-center">{menu ? <X /> : <Menu />}</button></div>
        {menu && <nav aria-label="Mobile" className="lg:hidden bg-white border-t border-line px-5 pb-5 grid">{NAV.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)} className="py-3 text-xl font-medium">{l}</a>)}</nav>}</header>
      <main>
      <Hero go={go} />
      <Try />
      <div className="relative">
      <Journey />
      <Courses go={go} />

      </div></main>
      {/* The last screen: the invitation and the footer share one window below the header. */}
      <div className="lp-end">
      <section className="bg-night text-white overflow-hidden"><div className={cx("mx-auto w-full max-w-[1760px] px-5 sm:px-12", "relative pt-10 pb-20 sm:pt-14 sm:pb-28")}><h2 className="max-w-[12ch]">Watch one free lecture today</h2><p className="lead mt-5 mb-9 max-w-[36ch]">Enter your mobile number. We send a code, and the lecture opens.</p><PhoneForm go={go} dark />
        <svg aria-hidden viewBox="0 0 524 350" className="max-lg:hidden absolute right-12 top-1/2 -translate-y-1/2 h-[78%]"><path d="M0 34C136 30 238 92 262 196v154C212 236 118 144 0 34Z" fill="#e9f0f5" /><path d="M524 0C392 8 290 80 262 196v154C314 232 410 122 524 0Z" fill="#ff693d" /><path d="M262 196v154c-14-32-32-62-54-90v-128c26 18 46 40 54 64Z" fill="#e9f0f5" /></svg></div></section>
      <Footer publicOnly className="lp-foot" />
      </div>
    </div>
  );
}
