"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IconEye, IconEyeOff, IconAlertCircle, IconCircleCheck } from "@tabler/icons-react";
import { getSession } from "@/lib/auth";
import { getBrowserClient } from "@/lib/supabase/browser";
import { Spinner } from "@/components/shared/Spinner";
import { Fld } from "@/components/shared/Fld";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(name: string, email: string, password: string, confirm: string) {
  const nameErr   = !name.trim()          ? "O nome é obrigatório." : "";
  const emailErr  = !email.trim()         ? "O e-mail é obrigatório."  :
                    !EMAIL_RE.test(email) ? "Informe um e-mail válido." : "";
  const pwdErr    = !password             ? "A senha é obrigatória."                    :
                    password.length < 6   ? "A senha deve ter pelo menos 6 caracteres." : "";
  const confErr   = !confirm              ? "Confirme a senha."   :
                    confirm !== password  ? "As senhas não coincidem." : "";
  return { nameErr, emailErr, pwdErr, confErr };
}

export function SignupV() {
  const router = useRouter();

  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [showPwd,  setShowPwd]  = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [done,     setDone]     = useState(false);

  const [nameErr,  setNameErr]  = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [pwdErr,   setPwdErr]   = useState("");
  const [confErr,  setConfErr]  = useState("");

  useEffect(() => {
    getSession().then(session => {
      if (session) router.replace("/");
    });
  }, [router]);

  const canSubmit = !loading && name.trim() !== "" && email.trim() !== "" &&
    password !== "" && confirm !== "" &&
    !nameErr && !emailErr && !pwdErr && !confErr;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(name, email, password, confirm);
    setNameErr(errs.nameErr); setEmailErr(errs.emailErr);
    setPwdErr(errs.pwdErr);   setConfErr(errs.confErr);
    if (errs.nameErr || errs.emailErr || errs.pwdErr || errs.confErr) return;

    setLoading(true);
    setError("");

    const { error: sbErr } = await getBrowserClient().auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });

    if (sbErr) {
      if (sbErr.message.includes("already registered")) {
        setError("Este e-mail já está cadastrado. Tente fazer login.");
      } else {
        setError(sbErr.message);
      }
      setLoading(false);
      return;
    }

    setDone(true);
  };

  if (done) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "32px 16px",
        background: `var(--orb-1), var(--orb-2), var(--orb-3), var(--color-background-tertiary)`,
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, backgroundImage: "var(--noise)", opacity: 0.4 }} />

        <div className="pop" style={{
          position: "relative", zIndex: 1,
          width: "100%", maxWidth: 420,
          background: "color-mix(in oklab, var(--color-background-primary) 94%, transparent)",
          backdropFilter: "blur(16px) saturate(140%)",
          WebkitBackdropFilter: "blur(16px) saturate(140%)",
          border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: "var(--border-radius-xl)",
          boxShadow: "0 1px 0 color-mix(in oklab, white 70%, transparent) inset,0 24px 64px -20px rgba(20,18,14,.22),0 2px 8px -2px rgba(20,18,14,.08)",
          padding: "40px 40px 36px",
          textAlign: "center",
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: "50%",
            background: "var(--color-background-success)",
            border: "0.5px solid var(--color-border-success)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 20px",
          }}>
            <IconCircleCheck size={28} style={{ color: "var(--color-text-success)" }} />
          </div>

          <h2 style={{
            fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 400,
            letterSpacing: "-0.025em", margin: "0 0 10px",
          }}>
            Conta criada!
          </h2>
          <p style={{ fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.6, margin: "0 0 28px" }}>
            Enviamos um e-mail de confirmação para <strong>{email}</strong>.
            Confirme o endereço para ativar sua conta.
          </p>

          <button
            className="pbtn"
            onClick={() => router.push("/login")}
            style={{ width: "100%", justifyContent: "center", padding: "12px 0", fontSize: 14 }}
          >
            Ir para o login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "32px 16px",
      background: `var(--orb-1), var(--orb-2), var(--orb-3), var(--color-background-tertiary)`,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, backgroundImage: "var(--noise)", opacity: 0.4 }} />

      <div className="pop" style={{
        position: "relative", zIndex: 1,
        width: "100%", maxWidth: 420,
        background: "color-mix(in oklab, var(--color-background-primary) 94%, transparent)",
        backdropFilter: "blur(16px) saturate(140%)",
        WebkitBackdropFilter: "blur(16px) saturate(140%)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-xl)",
        boxShadow: "0 1px 0 color-mix(in oklab, white 70%, transparent) inset,0 24px 64px -20px rgba(20,18,14,.22),0 2px 8px -2px rgba(20,18,14,.08)",
        padding: "40px 40px 36px",
      }}>

        {/* Logo */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 28 }}>
          <svg viewBox="0 0 48 48" width="48" height="48" style={{ display: "block", marginBottom: 12 }}>
            <line x1="12" y1="10" x2="12" y2="38" stroke="var(--accent)" strokeWidth="1.2" opacity="0.65" />
            <text x="30" y="36" textAnchor="middle" style={{
              fontFamily: "var(--font-serif)", fontStyle: "italic",
              fontSize: 30, fontWeight: 400, fill: "var(--accent)", letterSpacing: "-0.02em",
            }}>M</text>
          </svg>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--color-text-tertiary)" }}>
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
            Criar conta.
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.5 }}>
            Comece a organizar seus gastos em minutos.
          </p>
        </div>

        <div style={{ height: "0.5px", background: "var(--color-border-tertiary)", marginBottom: 24 }} />

        <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column" }}>
          <Fld label="Seu nome" hint={nameErr} tone={nameErr ? "error" : "default"}>
            <input
              type="text"
              autoComplete="name"
              value={name}
              placeholder="João Silva"
              disabled={loading}
              onChange={e => { setName(e.target.value); if (nameErr) setNameErr(""); }}
              onBlur={() => setNameErr(validate(name, email, password, confirm).nameErr)}
              style={{ borderColor: nameErr ? "var(--color-border-danger)" : undefined }}
            />
          </Fld>

          <Fld label="E-mail" hint={emailErr} tone={emailErr ? "error" : "default"} style={{ marginTop: 2 }}>
            <input
              type="email"
              autoComplete="email"
              value={email}
              placeholder="seu@email.com"
              disabled={loading}
              onChange={e => { setEmail(e.target.value); if (emailErr) setEmailErr(""); }}
              onBlur={() => setEmailErr(validate(name, email, password, confirm).emailErr)}
              style={{ borderColor: emailErr ? "var(--color-border-danger)" : undefined }}
            />
          </Fld>

          <Fld label="Senha" hint={pwdErr} tone={pwdErr ? "error" : "default"} style={{ marginTop: 2 }}>
            <div style={{ position: "relative" }}>
              <input
                type={showPwd ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                placeholder="Mínimo 6 caracteres"
                disabled={loading}
                onChange={e => { setPassword(e.target.value); if (pwdErr) setPwdErr(""); }}
                onBlur={() => setPwdErr(validate(name, email, password, confirm).pwdErr)}
                style={{ paddingRight: 44, borderColor: pwdErr ? "var(--color-border-danger)" : undefined }}
              />
              <button type="button" className="abtn" onClick={() => setShowPwd(v => !v)} aria-label={showPwd ? "Ocultar" : "Mostrar"} style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)" }}>
                {showPwd ? <IconEyeOff size={15} /> : <IconEye size={15} />}
              </button>
            </div>
          </Fld>

          <Fld label="Confirmar senha" hint={confErr} tone={confErr ? "error" : "default"} style={{ marginTop: 2, marginBottom: 22 }}>
            <div style={{ position: "relative" }}>
              <input
                type={showConf ? "text" : "password"}
                autoComplete="new-password"
                value={confirm}
                placeholder="Repita a senha"
                disabled={loading}
                onChange={e => { setConfirm(e.target.value); if (confErr) setConfErr(""); }}
                onBlur={() => setConfErr(validate(name, email, password, confirm).confErr)}
                style={{ paddingRight: 44, borderColor: confErr ? "var(--color-border-danger)" : undefined }}
              />
              <button type="button" className="abtn" onClick={() => setShowConf(v => !v)} aria-label={showConf ? "Ocultar" : "Mostrar"} style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)" }}>
                {showConf ? <IconEyeOff size={15} /> : <IconEye size={15} />}
              </button>
            </div>
          </Fld>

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

          <button
            type="submit"
            className="pbtn"
            disabled={!canSubmit}
            style={{ width: "100%", justifyContent: "center", padding: "12px 0", fontSize: 14, gap: 8 }}
          >
            {loading ? <><Spinner size="sm" /> Criando conta…</> : "Criar conta"}
          </button>
        </form>

        <div style={{ height: "0.5px", background: "var(--color-border-tertiary)", margin: "24px 0 20px" }} />

        <p style={{ margin: 0, fontSize: 13, textAlign: "center", color: "var(--color-text-secondary)" }}>
          Já tem conta?{" "}
          <button className="linkbtn" onClick={() => router.push("/login")} style={{ fontSize: 13 }}>
            Entrar
          </button>
        </p>
      </div>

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
