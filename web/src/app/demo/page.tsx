"use client";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Btn, cx, Logo } from "@/components/ui";
import type { DB } from "@/lib/seed";
import { db, resetDemo, useDB, useReady } from "@/lib/store";

type Side = "site" | "panel";
/** `n` counts the thing a step should change. The step is done once the count rises above its value at the start. */
type Step = { t: string; who: string; web: string; site: [string, Record<string, string>?]; todo: [Side, string][]; why: string; n: (d: DB) => number; half?: (d: DB) => number };
const STEPS: Step[] = [
  { t: "Upload", who: "A teacher adds a lecture", web: "/teacher/upload", site: ["learn", { id: "c1" }], todo: [["panel", "Press “Use a sample file”, wait for 100%, then “Send for approval”."]], why: "Teachers work on their own. Nothing reaches students unchecked.", n: d => d.lectures.filter(l => l.status === "pending").length },
  { t: "Approve", who: "The admin checks it", web: "/admin/approvals", site: ["learn", { id: "c1" }], todo: [["panel", "Press “Approve” and watch the student website."]], why: "One click publishes the lecture and tells every student in the batch.", n: d => d.lectures.filter(l => l.status === "approved").length },
  { t: "Buy", who: "A student pays", web: "/admin/orders", site: ["checkout"], todo: [["site", "Tap the coupon START10, then “Pay”, then “Pay now”. The order lands on top of the list."]], why: "Course sales are the main income. Coupons and GST are worked out for you.", n: d => d.orders.filter(o => o.status === "paid").length },
  { t: "Ask", who: "The student gets stuck", web: "/teacher/doubts", site: ["player", { id: "l1", sec: "1590" }], todo: [["site", "Press “Ask at”, write a doubt and send it."], ["panel", "Open the new doubt at the top of the list, write a reply and send it."]], why: "The teacher sees what the student saw, so nobody has to explain where they were.", half: d => d.doubts.length, n: d => d.doubts.reduce((t, x) => t + x.replies.length, 0) },
  { t: "See the pattern", who: "The teacher helps everyone", web: "/teacher/stuck?l=l1", site: ["home"], todo: [["panel", "The tallest bar is where the class got stuck. Explain it once and press “Send to batch”."]], why: "One answer can replace many repeated doubts.", n: d => d.notifs.length },
  { t: "Fix a mistake", who: "The student tries again", web: "/teacher/reports", site: ["mistakes"], todo: [["site", "Press “Fix in” on Inclined plane, then “Answer it again”. The right answer is B."]], why: "This is the idea that sets the product apart: a wrong answer turns into a short clip.", n: d => d.mistakes.filter(m => m.fixed).length },
  { t: "Counsel", who: "The student wants to talk", web: "/counsellor/sessions", site: ["counselling"], todo: [["site", "Pick Ritu Malhotra, choose a time and pay."], ["panel", "Press “Start” beside the booking. The student is called in."]], why: "Paid sessions are a second income. The institute keeps a share.", half: d => d.sessions.length, n: d => d.sessions.filter(s => s.status === "live").length },
  { t: "Control", who: "The owner stays in charge", web: "/super-admin/versions", site: ["home"], todo: [["panel", "Turn maintenance mode on, watch the student website, then turn it off."]], why: "The owner can close or open the whole platform in one click.", half: d => +d.settings.maintenance, n: d => d.audit.filter(a => a.what === "Maintenance mode off").length },
];
const NAME: [string, string][] = [["/teacher", "Teacher panel"], ["/counsellor", "Counsellor panel"], ["/admin", "Admin panel"], ["/super-admin", "Super Admin panel"]];
const at0 = (i: number): [number, number] => [STEPS[i].n(db()), STEPS[i].half?.(db()) ?? 0];

export default function Demo() {
  const ready = useReady(), d = useDB(), [i, setI] = useState(0), [base, setBase] = useState<[number, number] | null>(null), [seen, setSeen] = useState<number[]>([]), site = useRef<HTMLIFrameElement>(null), s = STEPS[i];
  if (!ready) return null;
  const b = base ?? at0(i); if (!base) setBase(b);
  const done = s.n(d) > b[0], part = s.todo.length > 1 && !done && !!s.half && s.half(d) > b[1], now = s.todo[part ? 1 : 0], side = done ? null : now[0];
  const send = (n: number) => site.current?.contentWindow?.postMessage({ lms: STEPS[n].site[0], p: STEPS[n].site[1] }, location.origin);
  const go = (n: number) => { if (done && !seen.includes(i)) setSeen([...seen, i]); setI(n); setBase(at0(n)); send(n); };
  return (
    <div className="lg:h-dvh flex flex-col bg-[#e1e0e6]">
      <header className="bg-night text-white"><div className="px-5 h-14 flex items-center gap-6 border-b border-white/10"><Link href="/"><Logo light size={24} /></Link>
        <ol className="flex-1 flex gap-1.5 overflow-x-auto noscroll">{STEPS.map((x, n) => { const ok = seen.includes(n) || (n === i && done); return <li key={x.t}><button aria-current={n === i ? "step" : undefined} aria-label={`Step ${n + 1}: ${x.t}`} onClick={() => go(n)} className={cx("h-9 px-3 rounded-lg flex items-center gap-2 whitespace-nowrap text-sm font-medium", n === i ? "bg-white text-ink" : "text-white/75 hover:bg-white/10")}>{ok ? <Check size={16} strokeWidth={3} className={n === i ? "text-ok" : "text-[#3fd49b]"} /> : <span className="num">{n + 1}</span>}<span className={cx(n !== i && "max-xl:hidden")}>{x.t}</span></button></li>; })}</ol>
        <button onClick={() => { resetDemo(); setSeen([]); setI(0); setBase(at0(0)); send(0); }} className="flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white"><RotateCcw size={16} /><span className="max-sm:sr-only">Restart</span></button></div>
        <div className="px-5 py-4 grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] gap-x-10 gap-y-3 items-center"><div aria-live="polite"><h1 className="text-xl sm:text-2xl">{s.who}</h1><p className={cx("mt-0.5", done ? "text-[#7fe3bb] font-medium" : "text-white/90")}>{done ? "Done. Both sides changed. Go to the next step." : now[1]}</p></div><p className="text-white/75 lg:border-l lg:border-white/20 lg:pl-6"><span className="text-white font-medium">Why it matters.</span> {s.why}</p>
          <div className="flex gap-2"><Btn small kind="ghost" className="!text-white hover:!bg-white/15" disabled={!i} onClick={() => go(i - 1)}><ArrowLeft size={17} />Back</Btn>{i < STEPS.length - 1 ? <Btn small kind={done ? "white" : "main"} onClick={() => go(i + 1)}>Next step<ArrowRight size={17} /></Btn> : <Link href="/earnings"><Btn small kind={done ? "white" : "main"}>See the earnings</Btn></Link>}</div></div></header>
      <div className="flex-1 min-h-0 grid lg:grid-cols-2 gap-3 p-3"><Pane title="Student website" on={side === "site"}><iframe ref={site} onLoad={() => send(i)} src="/student?bare=1&s=home" title="Student website" className={FRAME} /></Pane><Pane title={NAME.find(([p]) => s.web.startsWith(p))![1]} on={side === "panel"}><iframe key={s.web} src={s.web} title="Web panel" className={FRAME} /></Pane></div>
    </div>
  );
}

/** Both sides render at desktop width and are scaled to fit, so each looks like the real site. */
const FRAME = "absolute left-0 top-0 origin-top-left scale-[.62] w-[161.3%] h-[161.3%] bg-white";
const Pane = ({ title, on, children }: { title: string; on: boolean; children: React.ReactNode }) => <section className={cx("flex flex-col min-h-0 rounded-xl overflow-hidden bg-white max-lg:h-[80dvh] ring-[3px]", on ? "ring-violet" : "ring-transparent")}><h2 className={cx("text-sm px-4 h-9 flex items-center justify-between", on ? "bg-violet text-white" : "bg-white border-b border-line")}>{title}{on && <span>Click here now</span>}</h2><div className="relative flex-1 overflow-hidden">{children}</div></section>;
