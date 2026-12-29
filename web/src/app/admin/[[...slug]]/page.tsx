import type { Metadata } from "next";
import Admin from "@/components/panels/admin";
export const metadata: Metadata = { title: "Admin panel" };
export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <Admin slug={(await params).slug?.[0] ?? ""} />;
}
