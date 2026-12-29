import type { Metadata } from "next";
import Teacher from "@/components/panels/teacher";
export const metadata: Metadata = { title: "Teacher panel" };
export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <Teacher slug={(await params).slug?.[0] ?? ""} />;
}
