# CRUD Projeto (NestJS + Prisma + PostgreSQL)

API RESTful em NestJS com dois domínios no mesmo projeto:

- Prova: `Profile`, `User`, `Address`
- Cinema: `Genero`, `Filme`, `Sala`, `Sessao`, `Ingresso`, `LancheCombo`, `Pedido`

## Requisitos

- Node.js 20+
- npm
- PostgreSQL rodando localmente

## 1. Instalar dependências

```bash
npm install
```

## 2. Configurar variáveis de ambiente

No arquivo `.env`:

```dotenv
DATABASE_URL="postgresql://SEU_USUARIO:SUA_SENHA@localhost:5432/SEU_BANCO?schema=public"
```

Altere usuário/senha/porta/banco conforme seu ambiente.

## 3. Subir banco e aplicar migrações

```bash
npx prisma migrate dev
npx prisma generate
```

Se quiser abrir o banco visualmente:

```bash
npx prisma studio
```

## 4. Rodar aplicação

```bash
npm run start:dev
```

API local:

- `http://localhost:3000`

Swagger:

- `http://localhost:3000/api/docs`

## 5. Rodar testes

```bash
# unit
npm run test

# e2e
npm run test:e2e

# cobertura
npm run test:cov
```

## Endpoints principais

### Prova

- `POST /profiles`
- `GET /profiles`
- `GET /profiles/:id`
- `PATCH /profiles/:id`
- `DELETE /profiles/:id`

- `POST /users`
- `GET /users`
- `GET /users/:id`
- `PATCH /users/:id`
- `DELETE /users/:id`

- `POST /addresses`
- `GET /addresses`
- `GET /addresses/:id`
- `PATCH /addresses/:id`
- `DELETE /addresses/:id`

### Cinema

- `POST /generos`, `GET /generos`, `GET /generos/:id`, `PATCH /generos/:id`, `DELETE /generos/:id`
- `POST /filmes`, `GET /filmes`, `GET /filmes/:id`, `PATCH /filmes/:id`, `DELETE /filmes/:id`
- `POST /salas`, `GET /salas`, `GET /salas/:id`, `PATCH /salas/:id`, `DELETE /salas/:id`
- `POST /sessoes`, `GET /sessoes`, `GET /sessoes/:id`, `PATCH /sessoes/:id`, `DELETE /sessoes/:id`
- `POST /ingressos`, `GET /ingressos`, `GET /ingressos/:id`
- `POST /lanches-combos`, `GET /lanches-combos`, `GET /lanches-combos/:id`, `PATCH /lanches-combos/:id`, `DELETE /lanches-combos/:id`
- `POST /pedidos`, `GET /pedidos`, `GET /pedidos/:id`

## Regras de negócio implementadas

- Sessao: bloqueia sobreposição de horário na mesma sala.
- Ingresso: bloqueia venda acima da capacidade da sala.
- Pedido: calcula `valorTotal` automaticamente (ingressos + combos).

## Problemas comuns

- `EADDRINUSE: 3000`: já existe processo usando a porta 3000.
- Erro de conexão no Prisma: revise a `DATABASE_URL` e se o PostgreSQL está ativo.
- Migração com drift: use `npx prisma migrate reset` em ambiente de desenvolvimento.
