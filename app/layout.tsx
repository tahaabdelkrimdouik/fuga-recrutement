import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { roleActuel } from "@/lib/acces";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "Fuga Recrutement",
  description: "Suivi des candidats, de l'appel RH à la décision d'embauche",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${bricolage.variable} ${geistMono.variable}`}>
      <body>
        <AppShell role={await roleActuel()}>{children}</AppShell>
      </body>
    </html>
  );
}
