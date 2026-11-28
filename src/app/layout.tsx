import type { Metadata } from "next";
import { Bebas_Neue, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "STATIKS // CP OS — Competitive Programming & Career Arena",
  description:
    "Matiks-inspired Competitive Programming, DSA, CS Core, Placement & Hackathon OS with XP, Pie Coins, Rank Ladder, and Live Telemetry.",
  icons: {
    icon: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${bebasNeue.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} antialiased bg-[var(--bg-canvas)] text-zinc-100 min-h-screen selection:bg-[var(--accent-lime)] selection:text-black`}
      >
        {children}
      </body>
    </html>
  );
}
