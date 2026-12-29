"use client";
import { useParams } from "next/navigation";
import { Btn, Logo } from "@/components/ui";
import { day, useDB, useReady } from "@/lib/store";
export default function Page() {
  const { id } = useParams<{ id: string }>(), ready = useReady(), d = useDB(), o = d.orders.find(x => x.id === id);
  if (!ready) return null; if (!o) return <main className="p-10"><h1 className="text-3xl">Invoice not found</h1><p>Open it again from Orders in the student app.</p></main>;
  const m = (x: number) => "₹" + x.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), tx = o.amount / 1.18, h = (o.amount - tx) / 2, c = d.courses.find(x => x.id === o.courseId)!;
  return <main className="max-w-3xl mx-auto p-8 sm:p-12"><div className="noprint mb-8 flex items-center gap-4"><Btn kind="main" onClick={() => print()}>Save as PDF</Btn><span className="text-mute">Choose “Save as PDF” in the print window.</span></div><header className="flex justify-between border-b-2 border-ink pb-5"><div><Logo size={32} /><p className="mt-2">{d.settings.supportEmail}<br />GSTIN {d.settings.gstin} (placeholder)</p></div><div className="text-right num"><h1 className="text-3xl">Tax invoice</h1>INV-{o.id.slice(4)}<br />{day(o.at)}</div></header><p className="my-6">Billed to<br /><b className="text-xl">{o.student}</b><br />Order {o.id}, paid by {o.method}</p><table className="w-full num text-lg"><tbody>{[[c.title + ", " + c.batch, m(o.base / 1.18)], ...(o.discount ? [["Discount " + o.coupon, "- " + m(o.discount / 1.18)]] : []), ["Taxable value", m(tx)], ["CGST 9%", m(h)], ["SGST 9%", m(h)]].map(([a, b]) => <tr key={a} className="border-b border-line"><td className="py-3">{a}</td><td className="text-right">{b}</td></tr>)}<tr className="font-semibold text-2xl"><td className="py-4">Total</td><td className="text-right">{m(o.amount)}</td></tr></tbody></table><p className="text-mute mt-8">Sample invoice from the prototype. Not valid for tax.</p></main>;
}
