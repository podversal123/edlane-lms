"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Menu, Play, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Clip } from "@/components/board";
import { offPct, TEACHER } from "@/components/course-card";
import { Footer } from "@/components/footer";
import { Connect } from "@/components/landing/connect";
import { Journey } from "@/components/landing/story";
import type { Scene, Shape } from "@/components/landing/flock";
import { Btn, cx, Logo, Tex } from "@/components/ui";
import { seed, type Subject } from "@/lib/seed";
import { clock, inr, isRight, rankOf, cohort, set } from "@/lib/store";

const S = seed(), Q = S.questions[0], LEC = S.lectures[1], DOUBT = S.doubts.find(d => d.id === "db1")!;
type Go = (u: string) => void;
const WRAP = "mx-auto w-full max-w-[1760px] px-5 sm:px-12";

function PhoneForm({ go, dark }: { go: Go; dark?: boolean }) {
  const [ph, setPh] = useState("");
  return <form className={cx("w-full max-w-[440px] bg-white rounded-full p-1.5 flex items-center text-ink border", dark ? "border-transparent" : "border-[#c9c5d6]")} onSubmit={e => { e.preventDefault(); go("/student?s=login" + (ph ? "&ph=" + ph : "")); }}><span className="pl-5 pr-3 font-medium">+91</span><input value={ph} onChange={e => setPh(e.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" aria-label="Mobile number" placeholder="Mobile number" className="flex-1 min-w-0 h-12 text-base outline-none num bg-transparent" /><Btn type="submit" kind="main" className="!min-h-12 shrink-0 !rounded-full !px-6">Start free</Btn></form>;
}

const SUBJECT: Record<Subject, Shape> = { Physics: "atom", Chemistry: "molecule", Maths: "wave", Biology: "helix" };
const PILL = "h-11 px-5 rounded-full border font-medium transition-colors";

/** The score simulator itself, working on the sample test: same marks, same ranks as the one inside. */
function WhatIf() {
  const a = S.attempts[0], t = S.tests.find(x => x.id === a.testId)!, bad = t.qids.map(id => S.questions.find(q => q.id === id)!).filter(q => !isRight(q, a.answers[q.id])), topics = [...new Set(bad.map(q => q.topic))], [on, setOn] = useState<string[]>([topics[0]]);
  const gain = (x: string) => bad.filter(q => q.topic === x).reduce((s, q) => s + t.pos + (a.answers[q.id]?.length ? t.neg : 0), 0), score = a.score + on.reduce((s, x) => s + gain(x), 0), full = t.qids.length * t.pos, all = cohort(t), N = 24;
  const slot = (x: number) => Math.min(N - 1, Math.max(0, Math.floor(x / full * N))), bins = Array.from({ length: N }, (_, i) => all.filter(x => slot(x) === i).length), top = Math.max(...bins), me = slot(score);
  return <div className="bg-white text-ink rounded-[28px] overflow-hidden w-full max-w-[640px]"><div className="px-6 sm:px-9 pt-7 sm:pt-8">
    <div className="flex justify-between items-end"><p><span className="text-mute block">Marks</span><span className="hd num text-[56px] sm:text-[72px] leading-none font-medium">{score}</span><span className="text-mute num text-xl"> / {full}</span></p><p className="text-right" aria-live="polite"><span className="text-mute block">Rank in {all.length}</span><span className="hd num text-[56px] sm:text-[72px] leading-none font-medium text-brand">{rankOf(t, score)}</span></p></div>
    <div role="img" aria-label={`Marks of a sample batch. You are at ${score}.`} className="relative flex items-end gap-[3px] h-28 sm:h-32 mt-9">{bins.map((n, i) => <span key={i} className="flex-1 rounded-t-[3px] transition-colors duration-500" style={{ height: `${Math.max(3, n / top * 78)}%`, background: i < me ? "#cdb8ff" : i === me ? "#6d28d9" : "#e4e3e9" }} />)}
      <span className="absolute inset-y-0 w-0 transition-[left] duration-500 ease-out border-l-2 border-ink" style={{ left: `${(me + .5) / N * 100}%` }}><b className={cx("absolute -top-6 text-sm font-semibold", me > N - 4 ? "right-0" : "-left-3")}>You</b></span></div></div>
    <div className="border-t border-line px-6 sm:px-9 py-2">{topics.map(x => { const o = on.includes(x); return <button key={x} role="checkbox" aria-checked={o} onClick={() => setOn(o ? on.filter(y => y !== x) : [...on, x])} className="w-full flex items-center gap-4 min-h-14 border-b border-line last:border-0 text-left text-lg"><span className={cx("size-6 rounded-md border-2 grid place-items-center shrink-0", o ? "bg-brand border-brand text-white" : "border-[#8d8a99]")}>{o && <Check size={16} strokeWidth={3} />}</span><span className="flex-1 font-medium">{x}</span><span className="num font-semibold text-ok">+{gain(x)}</span></button>; })}</div></div>;
}

/** The page opens on film of a student at work. Below it, one 3D scene stays behind the text: scrolling and answering change the shape the paper planes hold. */
function Story({ go }: { go: Go }) {
  const canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLDivElement>(null), [sub, setSub] = useState<Subject>("Physics"), [pick, setPick] = useState<string | null>(null), right = pick === Q.answer[0];
  const scenes: Scene[] = [
    { shape: "swarm", wide: [2, -10.5, 1], tall: [0, -9, .5] },
    { shape: SUBJECT[sub], wide: [-4.4, -.1, .95], tall: [0, 2.2, .52] },
    { shape: pick === null ? "ask" : right ? "tick" : "play", wide: [4.7, 0, 1], tall: [0, 2.55, .41] },
    { shape: "swarm", wide: [0, -10.5, 1], tall: [0, -9, .5] },
    { shape: "swarm", wide: [0, -10.5, 1], tall: [0, -9, .5] },
  ], now = useRef(scenes);
  useEffect(() => { now.current = scenes; });
  useEffect(() => { let stop: (() => void) | undefined, gone = false; import("@/components/landing/flock").then(({ startFlock }) => { if (gone || !canvas.current || !root.current) return; const els = [...root.current.querySelectorAll("[data-scene]")]; try { stop = startFlock(canvas.current, () => els.map((el, i) => ({ el, scene: now.current[i] }))); } catch { /* No WebGL: the sky and the text still work. */ } }); return () => { gone = true; stop?.(); }; }, []);
  // Text dissolves under the menu; the planes behind it stay whole.
  useEffect(() => {
    const els = [...root.current!.querySelectorAll<HTMLElement>("[data-scene] > div > *")];
    const f = () => { for (const el of els) { const y = el.getBoundingClientRect().top, cut = 62 - y; el.style.maskImage = y < 86 ? `linear-gradient(180deg, transparent ${cut}px, #000 ${cut + 24}px)` : ""; } };
    f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  const t = TEACHER[sub], free = S.lectures.find(l => l.teacher === t && l.free)!;
  const box = "relative min-h-dvh flex items-center max-md:items-end max-md:pb-14", gap = "h-[22vh]";
  return (
    <div ref={root} className="lp-sky text-white relative"><div className="sticky top-0 h-dvh overflow-hidden"><canvas ref={canvas} aria-hidden className="size-full block" /></div>
      <div className="relative -mt-[100dvh] pointer-events-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_form]:pointer-events-auto">
        <section data-scene className={box}><figure className="lp-film"><Clip v="hero" x="62%" label="A student listening to a lecture on a laptop and writing notes" className="size-full" /></figure><div className={cx(WRAP, "relative")}><h1 className="max-w-[10.5ch]">Learn from the question you got wrong</h1><p className="lead max-w-[42ch] mt-6">Live classes, tests and doubts for JEE, NEET and Boards. When you miss a question, Edlane plays the part of the lecture that teaches it.</p><div className="flex flex-wrap items-center gap-x-6 gap-y-4 mt-8"><Btn kind="white" className="!rounded-full !px-7" onClick={() => go("/student?s=login")}>Start free</Btn><a href="#courses" className="font-medium underline underline-offset-[6px] decoration-white/50 hover:decoration-white">See courses</a></div></div></section>
        <div className="h-[8vh]" />
        <section data-scene id="subjects" className={box}><div className={cx(WRAP, "md:pl-[54%]")}><h2>Pick a subject</h2><div role="tablist" aria-label="Subject" className="flex flex-wrap gap-2 mt-7">{(Object.keys(SUBJECT) as Subject[]).map(x => <button key={x} role="tab" aria-selected={x === sub} onClick={() => setSub(x)} className={cx(PILL, x === sub ? "bg-white border-white text-ink" : "border-white/35 hover:border-white")}>{x}</button>)}</div>
          <div className="mt-8 pt-5 border-t border-white/30 max-w-[460px]"><p className="lead">The first {sub} lecture is free: {free.title}, <span className="num">{Math.round(free.dur / 60)}</span> minutes.</p><Link href={"/student?s=player&id=" + free.id} className="inline-flex items-center gap-2 mt-5 font-medium underline underline-offset-[6px] decoration-white/50 hover:decoration-white"><Play size={15} fill="currentColor" />Watch the free lecture</Link></div></div></section>
        <div className={gap} />
        <section data-scene id="how" className={box}><div className={WRAP}><h2>Answer this one</h2><p className="lead max-w-[36ch] mt-5"><Tex>{Q.text}</Tex></p>
          <div role="radiogroup" aria-label="Answer" className="grid grid-cols-2 gap-2.5 mt-7 max-w-[440px]">{Q.options.map((o, i) => { const k = String(i), on = pick === k; return <button key={k} role="radio" aria-checked={on} onClick={() => setPick(k)} className={cx("flex items-center gap-3 h-14 px-5 rounded-full border text-left", on ? "bg-white border-white text-ink" : "border-white/35 hover:border-white")}><b className="font-semibold">{"ABCD"[i]}</b><Tex>{o}</Tex></button>; })}</div>
          <div aria-live="polite" className="mt-6 min-h-[7.5rem] max-w-[440px]">{pick === null ? <p className="text-white/75">Pick any option and watch the question mark.</p> : right ? <p><b className="font-semibold">Right.</b> <Tex>{Q.solution}</Tex></p> : <><p><b className="font-semibold">Not quite.</b> This is taught from <span className="num">{clock(840)}</span> to <span className="num">{clock(1060)}</span> in the lecture {LEC.title}.</p><Link href="/student?s=player&id=l2&sec=840" className="inline-flex items-center gap-2 mt-3 font-medium underline underline-offset-[6px]"><Play size={15} fill="currentColor" />Play that part</Link></>}</div></div></section>
        <div className={gap} />
        <section data-scene className={cx(box, "max-lg:py-24 lg:pt-24 lg:pb-10")}><div className={cx(WRAP, "grid lg:grid-cols-2 gap-x-16 gap-y-10 items-center")}><div className="lg:order-2"><h2 className="max-w-[13ch]">See what one topic is worth</h2><p className="lead max-w-[40ch] mt-6">Here is a sample test result. Tick a topic to see the marks and rank if those answers had been right.</p><Link href="/student?s=simulator&id=a1" className="inline-block mt-8"><Btn kind="white" className="!rounded-full !px-7">Try the score simulator</Btn></Link></div><WhatIf /></div></section>
        <div className={gap} />
        <section data-scene id="doubt" className="relative min-h-dvh flex items-center py-24"><div className={cx(WRAP, "text-center grid justify-items-center")}><h2>Stuck? Ask right there</h2><p className="lead max-w-[46ch] mt-5 mb-10">Pause the lecture and send your doubt. The teacher sees the same second of the video.</p><Connect question={DOUBT.text} answer={DOUBT.replies[0].text} teacher={DOUBT.replies[0].by} sec={DOUBT.sec!} /><Link href={`/student?s=player&id=${DOUBT.lectureId}&sec=${DOUBT.sec}`} className="inline-block mt-6"><Btn kind="white" className="!rounded-full !px-7">Ask a doubt</Btn></Link></div></section>
      </div></div>
  );
}

const PHOTO: Record<string, { v: string; x: string }> = { c1: { v: "laptop", x: "100%" }, c2: { v: "lab", x: "50%" }, c3: { v: "writing", x: "50%" }, c4: { v: "desk", x: "50% 8%" }, c5: { v: "study", x: "30% 8%" } };
const EXAMS = ["JEE", "NEET", "Boards"] as const;
function Courses({ go }: { go: Go }) {
  const [x, setX] = useState<string>("JEE"), list = S.courses.filter(c => c.exam === x);
  const buy = (id: string, price: number) => { if (price) set(s => ({ cart: s.enrolled.includes(id) ? s.cart : [...new Set([...s.cart, id])] })); go("/student?s=course&id=" + id); };
  return (
    <section id="courses" className="bg-[#1c1333] text-white scroll-mt-[72px]"><div className={cx(WRAP, "pt-10 sm:pt-12 pb-16 sm:pb-24")}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 mb-8 sm:mb-10"><h2>Courses</h2><div role="tablist" aria-label="Exam" className="flex gap-2">{EXAMS.map(k => <button key={k} role="tab" aria-selected={x === k} onClick={() => setX(k)} className={cx("h-14 px-6 sm:px-9 rounded-full text-lg font-medium border-2 transition-colors", x === k ? "bg-white border-white text-ink" : "border-white/45 hover:border-white")}>{k}</button>)}</div></div>
      <div className={cx("grid gap-5", list.length > 1 && "lg:grid-cols-[1.35fr_1fr]")}>{list.map((c, i) => { const p = PHOTO[c.id] ?? PHOTO.c4, wide = !i; return <article key={c.id} className={cx("overflow-hidden rounded-[28px] bg-white text-ink flex flex-col sm:min-h-[540px]", wide && "sm:grid sm:grid-cols-[1fr_1.1fr]")}>
        <div className={cx("relative shrink-0 h-60", wide ? "sm:h-auto sm:order-2" : "sm:h-auto sm:flex-1")}><img src={`/v/${p.v}.jpg`} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" style={{ objectPosition: p.x }} /></div>
        <div className={cx("p-6 sm:p-9 flex flex-col gap-7", wide && "flex-1 sm:justify-between")}><div><h3 className="!text-[clamp(28px,2.7vw,42px)] max-w-[12ch]"><button className="text-left hover:underline underline-offset-8 decoration-2" onClick={() => go("/student?s=course&id=" + c.id)}>{c.title}</button></h3><p className="mt-3 text-mute leading-relaxed max-w-[40ch]">{c.about}</p></div>
          <div className="flex flex-wrap items-end justify-between gap-4"><p className="num">{c.price ? <><s className="text-mute">{inr(c.mrp)}</s> <span className="font-medium text-ok">{offPct(c)}% off</span><b className="block text-4xl font-semibold tracking-tight">{inr(c.price)}</b></> : <b className="text-4xl font-semibold">Free</b>}</p><Btn kind="main" className="!rounded-full !px-7" onClick={() => buy(c.id, c.price)}>{c.price ? "Buy now" : "Start free"}</Btn></div></div>
      </article>; })}</div>
    </div></section>
  );
}

const NAV = [["#why", "Why Edlane"], ["#subjects", "Subjects"], ["#how", "Try a question"], ["#courses", "Courses"]] as const;
export default function Home() {
  const router = useRouter(), go: Go = u => router.push(u), [menu, setMenu] = useState(false), [day, setDay] = useState(false), content = useRef<HTMLDivElement>(null);
  useEffect(() => { const f = () => setDay((content.current?.getBoundingClientRect().top ?? 1e4) < innerHeight - 30); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  return (
    <div className="lp">
      <header className={cx("fixed inset-x-0 top-0 z-50 transition-colors duration-300", menu ? "bg-white text-ink border-b border-line" : day ? "bg-[#1c1333] text-white" : "text-white")}><div className={cx(WRAP, "h-[72px] flex items-center gap-4")}><Link href="/" className="mr-auto lg:mr-12"><Logo size={27} light={!menu} /></Link>
        <nav aria-label="Main" className="hidden lg:flex gap-8 flex-1">{NAV.map(([h, l]) => <a key={h} href={h} className="py-2 font-medium hover:underline underline-offset-[6px]">{l}</a>)}</nav>
        <Btn small kind={menu ? "main" : "white"} className="!min-h-10 !px-6 !rounded-full" onClick={() => go("/student?s=login")}>Log in</Btn><button aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className="lg:hidden size-11 -mr-2 grid place-items-center">{menu ? <X /> : <Menu />}</button></div>
        {menu && <nav aria-label="Mobile" className="lg:hidden bg-white border-t border-line px-5 pb-5 grid">{NAV.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)} className="py-3 text-xl font-medium">{l}</a>)}</nav>}</header>
      <main>
      <Story go={go} />
      <div ref={content} className="relative">
      <Journey />
      <Courses go={go} />

      <section className="bg-[#744ad2] text-white overflow-hidden"><div className={cx(WRAP, "relative pt-10 pb-20 sm:pt-14 sm:pb-28")}><h2 className="max-w-[12ch]">Watch one free lecture today</h2><p className="lead mt-5 mb-9 max-w-[36ch]">Enter your mobile number. We send a code, and the lecture opens.</p><PhoneForm go={go} dark />
        <svg aria-hidden viewBox="0 0 524 350" className="max-lg:hidden absolute right-12 top-1/2 -translate-y-1/2 h-[78%]"><path d="M0 34C136 30 238 92 262 196v154C212 236 118 144 0 34Z" fill="#cdb8ff" /><path d="M524 0C392 8 290 80 262 196v154C314 232 410 122 524 0Z" fill="#26242e" /><path d="M262 196v154c-14-32-32-62-54-90v-128c26 18 46 40 54 64Z" fill="#a98af0" /></svg></div></section>
      </div></main>
      <Footer publicOnly />
    </div>
  );
}
