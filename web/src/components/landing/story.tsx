"use client";
import { useEffect, useRef, useState } from "react";
import { Clip } from "@/components/board";

/** The four moments side by side, so the whole story is read at a glance.
 *  There is no parent login, so the last one is advice and claims no feature. */
const CHAPTERS = [
  { v: "study", x: "30%", name: "Stuck", title: "A chapter stops making sense", body: "The child reads the same page again, marks slip and they go quiet. Usually it is one small idea nobody has noticed.", label: "A student sitting with his notes, unsure" },
  { v: "neha-story", x: "47%", name: "Ask", title: "They ask, a teacher answers", body: "No raising a hand in front of sixty others. The teacher sees the exact second of the lecture and starts there.", label: "A teacher in front of a blackboard" },
  { v: "mentor", x: "40%", name: "Talk", title: "A talk says why", body: "In a one to one session a counsellor listens first. Then they agree small next steps and a day to meet again.", label: "A mentor sitting with a student at a desk" },
  { v: "home", x: "55%", name: "Home", title: "Someone asks about the day", body: "Parents need not teach Physics. Sit close, listen before advising, and notice the effort as much as the score.", label: "A mother sitting beside her son while he studies" },
];

export function Journey() {
  const grid = useRef<HTMLOListElement>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    eye.observe(grid.current!);
    return () => eye.disconnect();
  }, []);
  return (
    <section id="why" className="bg-night text-white scroll-mt-[72px]">
      <div className="mx-auto w-full max-w-[1760px] px-5 sm:px-12 py-10 sm:py-14">
        <div className="text-center grid justify-items-center mb-8"><h2>No child should be stuck alone</h2><p className="lead mt-4 max-w-[60ch] text-mute">Lectures and tests show where a child is. People help them move.</p></div>
        <ol ref={grid} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CHAPTERS.map(c => <li key={c.name} className="step flex flex-col rounded-3xl overflow-hidden">
            <div className="relative h-[210px] lg:h-[clamp(170px,30vh,320px)]"><Clip v={c.v} x={c.x} play={seen} label={c.label} className="size-full" /><b className="absolute left-4 bottom-4 rounded-full bg-brand px-4 py-1.5 text-sm font-semibold">{c.name}</b></div>
            <div className="flex-1 p-5 xl:p-6"><h3>{c.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-mute">{c.body}</p></div>
          </li>)}
        </ol>
      </div>
    </section>
  );
}
