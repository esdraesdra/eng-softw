# MotorTech - Prototipo de ERP para Oficina Mecanica

Prototipo simples de sistema de gestao de oficina mecanica, baseado nos DFDs do projeto:

- **Cliente** envia dados do veiculo / pedido de servico, aprova orcamentos
- **Sistema** administra Clientes/Veiculos (D1), Orcamentos, Ordens de Servico (D2) e Faturamento
- **Mecanico** recebe instrucoes de trabalho e confirma conclusao
- **Administrador** consulta relatorios de faturamento/trabalhos

O sistema possui dois perfis de acesso (selecionados via menu, sem autenticacao real):
- **Administrador** — acesso completo (Clientes, Veiculos, Orcamentos, Ordens de Servico, Faturamento)
- **Mecanico** — acesso restrito a "Minhas Ordens de Servico" (apenas as O.S. atribuidas a ele)

## Stack

Node.js + Express + SQLite via `@libsql/client` (arquivo local em dev, [Turso](https://turso.tech) em producao) + EJS (server-side rendering) + CSS simples.

## Como rodar localmente

```
cd erp-oficina
npm install
npm run seed     # cria dados iniciais (2 clientes, 2 veiculos, 2 mecanicos)
npm start
```

Acesse: http://localhost:3000

Sem nenhuma variavel de ambiente configurada, o app usa um arquivo SQLite local (`src/db/oficina.db`). Para recomecar do zero, apague esse arquivo e rode `npm run seed` novamente.

## Deploy no Vercel + Turso

O Vercel roda em funcoes serverless com disco efemero, entao um arquivo SQLite local nao persiste entre requisicoes. Por isso o banco em producao usa o [Turso](https://turso.tech) (SQLite hospedado, compativel quase 1:1 com o driver local, free tier generoso).

1. **Criar o banco no Turso** (instale a CLI com `curl -sSfL https://get.tur.so/install.sh | bash` ou veja [docs.turso.tech](https://docs.turso.tech)):
   ```
   turso auth login
   turso db create motortech
   turso db show motortech --url
   turso db tokens create motortech
   ```
2. **Aplicar o schema e o seed no banco remoto** (defina as variaveis localmente e rode o seed apontando para o Turso):
   ```
   set TURSO_DATABASE_URL=<url do passo anterior>
   set TURSO_AUTH_TOKEN=<token do passo anterior>
   npm run seed
   ```
3. **No painel do Vercel** (Project Settings → Environment Variables), adicione `TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN` com os mesmos valores.
4. **Deploy**: conecte o repositorio no Vercel (ou rode `vercel` pela CLI) — o `vercel.json` ja redireciona todas as rotas para `api/index.js`, que reexporta o app Express.

Sem essas variaveis configuradas no Vercel, o app tentaria escrever em `src/db/oficina.db`, que e efemero la — os dados resetariam a cada novo deploy/cold start.

## Fluxo do prototipo (segue os DFDs)

1. **Clientes / Veiculos** — cadastro (processo "Administrar Veiculos e Clientes", D1)
2. **Orcamentos** — criar a partir do pedido do cliente; cliente aprova ou rejeita
3. **Ordens de Servico** — geradas somente a partir de orcamento aprovado; atribuir mecanico, dar instrucoes, iniciar, e o mecanico confirma a conclusao (D2)
4. **Faturamento** — gerar fatura a partir de O.S. concluida; relatorio com totais faturado/pago/pendente (visao do Administrador)

## Estrutura

```
api/
  index.js           # reexporta src/app.js como funcao serverless (Vercel)
src/
  app.js             # configuracao do express (rotas, middlewares) - sem listen
  server.js           # so chama app.listen, usado em dev local
  db/                # schema.sql, conexao @libsql/client e seed
  routes/            # uma rota por modulo (clientes, veiculos, orcamentos, ordens, faturamento)
  views/             # templates EJS por modulo + layout/partials
  public/css/        # estilo simples
vercel.json          # redireciona todas as rotas para api/index.js
```
