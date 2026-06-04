# Spec — Gerenciamento de Grupos de Dívida
**Data:** 2026-06-04
**Tipo:** view + modal
**Arquivos:**
- `margem/components/views/GruposV.tsx` ← tela principal
- `margem/components/modals/GrupoModal.tsx` ← criar / editar grupo
**Status:** implementado

---

## Objetivo
Permitir que o usuário crie e gerencie grupos de divisão reutilizáveis (ex: "Grupo Casa 50/30/20"). Cada grupo tem um **admin** — o usuário que o criou — e somente ele pode editar ou excluir o grupo. Os grupos são pré-carregados como atalho ao criar uma nova dívida no DebtModal.

---

## Escopo

### Incluído
- Listar todos os grupos em cards (todos podem ver)
- Badge "Admin" visível no card do grupo que o usuário atual administra
- Criar novo grupo via modal (nome + membros + percentuais)
- Editar / excluir grupo — **somente o admin do grupo** (botões ocultos para não-admins)
- Indicador visual de soma dos percentuais (verde = 100%, amarelo = fora)
- Botão "Dividir igualmente" dentro do modal
- Nova aba "Grupos" no Rail (ícone `IconUsersGroup`)
- `Group.createdBy: string` (userId) — campo novo no tipo
- Conceito de "usuário atual" (`currentUser`) em `page.tsx` — in-memory, selecionável via dropdown no TopBar ou fixo no primeiro usuário da lista por ora
- CRUD de grupos com estado em `page.tsx` (groups deixa de ser read-only)

### Excluído (fora de escopo)
- Transferência de admin para outro membro
- Múltiplos admins por grupo
- Persistência em banco de dados (Supabase) — permanece in-memory
- Notificação ao admin quando um não-admin tenta editar
- Histórico de uso do grupo nas dívidas passadas

---

## Mudança no tipo `Group`

```typescript
// types.ts — adicionar campo createdBy
export interface Group {
  id: string;
  name: string;
  splits: Split[];
  createdBy: string;   // ← userId do admin/criador
}
```

`SEED_GROUPS` em `constants.ts` precisa incluir `createdBy: "u1"` nos dois grupos existentes.

---

## Interface pública

### GruposV
```typescript
interface Props {
  groups: Group[];              // todos os grupos
  users: User[];                // para exibir avatares e nomes
  currentUserId: string;        // userId do usuário logado/ativo
  onAdd: () => void;
  onEdit: (g: Group) => void;   // só chamado se currentUserId === g.createdBy
  onDel: (id: string) => void;  // só chamado se currentUserId === g.createdBy
}
```

### GrupoModal
```typescript
interface Props {
  mode: "add" | "edit";
  initial?: Group;
  users: User[];
  currentUserId: string;        // será gravado em createdBy ao criar
  onSave: (g: Omit<Group, "id"> & { id?: string }) => void;
  onClose: () => void;
}
```

---

## Estado interno

### GrupoModal
| Variável | Tipo | Valor inicial | Descrição |
|---|---|---|---|
| `name` | `string` | `""` ou `initial.name` | nome do grupo |
| `splits` | `Split[]` | `[]` ou `initial.splits` | membros + percentuais |

### GruposV
Sem estado local — renderização pura dos dados recebidos.

### page.tsx (mudanças)
| Variável | Tipo | Descrição |
|---|---|---|
| `groups` | `Group[]` | agora com setter |
| `currentUserId` | `string` | ID do usuário ativo; inicializa com `SEED_USERS[0].id` |
| `grupM` | `GrupModalState \| null` | estado do modal de grupo |

---

## Comportamento

### Regra de permissão (admin)
```
isAdmin(group) = group.createdBy === currentUserId
```
- Botões Editar e Excluir são **renderizados apenas** quando `isAdmin(group)` é `true`
- Badge "Admin" aparece no canto superior direito do card quando `isAdmin(group)`
- No modo "edit", o `createdBy` é preservado da versão original (não muda de mãos)

### Fluxo — criar grupo
1. Usuário clica "Novo grupo"
2. GrupoModal abre com `mode="add"`
3. Preenche nome, adiciona membros, ajusta percentuais
4. Salva → `createdBy` é gravado como `currentUserId`
5. Card aparece em GruposV com badge "Admin" visível para o criador

### Fluxo — editar grupo (admin)
1. Admin clica "Editar" no seu card
2. GrupoModal abre com `mode="edit"` e dados preenchidos
3. Admin pode alterar nome, membros, percentuais
4. `createdBy` permanece inalterado no save

### Fluxo — tentativa de edição por não-admin
- Botões Editar e Excluir simplesmente não aparecem no card
- Não há mensagem de erro — a ação é invisível ao não-admin

### Seleção de usuário atual (in-memory)
- `currentUserId` começa como `SEED_USERS[0].id`
- Um `<select>` discreto no TopBar ou no cabeçalho da GruposV permite trocar o usuário ativo para simular diferentes perspectivas (útil para demo sem auth)

### Edge cases e validações
- **Soma ≠ 100%**: botão de salvar desabilitado + pill com "falta X%" ou "excede X%"
- **Nome vazio**: botão de salvar desabilitado
- **Grupo sem membros**: botão de salvar desabilitado
- **Excluir grupo em uso em dívidas**: permitido — splits são copiados na criação da dívida
- **Único membro**: permitido (100% para uma pessoa)
- **Admin removido da lista de membros**: permitido — o `createdBy` não precisa ser membro

---

## Design

### GruposV — Layout
```
[phdr] "Grupos de divisão"  descrição           [+ Novo grupo]

[grid auto-fill minmax(300px)]
  ┌─────────────────────────────────────────────┐
  │ [eyebrow mono: N membros]   [badge "Admin"] │  ← badge só p/ admin
  │ [título serif 22px: Nome do Grupo]          │
  │                                             │
  │  [Avatar] Nome Silva          50%           │
  │  [══════════════════░░░░░░░░░]              │  ← barra cor do avatar
  │  [Avatar] Maria Costa         30%           │
  │  [═══════░░░░░░░░░░░░░░░░░░░]              │
  │  [Avatar] Pedro Lima          20%           │
  │  [═════░░░░░░░░░░░░░░░░░░░░░]              │
  │                                             │
  │ ─────────────────────────────────────────── │
  │ [gbtn Editar]           [abtn danger ×]     │  ← só se isAdmin
  └─────────────────────────────────────────────┘

[empty state se groups.length === 0]
```

### GrupoModal — Layout
```
[MBox: "Novo grupo" | "Editar grupo"]

  [Fld: Nome do grupo]
  [input text autoFocus]

  [label: Membros disponíveis]
  [chips clicáveis dos usuários não adicionados]

  [label: Divisão]    [pill verde/amarela: soma% / 100%]
  [btn gbtn: Dividir igualmente]

  Para cada membro adicionado:
  ┌───────────────────────────────────────────────┐
  │ [Avatar] Nome              [46px input]  %  × │
  │ [barra colorida com user.color, width=pct%]   │
  └───────────────────────────────────────────────┘

  [gbtn Cancelar]   [pbtn Criar grupo / Salvar ←desabilitado se inválido]
```

### Badge "Admin"
```tsx
<span style={{
  fontFamily: "var(--font-mono)", fontSize: 9,
  textTransform: "uppercase", letterSpacing: "0.12em",
  padding: "2px 8px", borderRadius: 999,
  background: "var(--accent-soft)",
  color: "var(--accent-deep)",
  border: "0.5px solid color-mix(in oklab, var(--accent) 30%, transparent)",
}}>
  Admin
</span>
```

### Tokens usados
| Elemento | Token CSS |
|---|---|
| Card de grupo | glass padrão (`color-mix(in oklab, ...)`) |
| Título do grupo | `var(--font-serif)` 22px |
| Eyebrow "N membros" | `var(--font-mono)` uppercase 10px |
| Badge Admin | `var(--accent-soft)` / `var(--accent-deep)` |
| Pill soma OK | `var(--color-background-success)` / `var(--color-text-success)` |
| Pill soma ERRO | `var(--color-background-warning)` / `var(--color-text-warning)` |
| Barra de progresso | `user.color` (única exceção de cor não-token — é dado, não design) |

### Componentes reutilizados
- [x] `Avatar` — membros no card e no modal
- [x] `AvatarStack` — preview compacto no card
- [x] `MBox` + `Overlay` — modal
- [x] `Fld` — campos do formulário

---

## Arquivos afetados além dos principais

| Arquivo | Mudança |
|---|---|
| `lib/types.ts` | `Group` ganha `createdBy: string` |
| `lib/constants.ts` | `SEED_GROUPS` ganha `createdBy: "u1"` em cada item |
| `components/layout/Rail.tsx` | Nova aba `"groups"` com `IconUsersGroup`; `Tab` type atualizado |
| `app/page.tsx` | `groups` ganha setter; `currentUserId` state; handlers `svGrp`, `dlGrp`; wiring `GruposV` + `GrupoModal` |

---

## Segurança
- [x] Sem `dangerouslySetInnerHTML`
- [x] Sem queries concatenadas (N/A — in-memory)
- [x] Sem env secrets no cliente
- [x] Permissão de edição/exclusão verificada no componente via `isAdmin` antes de renderizar os controles
- [x] `createdBy` nunca exposto em inputs editáveis — é gravado automaticamente no save

---

## Checklist de implementação
- [x] `types.ts` atualizado com `createdBy` em `Group`
- [x] `constants.ts` — `SEED_GROUPS` atualizado com `createdBy`
- [x] `GruposV.tsx` criado com listagem, badge admin e permissão por `isAdmin`
- [x] `GrupoModal.tsx` criado com form completo e lógica de splits
- [x] `Rail.tsx` atualizado com aba "Grupos" (`IconUsersGroup`)
- [x] `page.tsx` atualizado com `currentUserId`, `groups` setter, `svGrp`, `dlGrp`, wiring dos dois componentes
- [x] `"use client"` presente nos componentes
- [x] Props com interface nomeada
- [x] Funções exportadas nomeadas
- [x] Só CSS tokens (exceto `user.color` em barras)
- [x] Fontes corretas por contexto
- [x] Ícones somente `@tabler/icons-react`
- [x] Empty state em `GruposV`
- [x] Animação `fy` em `GruposV`, `pop` no `GrupoModal`
- [x] `npx tsc --noEmit` passa sem erros
