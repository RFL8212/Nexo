# NEXO

NEXO is a system in development focused on organizing core workflows, data, decisions, and operational routines in one reliable place.

## Resumo do Sistema

O NEXO nasce como uma base organizada para evoluir o produto com controle de versao, documentacao clara e estrutura preparada para codigo, testes e integracoes futuras.

## Tecnologias

- Backend: Node.js e Express.
- Banco de dados: MongoDB.
- ODM: Mongoose.
- Autenticacao: JWT.
- Testes automatizados: Jest, Supertest e MongoDB Memory Server.
- Versionamento: Git e GitHub.

## Estrutura de Pastas

- `docs/` - planejamento, escopo, decisoes tecnicas e notas do produto.
- `src/` - codigo-fonte da aplicacao.
- `scripts/db/` - seed, reset, migracao de indices, backup e restore.
- `tests/` - testes automatizados.
- `.gitignore` - regras para evitar envio de arquivos sensiveis ou gerados.

## Como Rodar Localmente

Crie um arquivo `.env` baseado em `.env.example` e preencha as variaveis locais.

Instale as dependencias:

```bash
npm install
```

Execute a API:

```bash
npm run dev
```

Scripts de banco:

```bash
npm run db:seed
npm run db:reset
npm run db:migrate
npm run db:backup
npm run db:restore
```

Testes:

```bash
npm test
```

## Como Contribuir

1. Criar uma branch a partir de `main`.
2. Implementar a alteracao com escopo claro.
3. Atualizar documentacao quando necessario.
4. Executar testes antes de enviar.
5. Abrir um pull request para revisao.

## Proximos Passos

1. Configurar ambiente MongoDB real.
2. Conectar a API ao frontend ou ao Mocha.com.
3. Evoluir controllers especificos por modulo.
4. Adicionar politicas refinadas de escopo por equipe e usuario.
5. Preparar pipeline de deploy.
