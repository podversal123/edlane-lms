import type { Metadata } from "next";
import { Anek_Latin, Poppins, Unbounded } from "next/font/google";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin", "devanagari"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });

const unbounded = Unbounded({ subsets: ["latin"], weight: "700", variable: "--font-logo" });

const anek = Anek_Latin({ subsets: ["latin"], weight: ["300", "500"], variable: "--font-anek" });

export const metadata: Metadata = {
  title: "Edlane",
  description: "Live classes, tests, doubts and counselling for JEE, NEET and Boards, in Hindi and English.",
  icons: { icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%236d28d9'/%3E%3Cpath d='M9 7h14v4.6H14.4v2.2h7.4v4.4h-7.4v2.2H23V25H9z' fill='white'/%3E%3C/svg%3E" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${unbounded.variable} ${anek.variable}`}>
      <body>{children}</body>
    </html>
  );
}
