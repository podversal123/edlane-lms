"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cx, Logo } from "@/components/ui";
import { GROUPS } from "@/lib/screens";

const ALL = GROUPS.flatMap(g => g.list.map(s => ({ ...s, g })));
export default function Screens() {
  const [i, setI] = useState(5), [side, setSide] = useState(true), cur = ALL[i];
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); setI(x => Math.min(ALL.length - 1, x + 1)); } if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); setI(x => Math.max(0, x - 1)); } }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  useEffect(() => { document.getElementById("scr-" + i)?.scrollIntoView({ block: "nearest" }); }, [i]);
  return (
    <div className="lg:h-dvh lg:flex">
      <aside className={cx(!side && "hidden", "lg:w-80 lg:shrink-0 lg:overflow-y-auto p-5 border-r border-line max-lg:max-h-[38dvh] max-lg:overflow-y-auto")}>
        <Link href="/"><Logo /></Link><h1 className="wide text-3xl mt-5">{ALL.length} screens</h1><p className="text-mute mb-4">Use the arrow keys to move through them. Each one works.</p>
        {GROUPS.map(g => <section key={g.panel} className="mb-5"><h2 className="text-xl mb-1 flex items-center gap-2"><span className="size-3.5 rounded-full" style={{ background: g.color }} />{g.panel}<span className="text-mute font-normal num">{g.list.length}</span></h2>{g.list.map(s => { const n = ALL.findIndex(x => x.url === s.url && x.name === s.name); return <button key={s.name} id={"scr-" + n} aria-current={n === i} onClick={() => setI(n)} className={cx("w-full flex justify-between items-center gap-2 text-left px-3 py-1 rounded-lg", n === i ? "bg-violet text-white font-semibold" : "hover:bg-cloud")}><span>{s.name}</span></button>; })}</section>)}
      </aside>
      <main className={cx("flex-1 min-w-0 flex flex-col bg-[#2e425a] max-lg:h-[92dvh]")}><header className="flex justify-between items-center px-5 py-2.5 bg-white border-b border-line"><span className="flex items-center gap-3"><button aria-label={side ? "Close list" : "Open list"} aria-expanded={side} onClick={() => setSide(!side)} className="size-9 grid place-items-center rounded-lg hover:bg-cloud">{side ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}</button><b className="text-lg">{cur.g.panel}: {cur.name}</b></span><a href={cur.url} target="_blank" className="font-semibold underline underline-offset-4">Open alone</a></header><iframe key={cur.url} src={cur.url} title={cur.name} className={"flex-1 w-full bg-white"} /></main>
    </div>
  );
}
