import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Headset, KeyRound, Settings2, Globe, Users } from "lucide-react";
import { Logo } from "@/components/ui";

export const metadata: Metadata = { title: "All panels" };

const PANELS = [
  ["/", "Public website", "What a visitor sees before logging in", Globe],
  ["/student", "Student panel", "Lectures, tests, doubts, friends and counselling", BookOpen],
  ["/parent/login", "Parent panel", "The child's lectures, tests and attendance", Users],
  ["/teacher/login", "Teacher panel", "Uploads, question bank, doubts and live classes", GraduationCap],
  ["/counsellor/login", "Counsellor panel", "Sessions, action plans and follow-ups", Headset],
  ["/admin/login", "Admin panel", "People, courses, approvals, orders and reports", Settings2],
  ["/super-admin/login", "Super Admin panel", "Roles, settings, system health and backups", KeyRound],
] as const;

export default function Panels() {
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="border-b border-line"><div className="wrap h-[72px] flex items-center"><Link href="/" aria-label="Edlane home page"><Logo size={28} /></Link></div></header>
      <main className="flex-1 w-full max-w-[880px] mx-auto px-5 py-8 sm:py-12">
        <h1 className="text-2xl sm:text-[28px]">Choose a panel</h1>
        <p className="text-mute mt-1 mb-6">The sample login is already filled in.</p>
        <ul className="grid sm:grid-cols-2 gap-3">{PANELS.map(([href, name, about, Icon]) => <li key={href}>
          <Link href={href} className="group h-full flex items-center gap-4 rounded-xl border border-line bg-white px-4 py-4 transition-colors hover:border-brand">
            <span className="size-10 shrink-0 rounded-lg grid place-items-center bg-[#2e425a] text-brand"><Icon size={20} /></span>
            <span className="flex-1 min-w-0"><b className="block font-semibold text-[17px]">{name}</b><span className="block text-sm text-mute leading-snug">{about}</span></span>
            <ArrowRight size={18} className="shrink-0 text-mute group-hover:text-brand" />
          </Link></li>)}
        </ul>
      </main>
    </div>
  );
}
