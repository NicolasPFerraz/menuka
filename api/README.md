# Menuka API

  Uma API multi-tenant para restaurantes que permite gerenciar cardápio, clientes, pedidos e recursos administrativos.

   Principais pontos:

- Multi-tenant: o restaurante é identificado a partir do host da requisição (middleware `restaurantResolver`).
- Autenticação via JWT armazenado em cookie (`authToken`) para clientes e administradores.

## Visão geral

   Menuka permite que clientes criem conta, façam login, consultem o cardápio e criem pedidos. Administradores podem fazer login, gerenciar produtos, alterar disponibilidade e acompanhar pedidos do restaurante.

## Tecnologias

- Node.js, Express, TypeScript
- Prisma (Postgres)
- JWT para autenticação

## Prefixo

   Todas as rotas são expostas sob o prefixo `/api` (veja `src/app.ts`).

## Endpoints (lista completa)

   Observação: a lista abaixo reflete as rotas registradas em `src/routes` e os middlewares aplicados.

### Rotas públicas / de usuário

- POST /api/account

  - Descrição: Cria uma nova conta de cliente e seta cookie `authToken`.
  - Middlewares: `restaurantResolver`
  - Body (JSON): { phone: string, password: string }
  - Sucesso: 201 Created
- POST /api/login

  - Descrição: Autentica cliente e seta cookie `authToken`.
  - Middlewares: `restaurantResolver`
  - Body (JSON): { phone: string, password: string }
  - Sucesso: 200 OK
- GET /api/menu

  - Descrição: Retorna o cardápio do restaurante (opcional filtro por dia).
  - Middlewares: `restaurantResolver`
  - Query params: ?day=`<string>` (opcional)
  - Sucesso: 200 OK (JSON com menu)
- POST /api/order

  - Descrição: Cria um novo pedido para o cliente autenticado.
  - Middlewares: `restaurantResolver`, `authenticateUser`
  - Body (JSON): formato validado por `isOrderInput` (veja `src/types/isOrderInput.ts`). Deve incluir itens do pedido e informações necessárias.
  - Sucesso: 201 Created (retorna o pedido criado)

### Rotas administrativas (/api/admin)

- POST /api/admin/login

  - Descrição: Autentica administrador do restaurante e seta cookie `authToken`.
  - Middlewares: `restaurantResolver`
  - Body (JSON): { username: string, password: string }
  - Sucesso: 200 OK
- GET /api/admin/order

  - Descrição: Lista pedidos do restaurante.
  - Middlewares: `restaurantResolver`, `authenticateAdmin`
  - Sucesso: 200 OK
- PATCH /api/admin/order/status/:id

  - Descrição: Atualiza o status de um pedido.
  - Middlewares: `restaurantResolver`, `authenticateAdmin`
  - Params: :id (id do pedido, número inteiro)
  - Body (JSON): { newStatus: string } — deve ser um dos valores válidos definidos em `src/types/order.d.ts` (`validStatuses`).
  - Sucesso: 200 OK
- PATCH /api/admin/product/availability/:id/

  - Descrição: Atualiza disponibilidade (isAvailable) de um produto.
  - Middlewares: `restaurantResolver`, `authenticateAdmin`
  - Params: :id (id do produto)
  - Body (JSON): { isAvailable: boolean }
  - Sucesso: 200 OK
- POST /api/admin/product

  - Descrição: Cria um novo produto no cardápio.
  - Middlewares: `restaurantResolver`, `authenticateAdmin`
  - Body (JSON): { name: string, description: string, price: number, availableDays: string[], filePath: string }
  - Sucesso: 201 Created
- DELETE /api/admin/product/:id

  - Descrição: Remove um produto do cardápio.
  - Middlewares: `restaurantResolver`, `authenticateAdmin`
  - Params: :id (id do produto)
  - Sucesso: 200 OK
- POST /api/admin/product/get-upload-url

  - Descrição: Gera URL de upload (presigned) e retorna `uploadUrl` e `filePath`.
  - Middlewares: `authenticateAdmin`, `restaurantResolver` (o endpoint delega para `uploadRouter`)
  - Body (JSON): { fileName: string, contentType: string }
  - Sucesso: 200 OK (JSON { uploadUrl, filePath })

## Autenticação

- A API usa JWTs. Os tokens são armazenados em cookie chamado `authToken` (httpOnly). As middlewares `authenticateUser` e `authenticateAdmin` verificam o cookie.
- A variável de ambiente `JWT_SECRET` deve estar definida para validação de tokens.

## Execução local

Consulte o [guia de configuração](../README.md) e a [coleção do Postman](postman/README.md).
