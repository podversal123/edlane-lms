"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Pause } from "lucide-react";
import { Clip } from "@/components/board";
import { cx } from "@/components/ui";
import { clock } from "@/lib/store";

/** One doubt, start to finish: asked, sent, answered, sent back, understood. */
const STEPS = [2200, 1800, 2600, 1800, 3600];

/** The two flight paths in pixels: side by side on a wide screen, top to bottom on a narrow one. */
const paths = (w: number, h: number) => matchMedia("(min-width: 768px)").matches
  ? [`M4 ${h * .4} Q${w / 2} ${-h * .08} ${w - 4} ${h * .4}`, `M${w - 4} ${h * .6} Q${w / 2} ${h * 1.08} 4 ${h * .6}`]
  : [`M${w * .38} 4 Q${w * .04} ${h / 2} ${w * .38} ${h - 4}`, `M${w * .62} ${h - 4} Q${w * .96} ${h / 2} ${w * .62} 4`];

function Person({ who, role, on, children, media }: { who: string; role: string; on: boolean; children: React.ReactNode; media: React.ReactNode }) {
  return <div className="w-full max-w-[420px] justify-self-center">
    <div className={cx("relative aspect-[4/3] md:max-h-[36vh] w-full rounded-[28px] overflow-hidden border-4 transition-colors duration-500", on ? "border-lilac" : "border-white/15")}>{media}
      <span className="absolute left-3 bottom-3 rounded-full bg-white text-ink px-4 py-1.5 text-sm text-left"><b className="font-semibold">{who}</b> <span className="text-mute">{role}</span></span></div>
    <div className="min-h-[8.5rem] pt-4 text-left">{children}</div>
  </div>;
}

const Bubble = ({ show, lilac, children }: { show: boolean; lilac?: boolean; children: React.ReactNode }) =>
  <p className={cx("rounded-3xl px-5 py-3.5 leading-snug transition-[opacity,translate] duration-500", lilac ? "bg-lilac text-night" : "bg-white text-ink", show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3")}>{children}</p>;

export function Connect({ question, answer, teacher, sec }: { question: string; answer: string; teacher: string; sec: number }) {
  const root = useRef<HTMLDivElement>(null), link = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0), [seen, setSeen] = useState(false), [box, setBox] = useState({ w: 0, h: 0 }), [still, setStill] = useState(false);
  useEffect(() => {
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: .25 }); io.observe(root.current!);
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height })); ro.observe(link.current!);
    return () => { io.disconnect(); ro.disconnect(); };
  }, []);
  useEffect(() => { if (!seen || still) return; const id = setTimeout(() => setStep(s => (s + 1) % STEPS.length), STEPS[step]); return () => clearTimeout(id); }, [step, seen, still]);

  const at = still ? 4 : step, d = box.w ? paths(box.w, box.h) : [], flying = at === 1 ? 0 : at === 3 ? 1 : -1;
  return (
    <div ref={root} className="w-full max-w-[1180px] grid md:grid-cols-[1fr_minmax(200px,.8fr)_1fr] items-start gap-x-4 gap-y-2">
      <Person who="You" role="Student" on={at === 0 || at === 4} media={<Clip v="online" x="45%" play={seen} className="size-full" label="A student watching a class on a laptop and taking notes" />}>
        {at < 4 ? <Bubble show>{question}</Bubble> : <Bubble show lilac><span className="flex items-center gap-2 font-semibold"><Check size={18} strokeWidth={3} />Doubt cleared</span></Bubble>}
      </Person>

      <div ref={link} aria-hidden className="relative h-40 md:h-auto md:self-stretch md:max-h-[36vh] md:min-h-56 w-full">
        {box.w > 0 && <><svg width={box.w} height={box.h} className="absolute inset-0 overflow-visible" fill="none">{d.map((p, i) => <path key={i} d={p} className={cx("connect-line transition-[stroke] duration-500", flying === i && "connect-live")} stroke={flying === i ? "#cdb8ff" : "rgb(255 255 255 / .3)"} strokeWidth={flying === i ? 3 : 2} strokeLinecap="round" strokeDasharray="2 10" />)}</svg>
          {flying >= 0 && Array.from({ length: 5 }, (_, i) => <svg key={`${flying}-${i}`} viewBox="0 0 32 24" className="connect-plane" style={{ offsetPath: `path("${d[flying]}")`, animationDelay: `${i * .14}s`, width: i ? 26 - i * 3 : 38 }}><path d="M32 12 0 0l8 12Z" fill="#fff" /><path d="M32 12 8 12 0 24Z" fill="#a98af0" /></svg>)}</>}
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 whitespace-nowrap rounded-full bg-white text-ink pl-2 pr-4 py-2 font-medium"><span className="size-8 rounded-full bg-brand text-white grid place-items-center"><Pause size={14} fill="currentColor" /></span><span className="num">{clock(sec)}</span></span>
      </div>

      <Person who={teacher} role="Teacher" on={at === 2} media={<Clip v="neha" x="47%" play={seen} className="size-full" label={`${teacher}, teacher`} />}>
        {at === 2 && !still ? <TypingThenAnswer answer={answer} /> : <Bubble show={at > 2} lilac>{answer}</Bubble>}
      </Person>
    </div>
  );
}

/** Dots first, so the reply reads as written by a person. */
function TypingThenAnswer({ answer }: { answer: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => { const id = setTimeout(() => setDone(true), 1000); return () => clearTimeout(id); }, []);
  return done ? <Bubble show lilac>{answer}</Bubble> : <p className="inline-flex gap-1.5 rounded-full bg-lilac px-5 py-4" aria-label="Teacher is typing">{[0, 1, 2].map(i => <span key={i} className="connect-dot size-2 rounded-full bg-night" style={{ animationDelay: `${i * .15}s` }} />)}</p>;
}
