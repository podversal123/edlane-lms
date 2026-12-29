import type { Metadata } from "next";
import CounsellorPanel from "@/components/panels/counsellor";
export const metadata: Metadata = { title: "Counsellor panel" };
export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <CounsellorPanel slug={(await params).slug?.[0] ?? ""} />;
}
