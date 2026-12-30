import type { Metadata } from "next";
import Parent from "@/components/panels/parent";
export const metadata: Metadata = { title: "Parent panel" };
export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <Parent slug={(await params).slug?.[0] ?? ""} />;
}
