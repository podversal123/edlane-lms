"use client";
import Link from "next/link";
import { useDB } from "@/lib/store";
import { cx, Logo } from "./ui";

export function Footer({ className, publicOnly }: { className?: string; publicOnly?: boolean }) {
  const st = useDB(s => s.settings), courses = useDB(s => s.courses);
  const cols: [string, [string, string][]][] = [
    ["Courses", courses.filter(c => c.published).slice(0, 5).map(c => [c.title, "/student?s=course&id=" + c.id])],
    ["Learn", [["Live classes", "/student?s=timetable"], ["Test series", "/student?s=tests"], ["Mistake Book", "/student?s=mistakes"], ["Ask a doubt", "/student?s=doubts"], ["Counselling", "/student?s=counselling"]]],
    ["For institutes", [["Parent panel", "/parent/login"], ["Teacher panel", "/teacher/login"], ["Counsellor panel", "/counsellor/login"], ["Admin panel", "/admin/login"], ["Super Admin panel", "/super-admin/login"], ["Guided demo", "/demo"], ["All panels", "/panels"]]],
    ["Policies", [["Privacy", "/legal/privacy"], ["Terms", "/legal/terms"], ["Refunds", "/legal/refund"], ["All screens", "/screens"]]],
  ];
  // The page before login speaks to students only.
  const shown = publicOnly ? cols.filter(c => c[0] !== "For institutes").map(([h, l]) => [h, l.filter(x => x[1] !== "/screens" && x[0] !== "Counselling")] as typeof cols[number]) : cols;
  return (
    <footer className={cx("bg-night text-white", className)}>
      <div className="wrap py-14 grid gap-10 lg:grid-cols-[1.3fr_2.7fr]">
        <div><Logo light /><p className="mt-4 text-white/75 max-w-[34ch]">{publicOnly ? "Live classes, tests and doubts" : "Live classes, tests, doubts and counselling"} for JEE, NEET and Boards, in Hindi and English.</p><p suppressHydrationWarning className="mt-5 text-white/75">{st.supportPhone}<br />{st.supportEmail}</p></div>
        <nav aria-label="Footer" className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-8">{shown.map(([h, ls]) => <div key={h}><h2 className="font-semibold mb-3">{h}</h2><ul className="grid gap-2">{ls.map(([l, u]) => <li key={u}><Link href={u} className="text-white/75 hover:text-white">{l}</Link></li>)}</ul></div>)}</nav>
      </div>
      <div className="border-t border-white/15"><p className="wrap py-5 text-sm text-white/65">Working prototype. People, scores and orders are sample data. Photos and videos are stock footage from Mixkit, Pexels, Burst and Unsplash; the people shown are not our teachers or students.</p></div>
    </footer>
  );
}
