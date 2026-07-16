# NEXO

NEXO is a system in development focused on organizing core workflows, data, decisions, and operational routines in one reliable place.

## Resumo do Sistema

O NEXO nasce como uma base organizada para evoluir o produto com controle de versao, documentacao clara e estrutura preparada para codigo, testes e integracoes futuras.

## Tecnologias Previstas

- Frontend: Vinext, React, TypeScript e Tailwind CSS.
- Backend: Cloudflare Worker compativel com Sites.
- Banco de dados: ainda nao usado nesta versao.
- Testes automatizados: a definir com a stack escolhida.
- Versionamento: Git e GitHub.

## Interface Atual

O painel publicado do Sistema Nexo ja permite acompanhar a esteira operacional,
criar solicitacoes, selecionar processos, reatribuir responsaveis, marcar itens
como validados e manter um historico local das ultimas acoes no navegador.

URL de producao:
https://sistema-nexo-20260716.maquinademinerao.chatgpt.site

## Estrutura de Pastas

- `docs/` - planejamento, escopo, decisoes tecnicas e notas do produto.
- `app/` - interface principal do painel operacional.
- `build/` - plugin local de build do Sites.
- `public/` - assets publicos do site.
- `src/` - codigo-fonte da aplicacao.
- `tests/` - testes automatizados.
- `.gitignore` - regras para evitar envio de arquivos sensiveis ou gerados.

## Como Rodar Localmente

```bash
pnpm install
pnpm run dev
pnpm run lint
pnpm run build
```

## Como Contribuir

1. Criar uma branch a partir de `main`.
2. Implementar a alteracao com escopo claro.
3. Atualizar documentacao quando necessario.
4. Executar testes antes de enviar.
5. Abrir um pull request para revisao.

## Proximos Passos

1. Definir o primeiro modulo funcional do NEXO.
2. Escolher a stack inicial.
3. Criar o scaffold da aplicacao.
4. Configurar comandos de desenvolvimento e testes.
5. Preparar o projeto para conexao com o Mocha.com.
