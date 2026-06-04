"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type FontKey = "default" | "jakarta" | "bricolage" | "syne";

export const FONTS: { key: FontKey; label: string; family: string; cssVar: string }[] = [
  { key: "default",   label: "Padrão",    family: "Instrument Sans",    cssVar: "var(--font-sans-loaded,   'Instrument Sans')"    },
  { key: "jakarta",   label: "Jakarta",   family: "Plus Jakarta Sans",  cssVar: "var(--font-jakarta-loaded,'Plus Jakarta Sans')"  },
  { key: "bricolage", label: "Bricolage", family: "Bricolage Grotesque",cssVar: "var(--font-bricolage-loaded,'Bricolage Grotesque')" },
  { key: "syne",      label: "Syne",      family: "Syne",               cssVar: "var(--font-syne-loaded,   'Syne')"               },
];

const STORAGE_KEY = "margem_font";

interface FontCtx { font: FontKey; setFont: (f: FontKey) => void; }
const Ctx = createContext<FontCtx>({ font: "default", setFont: () => {} });

export function FontProvider({ children }: { children: ReactNode }) {
  const [font, setFontState] = useState<FontKey>("default");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as FontKey | null;
    if (saved && FONTS.some(f => f.key === saved)) {
      setFontState(saved);
      if (saved !== "default") document.documentElement.setAttribute("data-font", saved);
    }
  }, []);

  const setFont = (f: FontKey) => {
    setFontState(f);
    localStorage.setItem(STORAGE_KEY, f);
    if (f === "default") document.documentElement.removeAttribute("data-font");
    else document.documentElement.setAttribute("data-font", f);
  };

  return <Ctx.Provider value={{ font, setFont }}>{children}</Ctx.Provider>;
}

export const useFontContext = () => useContext(Ctx);
