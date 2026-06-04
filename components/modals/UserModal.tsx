"use client";
import { useState } from "react";
import { AVCOLORS } from "@/lib/constants";
import type { User } from "@/lib/types";
import { Avatar } from "@/components/shared/Avatar";
import { MBox } from "@/components/shared/MBox";
import { Fld } from "@/components/shared/Fld";

interface UserForm {
  name: string;
  initials: string;
  color: string;
}

interface Props {
  mode: "add" | "edit";
  initial?: User;
  onSave: (u: Omit<User, "id"> & { id?: string }) => void;
  onClose: () => void;
}

export function UserModal({ mode, initial, onSave, onClose }: Props) {
  const [f, setF] = useState<UserForm>(
    initial
      ? { name: initial.name, initials: initial.initials, color: initial.color }
      : { name: "", initials: "", color: AVCOLORS[0] }
  );
  const set = <K extends keyof UserForm>(k: K, v: UserForm[K]) => setF(p => ({ ...p, [k]: v }));
  const ok = f.name.trim() !== "" && f.initials.trim() !== "";

  const handleNameChange = (n: string) => {
    const pts = n.trim().split(" ").filter(Boolean);
    const auto = pts.length >= 2
      ? (pts[0][0] + pts[pts.length - 1][0]).toUpperCase()
      : n.slice(0, 2).toUpperCase();
    set("name", n);
    if (!initial) set("initials", auto);
  };

  return (
    <MBox title={mode === "edit" ? "Editar usuário" : "Novo usuário"} subtitle="Usuário" onClose={onClose} width={420}>
      <Fld label="Nome completo">
        <input value={f.name} autoFocus onChange={e => handleNameChange(e.target.value)} placeholder="Ex: Ana Souza" />
      </Fld>

      <Fld label="Iniciais (até 2 letras)">
        <input value={f.initials}
          onChange={e => set("initials", e.target.value.toUpperCase().slice(0, 2))}
          placeholder="AS"
          style={{ width: 90, fontFamily: "var(--font-mono)", textAlign: "center" }} />
      </Fld>

      <Fld label="Cor do avatar">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {AVCOLORS.map(c => (
            <button key={c} type="button" onClick={() => set("color", c)} aria-label={`Cor ${c}`}
              style={{
                width: 32, height: 32, borderRadius: "50%", background: c, cursor: "pointer",
                border: f.color === c ? "2px solid var(--color-text-primary)" : "2px solid transparent",
                outline: "0.5px solid var(--color-border-tertiary)",
                transition: "transform .15s",
                transform: f.color === c ? "scale(1.08)" : "scale(1)",
              }} />
          ))}
        </div>
      </Fld>

      <div style={{
        display: "flex", alignItems: "center", gap: 14, padding: "12px 16px",
        background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", marginBottom: 22,
      }}>
        <Avatar user={f} size={44} />
        <div>
          <p style={{ fontSize: 14, fontWeight: 500, margin: 0 }}>{f.name || "Nome do usuário"}</p>
          <p style={{ fontSize: 11, color: "var(--color-text-tertiary)", margin: "2px 0 0", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "var(--font-mono)" }}>
            Prévia
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button className="gbtn" onClick={onClose}>Cancelar</button>
        <button className="pbtn" disabled={!ok}
          onClick={() => ok && onSave({ name: f.name, initials: f.initials, color: f.color, id: initial?.id })}>
          {mode === "edit" ? "Salvar" : "Criar usuário"}
        </button>
      </div>
    </MBox>
  );
}
