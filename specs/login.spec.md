# Spec — Tela de Login
**Data:** 2026-06-04
**Tipo:** view + page route
**Arquivos:**
- `margem/components/views/LoginV.tsx` ← componente visual da tela
- `margem/app/login/page.tsx` ← rota Next.js que renderiza o componente
**Status:** implementado

---

## Objetivo
Apresentar uma tela de login premium e segura que coleta email e senha do usuário, valida o formulário no cliente, e está preparada para receber a integração com Supabase Auth sem mudança estrutural.

---

## Escopo

### Incluído
- Layout full-page com fundo marfim + orbs ambiente (igual ao app shell)
- Logo "M" em serif itálico bronze (mesmo SVG do Rail)
- Headline editorial em Instrument Serif
- Campo email com validação de formato (regex)
- Campo senha com toggle mostrar/ocultar (`IconEye` / `IconEyeOff`)
- Botão "Entrar" com estado de loading (spinner inline)
- Estado de erro global (ex: "Credenciais inválidas") abaixo do form
- Link "Esqueci minha senha" (placeholder — sem ação real)
- Animação de entrada `pop` no card
- Redirecionamento para `/` após "login" bem-sucedido (simulado com `setTimeout`)
- Rota acessível em `/login`

### Excluído (fora de escopo)
- Integração real com Supabase Auth — apenas stub `onSubmit` marcado com `// TODO: supabase.auth.signInWithPassword`
- Tela de cadastro / registro
- Login com Google / OAuth
- Reset de senha funcional
- Middleware de proteção de rotas (`middleware.ts`)
- Persistência de sessão

---

## Interface pública

### LoginV
```typescript
interface Props {
  onSuccess?: () => void; // callback chamado após login simulado — permite override em testes
}
```

### app/login/page.tsx
Sem props — é uma Server Component que renderiza `<LoginV />`.

---

## Estado interno (LoginV)

| Variável | Tipo | Valor inicial | Descrição |
|---|---|---|---|
| `email` | `string` | `""` | valor do campo email |
| `password` | `string` | `""` | valor do campo senha |
| `showPwd` | `boolean` | `false` | alterna visibilidade da senha |
| `loading` | `boolean` | `false` | desabilita form durante submit |
| `error` | `string` | `""` | mensagem de erro global |
| `emailErr` | `string` | `""` | erro inline do campo email |
| `pwdErr` | `string` | `""` | erro inline do campo senha |

---

## Comportamento

### Fluxo principal
1. Usuário acessa `/login`
2. Tela anima com `pop` no card central
3. Preenche email → validação inline ao sair do campo (`onBlur`)
4. Preenche senha → validação inline ao sair do campo (`onBlur`)
5. Clica "Entrar" → `loading = true`, botão vira spinner + "Entrando…"
6. Stub `// TODO: supabase.auth.signInWithPassword({ email, password })`
7. Simula delay de 1s → `router.push("/")` ou `onSuccess()`
8. Em caso de erro simulado: `error = "E-mail ou senha incorretos."`, `loading = false`

### Validações (client-side)
- **Email vazio**: "O e-mail é obrigatório."
- **Email formato inválido**: "Informe um e-mail válido." (regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`)
- **Senha vazia**: "A senha é obrigatória."
- **Senha < 6 chars**: "A senha deve ter pelo menos 6 caracteres."
- **Botão Entrar**: desabilitado se qualquer campo vazio ou com erro

### Edge cases
- Submit com Enter no campo senha aciona o mesmo handler
- Erro limpa ao usuário começar a digitar novamente (`onChange` limpa o erro do campo)
- `loading = true` bloqueia duplo-clique no botão

---

## Design

### Layout
```
┌─ html body (fundo: --color-background-tertiary + orbs) ─────────────┐
│                                                                      │
│              [orb 1 — bronze difuso canto superior esq]              │
│              [orb 2 — verde difuso canto superior dir]               │
│                                                                      │
│         ┌─── card glass centralizado (max-width 420px) ───┐          │
│         │                                                 │          │
│         │   [Logo SVG "M" + linha bronze — 44px]          │          │
│         │   [eyebrow mono: "MARGEM · CONTROLE DE GASTOS"] │          │
│         │                                                 │          │
│         │   [headline serif 32px: "Bem-vindo de volta."]  │          │
│         │   [subtítulo sans 14px: "Entre para continuar"] │          │
│         │                                                 │          │
│         │   ─────────────────────────────────────────     │          │
│         │                                                 │          │
│         │   [Fld "E-mail"]                                │          │
│         │   [input type=email]                            │          │
│         │   [erro inline vermelho se emailErr]            │          │
│         │                                                 │          │
│         │   [Fld "Senha"]                                 │          │
│         │   [input + botão olho à direita]                │          │
│         │   [erro inline se pwdErr]                       │          │
│         │                                                 │          │
│         │   [link "Esqueci minha senha" — direita]        │          │
│         │                                                 │          │
│         │   [pbtn full-width "Entrar" / spinner]          │          │
│         │                                                 │          │
│         │   [banner erro global — danger bg se error]     │          │
│         │                                                 │          │
│         └─────────────────────────────────────────────────┘          │
│                                                                      │
│         [rodapé mono: "v0.1 · in-memory · sem backend"]              │
└──────────────────────────────────────────────────────────────────────┘
```

### Tokens usados
| Elemento | Token CSS |
|---|---|
| Fundo da página | `var(--color-background-tertiary)` + orbs |
| Card glass | `color-mix(in oklab, var(--color-background-primary) 94%, transparent)` |
| Headline | `var(--font-serif)` 32px, `var(--color-text-primary)` |
| Eyebrow | `var(--font-mono)` 10px uppercase |
| Logo linha | `var(--accent)` |
| Botão submit | `.pbtn` full-width |
| Erro inline | `var(--color-text-danger)` 12px |
| Banner erro | `var(--color-background-danger)` + `var(--color-border-danger)` |
| Link "Esqueci" | `.linkbtn` |
| Toggle senha | `.abtn` |

### Componentes reutilizados
- [x] `Fld` — wrapper dos campos com label
- [x] `Spinner` — `size="sm"` inline no botão durante loading

---

## Arquivos afetados além dos principais

| Arquivo | Mudança |
|---|---|
| `app/login/page.tsx` | Nova rota — Server Component simples que importa `LoginV` |
| `globals.css` | Nenhuma nova classe — reutiliza tokens e `.pbtn`, `.abtn`, `.linkbtn` |

---

## Segurança
- [x] Sem `dangerouslySetInnerHTML`
- [x] Sem queries concatenadas
- [x] Sem `process.env` exposto — Supabase keys ficam no TODO comentado
- [x] Validação no cliente antes de enviar (formato email, tamanho senha)
- [x] `type="password"` no campo senha — não exibir em texto por padrão
- [x] `autocomplete="current-password"` para gestores de senha funcionarem
- [x] Loading state previne duplo-submit

---

## Checklist de implementação
- [x] `LoginV.tsx` criado em `components/views/`
- [x] `app/login/page.tsx` criado
- [x] `"use client"` em `LoginV.tsx`
- [x] Props com interface nomeada
- [x] Função exportada nomeada
- [x] Só CSS tokens — sem cores hardcoded
- [x] Fontes corretas (serif headline, mono eyebrow, sans corpo)
- [x] Ícones somente `@tabler/icons-react` (`IconEye`, `IconEyeOff`, `IconAlertCircle`)
- [x] Animação `pop` no card
- [x] Validações inline funcionando
- [x] Loading state com `Spinner` inline
- [x] `npx tsc --noEmit` passa sem erros
