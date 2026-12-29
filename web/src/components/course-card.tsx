"use client";
import { CalendarDays, Languages, Users } from "lucide-react";
import type { Course, Subject } from "@/lib/seed";
import { inr } from "@/lib/store";
import { courseTint, Thumb } from "./board";
import { Btn, cx } from "./ui";

export const TEACHER: Record<Subject, string> = { Physics: "Neha Verma", Chemistry: "Imran Qureshi", Maths: "Kavita Rao", Biology: "Farah Khan" };
export const offPct = (c: Course) => Math.round((1 - c.price / c.mrp) * 100);
/** The course art: the course colour, the lead teacher's photo, the course name. */
export const Cover = ({ c, className }: { c: Course; className?: string }) => <span className={cx("relative block overflow-hidden", className)}><Thumb lecture={{ subject: c.subjects[0], teacher: TEACHER[c.subjects[0]], title: c.title }} tint={courseTint(c.id)} /></span>;

type P = { c: Course; has?: boolean; open: () => void; buy: () => void; L?: (en: string, hi: string) => string };
export function CourseCard({ c, has, open, buy, L = en => en }: P) {
  return (
    <article className="flex flex-col rounded-[24px] bg-white shadow-card p-2.5">
      <button onClick={open} aria-label={c.title} className="block w-full"><Cover c={c} className="aspect-[16/10] w-full rounded-[16px]" /></button>
      <div className="px-3 sm:px-4 pt-4 pb-3 flex flex-col flex-1">
        <div className="flex justify-between gap-3"><span className="text-brand font-medium">{c.exam}</span><span className="bg-cloud rounded-md px-2.5 text-[13px] leading-6">{c.lang}</span></div>
        <h3 className="text-lg mt-1"><button onClick={open} className="text-left hover:text-brand">{c.title}</button></h3>
        <ul className="text-mute text-sm grid gap-1.5 mt-3 mb-5"><li className="flex items-center gap-2"><Users size={16} />{c.subjects.join(", ")}</li><li className="flex items-center gap-2"><CalendarDays size={16} />{L("Valid until", "मान्य")} {c.validity}</li><li className="flex items-center gap-2"><Languages size={16} />{L("Live and recorded classes", "लाइव और रिकॉर्डेड क्लास")}</li></ul>
        <div className="mt-auto flex items-end justify-between gap-3">
          <p className="num leading-tight">{c.price ? <><span className="big text-[28px]">{inr(c.price)}</span> <s className="text-mute text-sm">{inr(c.mrp)}</s><br /><span className="text-ok font-medium text-sm">{offPct(c)}% {L("off", "छूट")}</span></> : <span className="text-xl font-semibold text-ok">{L("Free", "मुफ़्त")}</span>}</p>
          <Btn small kind={has ? "line" : "main"} className="!min-h-10 !px-5" onClick={has ? open : buy}>{has ? L("Continue", "जारी रखें") : c.price ? L("Buy now", "अभी खरीदें") : L("Start free", "मुफ़्त शुरू करें")}</Btn>
        </div>
      </div>
    </article>
  );
}
