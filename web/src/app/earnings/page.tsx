"use client";
import Link from "next/link";
import { useState } from "react";
import { cx, Logo } from "@/components/ui";
import { seed } from "@/lib/seed";
import { inr } from "@/lib/store";

const S = seed();
/** The visitor supplies every volume; only the opening prices come from the sample data. */
function Earnings() {
  const [n, setN] = useState(1000), [price, setPrice] = useState(S.courses.find(c => c.id === "c2")!.price), [per, setPer] = useState(20), co = S.counsellors[0], keep = 100 - co.payout;
  const course = n * price, talk = n * per / 100 * co.fee * keep / 100, total = course + talk;
  const rows: [string, string, number, (v: number) => void, number, number, number][] = [["Students who buy in a year", n.toLocaleString("en-IN"), n, setN, 100, 20000, 100], ["Average course price", inr(price), price, setPrice, 499, 9999, 100], ["Counselling sessions per 100 students", String(per), per, setPer, 0, 100, 5]];
  return <section id="revenue" className="bg-white"><div className="wrap py-16 sm:py-28 grid lg:grid-cols-[1fr_1.1fr] gap-12"><div><h2 className="h-sec">What an institute can earn</h2><p className="text-xl mt-5 max-w-[38ch]">Students buy courses. Some also book a counsellor, and the institute keeps {keep}% of that fee.</p><div className="grid gap-6 mt-9">{rows.map(([l, v, x, set, a, b, st]) => <label key={l} className="block"><span className="flex justify-between gap-4 text-lg font-semibold"><span>{l}</span><span className="num">{v}</span></span><input type="range" aria-label={l} min={a} max={b} step={st} value={x} onChange={e => set(+e.target.value)} className="w-full h-8 accent-brand" /></label>)}</div></div>
    <div className="bg-[#f1f0f4] p-6 sm:p-10 self-start"><p className="text-lg">Sales in a year</p><p className="wide text-[clamp(2.1rem,4.4vw,3.6rem)] num" aria-live="polite">{inr(total)}</p><div className="flex h-9 gap-[2px] mt-7" aria-hidden><span className="bg-phy rounded-l" style={{ width: course / total * 100 + "%" }} />{talk > 0 && <span className="bg-che rounded-r min-w-1.5 flex-1" />}</div><dl className="mt-5 text-lg">{([["Courses", course, "bg-phy"], ["Counselling, institute share", talk, "bg-che"]] as const).map(([l, v, c]) => <div key={l} className="flex items-center gap-3 py-2.5 border-b border-[#d3d1db]"><span className={cx("size-4 rounded-full", c)} /><dt className="flex-1">{l}</dt><dd className="num font-semibold">{inr(v)}</dd></div>)}</dl><p className="text-mute mt-5">Move the sliders to your own numbers. This is arithmetic, not a forecast. Prices start from the sample catalogue. Teaching, tax, payment and hosting costs are not taken out.</p></div></div></section>;
}
export default function EarningsPage() {
  return <><header className="border-b border-line"><div className="wrap h-[72px] flex items-center justify-between"><Link href="/" aria-label="Edlane home page"><Logo size={28} /></Link><Link href="/demo" className="font-medium hover:text-brand">Back to the demo</Link></div></header><main><Earnings /></main></>;
}
