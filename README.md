# Menuka

Sistema de pedidos para restaurantes. O cliente consulta o cardápio, monta o carrinho e acompanha o pedido. No painel administrativo, a equipe gerencia produtos, atualiza o andamento dos pedidos e atribui entregadores.

## Como o projeto está organizado

| Pasta | Responsabilidade | Tecnologias |
| --- | --- | --- |
| [api](api) | Autenticação, cardápios, pedidos e cálculo de entrega | Node.js, TypeScript, Express, Prisma e PostgreSQL |
| [front](front) | Loja, carrinho, acompanhamento e painel administrativo | React, TypeScript, Vite e Tailwind CSS |
| [api/postman](api/postman) | Exemplos de requisições para teste | Postman |

A API identifica o restaurante pelo primeiro segmento do domínio e busca seu registro no PostgreSQL. Em desenvolvimento, a variável `HOST` permite simular esse domínio localmente. A autenticação usa JWT em cookies HTTP-only.

## Execução local

Use Node.js 22 ou 24, npm e um banco PostgreSQL vazio, exclusivo para testes. Cada pasta tem seu próprio arquivo de dependências.

### 1. Configurar a API

Na raiz do repositório, execute

```sh
cd api
npm ci
cp .env.example .env
```

Preencha o arquivo `api/.env` antes de iniciar o servidor.

- Configure `DATABASE_URL` e `SHADOW_DATABASE_URL` com bancos de desenvolvimento distintos.
- Gere valores aleatórios e independentes para `JWT_SECRET` e `COOKIE_SECRET`.
- Configure `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` no servidor. A chave de serviço deve ficar exclusivamente na API.
- Para calcular distâncias e taxas de entrega, configure `RADAR_SECRET_KEY`.
- Mantenha `HOST=restaurant1.localhost` para o restaurante de demonstração e `FRONTEND_ORIGINS=http://localhost:8080` para a interface local.

Para um banco novo, use o esquema Prisma atual. As migrações antigas foram mantidas como histórico e não cobrem todas as tabelas atuais. Execute a carga de exemplo apenas uma vez.

```sh
npx prisma generate
npx prisma db push
npx tsx src/db/seed.ts
npm run dev
```

A API atende em `http://localhost:3000/api`. A carga cria um restaurante sem produtos ou administradores. Cadastre dados de teste para explorar os fluxos completos.

### 2. Configurar a interface

Em outro terminal, a partir da raiz, execute

```sh
cd front
npm ci
cp .env.example .env
```

Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com a URL e a chave pública do projeto. Configure `VITE_STORAGE_BASE_URL` com a URL pública do bucket `restaurant-images`, incluindo a barra final. As permissões do bucket devem ser configuradas no Supabase. Variáveis com prefixo `VITE_` ficam visíveis no navegador.

Execute `npm run dev` e abra [localhost:8080](http://localhost:8080).

## Verificação

Execute `npm run build` em cada pasta para compilar os projetos. Com o banco e a API em execução, consulte o cardápio de demonstração com `curl http://localhost:3000/api/menu`. Para testar os demais fluxos, importe a coleção e o ambiente da pasta [Postman](api/postman).
