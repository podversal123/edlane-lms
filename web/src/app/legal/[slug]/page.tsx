import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/ui";
const DOCS: Record<string, [string, [string, string][]]> = {
  privacy: ["Privacy policy", [["What we keep", "Your name, phone number, class, exam, test answers, watch history and the doubts you send."], ["Why we keep it", "To run your account, show progress and let teachers answer your doubts."], ["Who can see it", "Your teachers see your doubts, attendance and test results. Admin staff see your account and orders."], ["Students under 18", "A parent or guardian must agree before an account is used."], ["Deleting your data", "Write to support from your registered email to close your account."]]],
  terms: ["Terms of use", [["Your account", "One account is for one student and works on one device at a time."], ["Course access", "Access lasts until the validity date shown on the course page."], ["Recording", "Lectures may not be recorded, copied or shared."], ["Live classes", "A teacher can mute or remove anyone who disturbs the class."]]],
  refund: ["Refund policy", [["Asking for a refund", "Contact support with your order number. The refund window is to be decided by the client."], ["How money returns", "Approved refunds go back to the same payment method in 5 to 7 days."], ["Course access", "The course closes when the refund starts."]]],
};
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { return { title: DOCS[(await params).slug]?.[0] }; }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const doc = DOCS[(await params).slug]; if (!doc) notFound();
  return <main className="max-w-2xl mx-auto px-5 py-10"><Link href="/"><Logo /></Link><h1 className="wide text-5xl mt-12 mb-4">{doc[0]}</h1><p className="bg-[#efedf4] rounded-xl p-4 mb-8">Placeholder text for the prototype. The client&apos;s lawyer must supply the final version before launch.</p>{doc[1].map(([h, t]) => <section key={h} className="mb-6"><h2 className="text-2xl mb-1">{h}</h2><p className="text-lg">{t}</p></section>)}</main>;
}
