"use client";
import { useEffect, useRef } from "react";
import type { Lecture, Subject } from "@/lib/seed";
import { segIndex } from "@/lib/store";
import { cx, Tex } from "./ui";

type L = Pick<Lecture, "segs" | "subject" | "teacher" | "dur"> & { title?: string; chapter?: string };
/** Stock footage standing in for each sample teacher until real recordings exist. `x` keeps the face in a narrow crop. */
const CLIP: Record<string, { v: string; x: string }> = { "Neha Verma": { v: "neha", x: "50%" }, "Imran Qureshi": { v: "imran", x: "30%" }, "Kavita Rao": { v: "kavita", x: "10%" }, "Farah Khan": { v: "farah", x: "70%" } };
/** Banner art is the one place with many colours; the rest of the site stays purple and grey. */
const ART = { purple: "#6a35cf", pink: "#b8246f", orange: "#b5500c", blue: "#2357c5", teal: "#0d746b", green: "#2b7a38" } as const;
type Tint = string;
const TINT: Record<Subject, Tint> = { Physics: ART.purple, Chemistry: ART.teal, Maths: ART.orange, Biology: ART.pink };
const OWN: Record<string, Tint> = { c1: ART.purple, c2: ART.pink, c3: ART.orange, c4: ART.blue, c5: ART.teal };
/** Every course keeps its own colour; courses added by Admin get one from their id. */
const spread = (key: string): Tint => Object.values(ART)[[...key].reduce((n, x) => n + x.charCodeAt(0), 0) % 6];
export const courseTint = (id: string): Tint => OWN[id] ?? spread(id);
/** The line of maths a lecture is best known by, so no two lecture pictures look the same. */
const formula = (segs?: Lecture["segs"]) => { const all = segs?.flatMap(s => s.tex) ?? []; return all.find(t => /\\frac/.test(t) && t.length < 27) ?? all.find(t => t.includes("=") && t.length < 27) ?? all.find(t => !t.startsWith("\\text")) ?? ""; };
const wide = (t: string) => t.replace(/\\frac\{([^{}]*)\}\{[^{}]*\}/g, "$1").replace(/\\(text|sqrt|;|,)/g, "").replace(/\\[a-z]+/gi, "x").replace(/[{}^_\s]/g, "").length;
export const clipOf = (teacher: string) => CLIP[teacher] ?? CLIP["Neha Verma"];

export function Clip({ v, className, play = true, x, label }: { v: string; className?: string; play?: boolean; x?: string; label?: string }) {
  const r = useRef<HTMLVideoElement>(null);
  useEffect(() => { const e = r.current; if (!e) return; if (play && !matchMedia("(prefers-reduced-motion: reduce)").matches) e.play().catch(() => { }); else e.pause(); }, [play, v]);
  return <video ref={r} src={`/v/${v}.mp4`} poster={`/v/${v}.jpg`} muted loop playsInline preload="metadata" aria-label={label} aria-hidden={!label} className={cx("object-cover", className)} style={{ objectPosition: x }} />;
}

/** `teacher` on: the lecture itself, teacher footage beside a digital board that follows the lecture's own timeline.
 *  `teacher={false}`: a still thumbnail for lists. */
export function Board({ lecture, sec, teacher = true, play = true }: { lecture: L; sec: number; teacher?: boolean; play?: boolean }) {
  if (!teacher) return <Thumb lecture={lecture} />;
  const segs = lecture.segs.length ? lecture.segs : [{ t: 0, title: "Lecture", tex: [] }];
  const i = segIndex(segs, sec), s = segs[i], end = segs[i + 1]?.t ?? lecture.dur, into = sec - s.t, step = Math.min(40, (end - s.t) / (s.tex.length + 1)), c = clipOf(lecture.teacher);
  return (
    <div className="cq absolute inset-0 bg-night text-white overflow-hidden select-none">
      <Clip v={c.v} x={c.x} play={play} className="slant absolute right-0 top-0 h-full w-[50%]" />
      <div className="absolute inset-y-0 left-0 w-1/2 opacity-[.06]" style={{ backgroundImage: "linear-gradient(#e9f0f5 1px,transparent 1px),linear-gradient(90deg,#e9f0f5 1px,transparent 1px)", backgroundSize: "4cqw 4cqw" }} />
      <div className="relative p-[4.5cqw] w-[56%]">
        <div className="hd leading-tight" style={{ fontSize: "3.6cqw" }}>{s.title}</div>
        <div className="grid gap-[1.6cqw] mt-[3cqw]" style={{ fontSize: "3.2cqw" }}>
          {s.tex.map((t, k) => <div key={t} className="transition-opacity duration-500" style={{ opacity: into >= k * step ? 1 : 0, color: k === s.tex.length - 1 ? "#ff693d" : undefined }}><Tex>{`$${t}$`}</Tex></div>)}
        </div>
      </div>
    </div>
  );
}

/** Rings behind card and banner art. No photos here: with four sample teachers the same face filled every list. */
export const Rings = () => <span aria-hidden className="absolute -right-[18%] top-1/2 -translate-y-1/2 h-[150%] aspect-square rounded-full border border-white/15 pointer-events-none"><span className="absolute inset-[14%] rounded-full border border-white/15" /><span className="absolute inset-[29%] rounded-full bg-white/10" /></span>;

export function Thumb({ lecture, title = lecture.title, tint }: { lecture: Pick<L, "subject" | "teacher" | "title"> & { segs?: Lecture["segs"] }; title?: string; tint?: Tint }) {
  // Each lecture takes its own colour, so a row from one subject does not come out all the same.
  const id = (lecture as { id?: string }).id, t = tint ?? (id ? spread(id) : TINT[lecture.subject]), f = formula(lecture.segs);
  return (
    <span className="cq absolute inset-0 overflow-hidden text-white text-left block" style={{ background: t }}>
      <Rings />
      {f ? <span className="absolute left-[7cqw] top-[22cqh] whitespace-nowrap" style={{ fontSize: Math.min(12, 110 / Math.max(6, wide(f))) + "cqw" }}><Tex>{`$${f}$`}</Tex></span>
        : <span className="big absolute left-[7cqw] top-[8cqw] w-[72cqw] line-clamp-3" style={{ fontSize: "10cqw", lineHeight: 1.05 }}>{title}</span>}
      <span className="absolute left-[7cqw] bottom-[5cqw] font-medium" style={{ fontSize: "5.5cqw" }}>{lecture.subject}</span>
    </span>
  );
}
