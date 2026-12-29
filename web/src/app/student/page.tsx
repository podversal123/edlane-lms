import type { Metadata } from "next";
import { StudentApp } from "@/components/student/site";
export const metadata: Metadata = { title: "Student app" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const { s, bare, ...params } = await searchParams;
  return <StudentApp start={s} params={params} bare={bare === "1"} />;
}
