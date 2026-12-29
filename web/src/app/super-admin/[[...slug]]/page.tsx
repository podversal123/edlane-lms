import type { Metadata } from "next";
import SuperAdmin from "@/components/panels/super";
export const metadata: Metadata = { title: "Super Admin panel" };
export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <SuperAdmin slug={(await params).slug?.[0] ?? ""} />;
}
