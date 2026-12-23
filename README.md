# 🎮 Caçador de Promoções

Aplicação web para acompanhar preços de jogos e receber alerta por e-mail quando eles baixam de um valor-alvo definido pelo usuário.

🔗 **Testar ao vivo:** https://cacador-de-promocoes.vercel.app
(o backend fica no plano gratuito do Render e "dorme" sem uso — a primeira requisição pode levar até 1 minuto para responder)

## Telas

**Busca de jogos** (consulta a CheapShark em tempo real, com cache):

![Busca de jogos](docs/screenshots/busca-jogos.png)

**Login:**

![Login](docs/screenshots/login.png)

**Minha lista** (lista de desejos com preço-alvo, protegida por login):

![Minha lista](docs/screenshots/minha-lista.png)

## O que o projeto faz

- Busca preços de jogos em tempo real na API pública da [CheapShark](https://apidocs.cheapshark.com/).
- Cadastro e login de usuário, com senha salva como hash (bcrypt) e sessão via JWT.
- Lista de desejos pessoal: cada usuário salva jogos com um preço-alvo.
- Checagem diária automática de preços (GitHub Actions, todo dia às 9h de Brasília) que grava o histórico de preços no banco e, quando o preço cai abaixo do alvo, envia um e-mail de alerta (via Resend).
- A checagem é idempotente: rodar mais de uma vez no mesmo dia não duplica o histórico.

## Stack

**Backend:** Node.js, Express 5, TypeScript, Prisma 7 (PostgreSQL via Neon), bcrypt, JWT, Resend.
**Frontend:** React + Vite.
**Infraestrutura:** backend no Render, frontend no Vercel, automação diária com GitHub Actions.

## Decisões técnicas

- **Autenticação sem guardar sessão no servidor:** o login gera um JWT (`jsonwebtoken`), que o frontend guarda e reenvia em cada requisição (`Authorization: Bearer <token>`). O servidor não "lembra" quem está logado — ele só confere a assinatura do token a cada chamada, via um middleware (`authMiddleware`).
- **Prevenção de enumeração de usuários:** tanto no login (e-mail inexistente vs. senha errada) quanto na remoção de item da wishlist (item inexistente vs. item de outro usuário), a resposta de erro é idêntica nos dois casos — assim não dá pra descobrir, por tentativa e erro, quais e-mails ou IDs existem no banco.
- **Idempotência na checagem de preços:** antes de checar o preço de um item, o serviço confere se já existe um registro de histórico com a data de hoje; se existir, pula o item. Isso evita duplicar linhas no banco se o job rodar mais de uma vez no mesmo dia (por exemplo, um reprocessamento manual).
- **`onDelete: Cascade` no histórico de preços:** ao apagar um item da wishlist, o Postgres apaga junto o histórico de preços associado a ele — sem isso, a remoção falhava com erro de chave estrangeira sempre que o item já tinha histórico registrado.
- **Variável de conexão separada para o Prisma CLI:** o `prisma.config.ts` usa uma `DIRECT_URL` (conexão direta com o Neon) só para comandos do Prisma (`generate`/`migrate`), diferente da `DATABASE_URL` (via connection pooler) usada pela aplicação em tempo de execução.
- **Frontend gerado com apoio de IA:** as telas (React) foram construídas com assistência de IA; o foco de aprendizado deste projeto foi o backend (API, banco de dados, autenticação e automação).

## Rodando localmente

```bash
# Backend
cd backend
npm install
npx prisma generate
npm run dev

# Frontend (em outro terminal)
cd frontend
npm install
npm run dev
```

Você vai precisar de um arquivo `.env` em `backend/` com `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `RESEND_API_KEY` e `CRON_SECRET`, e um `.env` em `frontend/` com `VITE_API_URL` apontando para o backend.
