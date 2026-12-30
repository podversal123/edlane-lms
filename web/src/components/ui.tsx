"use client";
import katex from "katex";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { X } from "lucide-react";
import { create } from "zustand";
import type { Subject } from "@/lib/seed";
import { useDB } from "@/lib/store";

export const cx = (...a: (string | number | false | null | undefined)[]) => a.filter(Boolean).join(" ");
export const SUB: Record<Subject, { bg: string; fg: string; hex: string; hi: string }> = {
  Physics: { bg: "bg-phy", fg: "text-white", hex: "#ff693d", hi: "भौतिकी" },
  Chemistry: { bg: "bg-che", fg: "text-white", hex: "#e9f0f5", hi: "रसायन" },
  Maths: { bg: "bg-mat", fg: "text-ink", hex: "#ff693d", hi: "गणित" },
  Biology: { bg: "bg-bio", fg: "text-white", hex: "#e9f0f5", hi: "जीव विज्ञान" },
};

/* ---------- Brand ---------- */
export function Logo({ size = 28, light }: { size?: number; light?: boolean }) {
  const app = useDB(s => s.settings.appName);
  return <span suppressHydrationWarning className={cx("logo", light && "logo-light")} style={{ fontSize: size * .8 }}>{app}</span>;
}

/** The OMR bubble: option, progress mark and brand shape. */
export function Bubble({ on, tone = "ink", children, size = 34 }: { on?: boolean; tone?: "ink" | "ok" | "bad" | "mark" | "light"; children?: ReactNode; size?: number }) {
  const fill = { ink: "bg-ink text-white", ok: "bg-ok text-white", bad: "bg-deep text-white", mark: "bg-bio text-white", light: "bg-white text-brand" }[tone];
  const edge = { ink: "border-ink", ok: "border-ok", bad: "border-deep", mark: "border-bio", light: "border-white" }[tone];
  return (
    <span className={cx("relative inline-grid place-items-center rounded-full border-2 shrink-0 font-semibold num", on || tone === "light" ? edge : "border-ink")} style={{ width: size, height: size, fontSize: size * .42 }}>
      {on && <span className={cx("absolute inset-[1px] rounded-full a-fill", fill)} />}
      <span className={cx("relative leading-none", on && fill.split(" ")[1])}>{children}</span>
    </span>
  );
}
export function BubbleRow({ value, total, size = 12, color = "#e9f0f5", label }: { value: number; total: number; size?: number; color?: string; label?: string }) {
  return (
    <span className="inline-flex flex-wrap gap-[5px]" role="img" aria-label={label ?? `${value} of ${total}`}>
      {Array.from({ length: total }, (_, i) => <span key={i} className="rounded-full border-2" style={{ width: size, height: size, borderColor: color, background: i < value ? color : "transparent" }} />)}
    </span>
  );
}

/* ---------- Basics ---------- */
type BtnP = ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "main" | "ink" | "line" | "ghost" | "white" | "gold"; small?: boolean; full?: boolean };
export function Btn({ kind = "ink", small, full, className, ...p }: BtnP) {
  const k = { main: "bg-brand text-white hover:bg-brand2", gold: "bg-gold text-ink hover:bg-gold2", ink: "bg-night text-white hover:bg-night2", line: "border border-line bg-white text-ink hover:border-night", ghost: "hover:bg-cloud", white: "bg-white text-ink hover:bg-cloud" }[kind];
  return <button type="button" {...p} className={cx("inline-flex items-center justify-center gap-2 rounded-xl font-semibold leading-tight transition-[color,background-color,border-color,box-shadow,scale] active:scale-[.98]", small ? "px-3.5 py-1.5 text-sm min-h-9" : "px-6 py-2.5 text-[15px] min-h-12", full && "w-full", k, className)} />;
}
export function Tag({ tone = "grey", children }: { tone?: "grey" | "ok" | "bad" | "warn" | "blue" | "live"; children: ReactNode }) {
  const k = { grey: "bg-[#2e425a] text-ink", ok: "bg-[#d8f2e6] text-[#005c3d]", bad: "bg-[#fbdcdd] text-deep", warn: "bg-[#2e425a] text-ink", blue: "bg-[#2e425a] text-[#ff693d]", live: "bg-violet text-white" }[tone];
  return <span className={cx("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[13px] font-semibold leading-snug whitespace-nowrap", k)}>{children}</span>;
}
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return <label className="block cursor-default"><span className="block font-semibold mb-1">{label}</span>{children}{error ? <span role="alert" className="block text-deep font-semibold text-[15px] mt-1">{error}</span> : hint && <span className="block text-mute text-[15px] mt-1">{hint}</span>}</label>;
}
export function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className={cx("relative w-12 h-7 rounded-full border-2 border-ink transition-colors shrink-0", on ? "bg-brand !border-brand" : "bg-white")}><span className={cx("absolute top-[3px] size-[18px] rounded-full transition-all", on ? "left-[23px] bg-white" : "left-[3px] bg-ink")} /></button>;
}
export function Tex({ children }: { children: string }) {
  return <>{children.split(/(\$[^$]+\$)/g).map((p, i) => p.length > 2 && p[0] === "$" && p.at(-1) === "$" ? <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(1, -1), { throwOnError: false, trust: false }) }} /> : <span key={i}>{p}</span>)}</>;
}
export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return <div className="py-10 px-6 text-center"><div className="flex justify-center gap-2 mb-4">{["A", "B", "C", "D"].map(x => <span key={x} className="size-8 rounded-full border-2 border-line text-mute grid place-items-center text-sm font-semibold">{x}</span>)}</div><h3 className="text-xl">{title}</h3><p className="text-mute mt-1 mb-4 max-w-[34ch] mx-auto">{body}</p>{action}</div>;
}
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} onClick={e => { if (e.target === ref.current) ref.current?.close(); }} aria-label={title} className={cx("m-auto rounded-2xl p-0 w-[calc(100%-24px)] backdrop:bg-[#172c45]/60 open:a-pop", wide ? "max-w-3xl" : "max-w-lg")}>
      <div className="p-5 sm:p-6"><div className="flex items-start justify-between gap-4 mb-4"><h2 className="text-2xl">{title}</h2><button type="button" aria-label="Close" onClick={() => ref.current?.close()} className="size-10 -m-1.5 grid place-items-center rounded-full hover:bg-cloud"><X size={22} /></button></div>{children}</div>
    </dialog>
  );
}

/* ---------- Toast ---------- */
const useToast = create<{ msg: string; n: number }>(() => ({ msg: "", n: 0 }));
export const toast = (msg: string) => useToast.setState(s => ({ msg, n: s.n + 1 }));
export function Toaster({ inside }: { inside?: boolean }) {
  const { msg, n } = useToast();
  useEffect(() => { if (!msg) return; const t = setTimeout(() => useToast.setState({ msg: "" }), 3200); return () => clearTimeout(t); }, [msg, n]);
  return <div aria-live="polite" className={cx("fixed", inside ? "bottom-24 lg:bottom-8" : "bottom-6", "inset-x-4 z-[70] flex justify-center pointer-events-none")}>{msg && <div key={n} className="a-pop bg-ink text-white rounded-xl px-4 py-2.5 font-medium max-w-md">{msg}</div>}</div>;
}

/* ---------- Illustrations ---------- */
/** Stock portraits stand in for sample people; everyone else gets initials. */
const PHOTO: Record<string, string> = { "Neha Verma": "neha", "Imran Qureshi": "imran", "Kavita Rao": "kavita", "Farah Khan": "farah", "Aarav Sharma": "aarav", "Rohan Gupta": "rohan", "Sneha Patil": "sneha", "Priya Nair": "priya", "Ritu Malhotra": "ritu", "Samuel Dsouza": "samuel", "Ananya Das": "ananya", "Vikram Yadav": "vikram", "Meera Iyer": "meera", "Arjun Reddy": "arjun", "Zoya Ansari": "zoya", "Pooja Kumari": "pooja", "Dev Mishra": "dev", "Kabir Singh": "kabir", "Harsh Jain": "harsh", "Ishita Bose": "ishita" };
export const photo = (name: string) => PHOTO[name] && `/p/${PHOTO[name]}.jpg`;
export function Avatar({ name, size = 40, className }: { name: string; size?: number; className?: string }) {
  const src = photo(name);
  if (src) return <img src={src} alt={name} width={size} height={size} className={cx("rounded-full object-cover shrink-0", className)} style={{ width: size, height: size }} />;
  const h = [...name].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5), c = [["#2e425a", "#ff693d"], ["#2e425a", "#ff693d"], ["#dff5eb", "#00694a"], ["#2e425a", "#e9f0f5"], ["#2e425a", "#ff693d"]][h % 5];
  return <span role="img" aria-label={name} className={cx("rounded-full shrink-0 inline-grid place-items-center font-semibold", className)} style={{ width: size, height: size, background: c[0], color: c[1], fontSize: size * .36 }}>{name.split(" ").map(x => x[0]).slice(0, 2).join("")}</span>;
}
export function SubjectArt({ subject, className }: { subject: Subject | "Talk"; className?: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 160 110" className={className} aria-hidden preserveAspectRatio="xMaxYMax meet">
      {subject === "Physics" && <g {...s}><path d="M14 96h140" /><path d="M20 96C50 0 100 0 134 96" strokeDasharray="1 9" /><path d="M20 96l26-52" /><path d="M41 47l5-3 1 6" /><circle cx="77" cy="24" r="10" fill="currentColor" /><path d="M77 40v22M72 57l5 6 5-6M93 24h22M110 19l6 5-6 5" /></g>}
      {subject === "Chemistry" && <g {...s}><path d="M60 30l26-15 26 15v30L86 75 60 60z" /><path d="M67 34v22M86 23l19 11M105 56l-19 11" /><path d="M112 60l22 13M60 60L38 73M86 15V4" /><circle cx="140" cy="77" r="9" fill="currentColor" /><circle cx="32" cy="77" r="9" /><path d="M32 86v16" /></g>}
      {subject === "Maths" && <g {...s}><path d="M20 90h130M60 104V6" /><path d="M74 12c10 88 42 88 54 0" /><path d="M60 40h26M101 90V78" strokeDasharray="1 8" /><circle cx="101" cy="76" r="7" fill="currentColor" /><path d="M20 30l14 0M27 23v14" /></g>}
      {subject === "Talk" && <g {...s}><path d="M30 10h62a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H54L38 70V56h-8a10 10 0 0 1-10-10V20a10 10 0 0 1 10-10z" /><path d="M116 38h22a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10h-4v14l-16-14H84a10 10 0 0 1-10-10v-4" /><g fill="currentColor"><circle cx="44" cy="33" r="4" /><circle cx="61" cy="33" r="4" /><circle cx="78" cy="33" r="4" /></g></g>}
      {subject === "Biology" && <g {...s}><path d="M50 6c0 36 60 32 60 66 0 14-10 24-24 32M110 6c0 36-60 32-60 66 0 14 10 24 24 32" /><path d="M54 18h52M64 30h32M64 54h32M52 68h56M56 84h46" /><circle cx="132" cy="30" r="8" fill="currentColor" /><circle cx="28" cy="88" r="8" /></g>}
    </svg>
  );
}

/* ---------- Charts ---------- */
export function Columns({ data, fmt = String, color = "#ff693d", h = 170, title }: { data: { k: string; v: number }[]; fmt?: (n: number) => string; color?: string; h?: number; title: string }) {
  const [on, setOn] = useState<number | null>(null);
  const max = Math.max(1, ...data.map(d => d.v)), top = data.findIndex(d => d.v === max);
  return (
    <figure aria-label={title}>
      <div className="flex items-end gap-[2px] border-b border-line pt-7" style={{ height: h }}>
        {data.map((d, i) => (
          <button type="button" key={d.k + i} aria-label={`${d.k}: ${fmt(d.v)}`} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onMouseLeave={() => setOn(null)} onBlur={() => setOn(null)} className="relative flex-1 h-full flex items-end justify-center cursor-default">
            <span className="block w-full max-w-6 rounded-t" style={{ height: `${d.v / max * 100}%`, background: color, opacity: on === null || on === i ? 1 : .35 }} />
            {(on === i || (on === null && i === top && d.v > 0)) && <span className="absolute text-[14px] font-semibold num bg-white px-1 whitespace-nowrap z-10" style={{ bottom: `calc(${d.v / max * 100}% + 2px)` }}>{fmt(d.v)}</span>}
          </button>
        ))}
      </div>
      <div className="flex gap-[2px] mt-1 text-[13px] text-mute num">{data.map((d, i) => <span key={i} className={cx("flex-1 min-w-0 flex justify-center whitespace-nowrap", data.length > 9 && i % 4 && "max-sm:text-[0px]")}>{data.length > 9 && i % 2 ? "" : d.k}</span>)}</div>
    </figure>
  );
}
export function Bars({ data, fmt = String }: { data: { k: string; v: number; color?: string; note?: string }[]; fmt?: (n: number) => string }) {
  const max = Math.max(1, ...data.map(d => d.v));
  return <div className="grid gap-3">{data.map(d => <div key={d.k} title={d.note ?? `${d.k}: ${fmt(d.v)}`}><div className="flex justify-between gap-3"><span>{d.k}</span><span className="font-semibold num">{fmt(d.v)}</span></div><div className="h-2.5 mt-1 bg-cloud rounded-r"><div className="h-full rounded-r" style={{ width: `${Math.max(0, d.v) / max * 100}%`, background: d.color ?? "#ff693d" }} /></div></div>)}</div>;
}
export function Trend({ points, color = "#ff693d", label, fmt = String }: { points: { k: string; v: number }[]; color?: string; label: string; fmt?: (n: number) => string }) {
  const [i, setI] = useState<number | null>(null); const id = useId();
  const W = 600, H = 150, max = Math.max(1, ...points.map(p => p.v)) * 1.1, x = (n: number) => 6 + n / Math.max(1, points.length - 1) * (W - 12), y = (v: number) => H - 6 - v / max * (H - 16);
  const d = points.map((p, n) => `${n ? "L" : "M"}${x(n)} ${y(p.v)}`).join(""), at = i ?? points.length - 1, p = points[at];
  return (
    <figure aria-labelledby={id}><figcaption id={id} className="flex justify-between gap-3 mb-1"><span className="text-mute">{label}</span><span className="font-semibold num">{p.k}: {fmt(p.v)}</span></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" onMouseLeave={() => setI(null)} onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); setI(Math.max(0, Math.min(points.length - 1, Math.round((e.clientX - r.left) / r.width * (points.length - 1))))); }}>
        {[.25, .5, .75, 1].map(g => <line key={g} x1="0" x2={W} y1={(H - 6) * g} y2={(H - 6) * g} stroke="#dce6ee" />)}
        <path d={`${d}L${x(points.length - 1)} ${H - 6}L6 ${H - 6}Z`} fill={color} opacity=".1" /><path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        {i !== null && <line x1={x(at)} x2={x(at)} y1="0" y2={H} stroke="#e9f0f5" />}<circle cx={x(at)} cy={y(p.v)} r="6" fill={color} stroke="#172c45" strokeWidth="2" />
      </svg>
    </figure>
  );
}
