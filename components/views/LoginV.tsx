"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IconEye, IconEyeOff, IconAlertCircle } from "@tabler/icons-react";
import { signIn, getSession } from "@/lib/auth";
import { Spinner } from "@/components/shared/Spinner";
import { Fld } from "@/components/shared/Fld";

interface Props {
  onSuccess?: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(email: string, password: string) {
  const emailErr =
    !email.trim()         ? "O e-mail é obrigatório."  :
    !EMAIL_RE.test(email) ? "Informe um e-mail válido." : "";
  const pwdErr =
    !password             ? "A senha é obrigatória."                    :
    password.length < 6   ? "A senha deve ter pelo menos 6 caracteres." : "";
  return { emailErr, pwdErr };
}

export function LoginV({ onSuccess }: Props) {
  const router = useRouter();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [persist,  setPersist]  = useState(true);
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [pwdErr,   setPwdErr]   = useState("");

  useEffect(() => {
    getSession().then(session => {
      if (session) router.replace("/");
    });
  }, [router]);

  const blurEmail = () => setEmailErr(validate(email, password).emailErr);
  const blurPwd   = () => setPwdErr(validate(email, password).pwdErr);

  const canSubmit = !loading && email.trim() !== "" && password !== "" && !emailErr && !pwdErr;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { emailErr: ee, pwdErr: pe } = validate(email, password);
    setEmailErr(ee); setPwdErr(pe);
    if (ee || pe) return;

    setLoading(true);
    setError("");

    const errMsg = await signIn(email, password);
    if (errMsg) {
      setError("E-mail ou senha incorretos.");
      setLoading(false);
      return;
    }

    if (onSuccess) {
      onSuccess();
    } else {
      router.push("/");
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "32px 16px",
      background: `var(--orb-1), var(--orb-2), var(--orb-3), var(--color-background-tertiary)`,
      position: "relative", overflow: "hidden",
    }}>
      {/* Paper grain */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: "var(--noise)", opacity: 0.4,
      }} />

      {/* Card */}
      <div className="pop" style={{
        position: "relative", zIndex: 1,
        width: "100%", maxWidth: 420,
        background: "color-mix(in oklab, var(--color-background-primary) 94%, transparent)",
        backdropFilter: "blur(16px) saturate(140%)",
        WebkitBackdropFilter: "blur(16px) saturate(140%)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-xl)",
        boxShadow:
          "0 1px 0 color-mix(in oklab, white 70%, transparent) inset," +
          "0 24px 64px -20px rgba(20,18,14,.22)," +
          "0 2px 8px -2px rgba(20,18,14,.08)",
        padding: "40px 40px 36px",
      }}>

        {/* Logo */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 28 }}>
          <svg viewBox="0 0 48 48" width="48" height="48" style={{ display: "block", marginBottom: 12 }}>
            <line x1="12" y1="10" x2="12" y2="38"
              stroke="var(--accent)" strokeWidth="1.2" opacity="0.65" />
            <text x="30" y="36" textAnchor="middle" style={{
              fontFamily: "var(--font-serif)", fontStyle: "italic",
              fontSize: 30, fontWeight: 400,
              fill: "var(--accent)", letterSpacing: "-0.02em",
            }}>M</text>
          </svg>

          <span style={{
            fontFamily: "var(--font-mono)", fontSize: 10,
            textTransform: "uppercase", letterSpacing: "0.2em",
            color: "var(--color-text-tertiary)",
          }}>
            Margem · Controle de Gastos
          </span>
        </div>

        {/* Headline */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{
            fontFamily: "var(--font-serif)", fontSize: 30, fontWeight: 400,
            letterSpacing: "-0.025em", lineHeight: 1.1,
            margin: "0 0 6px", color: "var(--color-text-primary)",
          }}>
            Bem-vindo de volta.
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.5 }}>
            Entre com suas credenciais para continuar.
          </p>
        </div>

        <div style={{ height: "0.5px", background: "var(--color-border-tertiary)", marginBottom: 24 }} />

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column" }}>
          <Fld label="E-mail" hint={emailErr} tone={emailErr ? "error" : "default"}>
            <input
              type="email"
              autoComplete="email"
              value={email}
              placeholder="seu@email.com"
              disabled={loading}
              onChange={e => { setEmail(e.target.value); if (emailErr) setEmailErr(""); }}
              onBlur={blurEmail}
              style={{
                borderColor: emailErr ? "var(--color-border-danger)" : undefined,
                boxShadow: emailErr
                  ? "0 0 0 3px color-mix(in oklab, var(--color-border-danger) 18%, transparent)"
                  : undefined,
              }}
            />
          </Fld>

          <Fld label="Senha" hint={pwdErr} tone={pwdErr ? "error" : "default"} style={{ marginTop: 2 }}>
            <div style={{ position: "relative" }}>
              <input
                type={showPwd ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                placeholder="••••••••"
                disabled={loading}
                onChange={e => { setPassword(e.target.value); if (pwdErr) setPwdErr(""); }}
                onBlur={blurPwd}
                style={{
                  paddingRight: 44,
                  borderColor: pwdErr ? "var(--color-border-danger)" : undefined,
                  boxShadow: pwdErr
                    ? "0 0 0 3px color-mix(in oklab, var(--color-border-danger) 18%, transparent)"
                    : undefined,
                }}
              />
              <button
                type="button"
                className="abtn"
                onClick={() => setShowPwd(v => !v)}
                aria-label={showPwd ? "Ocultar senha" : "Mostrar senha"}
                style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)" }}
              >
                {showPwd ? <IconEyeOff size={15} /> : <IconEye size={15} />}
              </button>
            </div>
          </Fld>

          {/* Manter conectado + Esqueci senha */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginTop: 10, marginBottom: 22,
          }}>
            <label className="chkrow" style={{ fontSize: 13, gap: 8, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={persist}
                onChange={e => setPersist(e.target.checked)}
                disabled={loading}
              />
              <span style={{ color: "var(--color-text-secondary)" }}>Manter conectado</span>
            </label>

            <button
              type="button"
              className="linkbtn"
              style={{ fontSize: 12 }}
              onClick={() => {/* TODO: router.push("/forgot-password") */}}
            >
              Esqueci minha senha
            </button>
          </div>

          {/* Erro global */}
          {error && (
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "10px 14px", marginBottom: 16,
              background: "var(--color-background-danger)",
              border: "0.5px solid var(--color-border-danger)",
              borderRadius: "var(--border-radius-md)",
              fontSize: 13, color: "var(--color-text-danger)",
            }}>
              <IconAlertCircle size={15} style={{ flexShrink: 0 }} />
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="pbtn"
            disabled={!canSubmit}
            style={{ width: "100%", justifyContent: "center", padding: "12px 0", fontSize: 14, gap: 8 }}
          >
            {loading ? <><Spinner size="sm" /> Entrando…</> : "Entrar"}
          </button>
        </form>

        <div style={{ height: "0.5px", background: "var(--color-border-tertiary)", margin: "20px 0 16px" }} />

        <p style={{ margin: 0, fontSize: 13, textAlign: "center", color: "var(--color-text-secondary)" }}>
          Ainda não tem conta?{" "}
          <button className="linkbtn" onClick={() => router.push("/signup")} style={{ fontSize: 13 }}>
            Criar conta
          </button>
        </p>

        {/* Dica manter conectado */}
        <p style={{
          marginTop: 14, fontSize: 11, textAlign: "center",
          color: "var(--color-text-tertiary)", fontFamily: "var(--font-mono)",
          letterSpacing: "0.02em", lineHeight: 1.5,
        }}>
          {persist
            ? "Sessão salva no dispositivo até você sair."
            : "Sessão encerra ao fechar o navegador."}
        </p>
      </div>

      {/* Rodapé */}
      <p style={{
        position: "relative", zIndex: 1,
        marginTop: 24, fontFamily: "var(--font-mono)",
        fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em",
        color: "var(--color-text-tertiary)", textAlign: "center",
      }}>
        v0.2 · Supabase
      </p>
    </div>
  );
}
