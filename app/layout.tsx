import type { Metadata } from "next";
import {
  Instrument_Sans, Instrument_Serif, JetBrains_Mono,
  Plus_Jakarta_Sans, Bricolage_Grotesque, Syne,
} from "next/font/google";
import { FontProvider } from "@/lib/fontContext";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans-loaded",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif-loaded",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-loaded",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta-loaded",
  display: "swap",
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage-loaded",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne-loaded",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Margem — controle de gastos",
  description: "Onde suas contas respiram.",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fontVars = [
    instrumentSans.variable,
    instrumentSerif.variable,
    jetbrainsMono.variable,
    plusJakartaSans.variable,
    bricolageGrotesque.variable,
    syne.variable,
  ].join(" ");

  return (
    <html lang="pt-BR" className={`${fontVars} h-full`}>
      <body className="h-full">
        <FontProvider>{children}</FontProvider>
      </body>
    </html>
  );
}
