"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Clip } from "@/components/board";
import { cx } from "@/components/ui";
import { seed } from "@/lib/seed";

const S = seed(), DOUBT = S.doubts.find(d => d.id === "db1")!, SESSION = S.sessions.find(s => s.id === "se1")!;

/** A story told by scrolling: the film holds still, the next moment slides up over it. The cards are the product's own sample data.
 *  There is no parent login, so the last chapter is advice and claims no feature. */
const CHAPTERS = [
  { v: "study", x: "30%", name: "Stuck", title: "One evening, a chapter stops making sense", body: "The child reads the same page again. Marks slip, and they go quiet. Usually it is one small idea that nobody has noticed.", label: "A student sitting with his notes, unsure",
    card: <><p className="text-mute text-sm">The doubt they have been holding</p><p className="mt-1 text-lg font-medium leading-snug">{DOUBT.text}</p></> },
  { v: "neha-story", x: "47%", name: "Ask", title: "So they ask, and a teacher answers", body: "No raising a hand in front of sixty others. The teacher sees the exact second of the lecture and starts from there. That is where trust begins.", label: "A teacher in front of a blackboard",
    card: <><p className="text-mute text-sm">{DOUBT.replies[0].by} replied</p><p className="mt-1 leading-snug">{DOUBT.replies[0].text}</p></> },
  { v: "mentor", x: "40%", name: "Talk", title: "Marks do not say why. A talk does", body: "In a one to one session a counsellor listens first. Then the two of them agree small next steps and a day to meet again.", label: "A mentor sitting with a student at a desk",
    card: <><p className="text-mute text-sm">From a sample session</p><p className="mt-1 font-medium leading-snug">“{SESSION.topic}”</p><ul className="mt-2 grid gap-1.5">{SESSION.actions.slice(0, 2).map(a => <li key={a.text} className="flex gap-2 leading-snug"><Check size={18} strokeWidth={3} className="text-ok shrink-0 mt-0.5" />{a.text}</li>)}</ul></> },
  { v: "home", x: "55%", name: "Home", title: "At home, someone asks about the day", body: "Parents need not teach Physics. Sit close, listen before advising, and notice the effort as much as the score.", label: "A mother sitting beside her son while he studies",
    card: <><p className="text-mute text-sm">A question for tonight</p><p className="mt-1 text-lg font-medium leading-snug">“What felt hard today?”</p></> },
];
const N = CHAPTERS.length, clamp = (x: number) => Math.max(0, Math.min(1, x));

export function Journey() {
  const track = useRef<HTMLDivElement>(null), films = useRef<(HTMLDivElement | null)[]>([]), bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [at, setAt] = useState(0), [seen, setSeen] = useState(false);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = track.current!.getBoundingClientRect(), f = clamp(-(r.top - 72) / (r.height - (innerHeight - 72))) * N;
      let now = 0;
      films.current.forEach((el, i) => {
        // Each moment waits, then wipes up over the one before in the last part of its scroll.
        const k = i ? clamp((f - (i - .32)) / .32) : 1;
        if (k > .5) now = i;
        if (el) { el.style.clipPath = `inset(${(1 - k) * 100}% 0 0 0)`; (el.firstElementChild as HTMLElement).style.scale = String(1.12 - .12 * clamp((f - i + .32) / 1.32)); }
      });
      bars.current.forEach((el, i) => { if (el) el.style.scale = `${clamp(f - i)} 1`; });
      setAt(now); setSeen(r.top < innerHeight && r.bottom > 0);
    };
    const on = () => { raf ||= requestAnimationFrame(draw); };
    draw(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  const jump = (i: number) => { const el = track.current!, top = el.getBoundingClientRect().top + scrollY - 72; scrollTo({ top: top + (el.offsetHeight - (innerHeight - 72)) * (i + .35) / N, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

  return (
    <section id="why" className="bg-night text-white scroll-mt-[72px]">
      <div className="mx-auto w-full max-w-[1760px] px-5 sm:px-12 pt-24 pb-12 border-t border-white/15"><h2 className="max-w-[14ch]">No child should be stuck alone</h2><p className="lead mt-5 max-w-[46ch]">This is why we are building Edlane. Lectures and tests show where a child is. People help them move.</p></div>
      <div ref={track} style={{ height: `${N * 115}vh` }}>
        <div className="sticky top-[72px] h-[calc(100dvh-72px)] overflow-hidden grid grid-rows-[46%_1fr] md:grid-rows-1 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <div className="relative order-2 md:order-1 flex flex-col min-h-0">
            <div className="relative flex-1">{CHAPTERS.map((c, i) => <div key={c.name} aria-hidden={i !== at} className={cx("absolute inset-0 flex flex-col justify-center px-5 sm:px-12 transition-[opacity,translate] duration-500", i === at ? "opacity-100 translate-y-0 delay-150" : cx("opacity-0 pointer-events-none", i < at ? "-translate-y-10" : "translate-y-10"))}><h3 className="!text-[clamp(28px,min(3.6vw,7vh),60px)] max-w-[15ch]">{c.title}</h3><p className="lead mt-3 md:mt-6 max-w-[38ch] text-white/80 max-md:!text-[15px]">{c.body}</p></div>)}</div>
            <nav aria-label="Story" className="grid grid-cols-4 gap-2 px-5 sm:px-12 pb-5 md:pb-10">{CHAPTERS.map((c, i) => <button key={c.name} onClick={() => jump(i)} aria-current={i === at ? "step" : undefined} className={cx("text-left pt-1 text-sm font-medium transition-colors", i === at ? "text-white" : "text-white/55 hover:text-white")}><span className="block h-[3px] rounded-full bg-white/20 overflow-hidden mb-2.5"><span ref={el => { bars.current[i] = el; }} className="block h-full bg-lilac origin-left" style={{ scale: "0 1" }} /></span>{c.name}</button>)}</nav>
          </div>
          <div className="relative order-1 md:order-2 overflow-hidden md:rounded-tl-[36px]">
            {CHAPTERS.map((c, i) => <div key={c.name} ref={el => { films.current[i] = el; }} className="absolute inset-0 overflow-hidden" style={{ clipPath: i ? "inset(100% 0 0 0)" : undefined }}><div className="size-full"><Clip v={c.v} x={c.x} play={seen && Math.abs(i - at) < 1} label={c.label} className="size-full" /></div></div>)}
            {CHAPTERS.map((c, i) => <div key={c.name} aria-hidden={i !== at} className={cx("absolute left-8 bottom-8 w-[380px] max-md:hidden rounded-2xl bg-white text-ink p-5 shadow-pop transition-[opacity,translate] duration-500", i === at ? "opacity-100 translate-y-0 delay-300" : "opacity-0 translate-y-6 pointer-events-none")}>{c.card}</div>)}
          </div>
        </div>
      </div>
    </section>
  );
}
