"use client";
import { ReactNode } from "react";

interface Props {
  children: ReactNode;
  onClose: () => void;
}

export function Overlay({ children, onClose }: Props) {
  return (
    <div
      className="fade"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, background: "rgba(15,13,10,.55)",
        backdropFilter: "blur(2px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 100, padding: 16,
      }}
    >
      {children}
    </div>
  );
}
