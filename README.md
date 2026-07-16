# NEXO — Next.js + Supabase SSR

Plataforma de gestão jurídica com Server Components, RLS, Portal do Cliente e Jurimetria.

## Stack

- **Frontend:** Next.js 15 (App Router) + React 18 + TypeScript + Tailwind CSS
- **Backend/Auth:** Supabase (PostgreSQL + Auth + Storage + RLS)
- **Architecture:** Server Components + SSR (segurança no servidor, chaves privadas)

## Instalação

```bash
npm install
cp .env.example .env.local  # ou configure as variáveis de ambiente
npm run dev                  # http://localhost:3000
```

## Scripts

- `npm run dev` — desenvolvimento
- `npm run build` — build de produção
- `npm run start` — rodar build
- `npm run typecheck` — verificação de tipos

## Arquitetura

- **Server Components** (`page.tsx` sem `"use client"`): autenticação, listagem de dados via RLS
- **Client Components** (`"use client"` no topo): formulários, upload, estado local
- **Middleware** (`middleware.ts`): refresh automático de sessão, proteção de rotas
- **Utils Supabase:** cliente server (`server.ts`), cliente browser (`client.ts`)

## Segurança (LGPD by design)

Todas as queries usam Row Level Security do PostgreSQL. O cliente enxerga apenas:
- Seus próprios processos (`cliente_user_id = auth.uid()`)
- Documentos marcados como `is_visible_cliente = true`
- Comunicações do seu processo

A barreira é o banco, testada em produção.

## Roadmap

1. ✅ Auth, Onboarding, Processos, Documentos, Comunicações, Jurimetria
2. ⏳ Upload de arquivos para Storage (presigned URLs)
3. ⏳ Convite de equipe pela interface
4. ⏳ Notificações por e-mail (Edge Functions)
5. ⏳ Ingestão DataJud/CNJ para jurimetria

## Deploy

```bash
# Vercel (recomendado — sem config)
vercel deploy

# Ou Docker
docker build -t nexo . && docker run -p 3000:3000 nexo
```

## Próximos passos

1. Criar seu usuário no [Dashboard do Supabase](https://supabase.com/dashboard)
2. Rodar `npm run dev` e fazer o login
3. Criar o escritório pelo onboarding
4. Cadastrar o primeiro processo
