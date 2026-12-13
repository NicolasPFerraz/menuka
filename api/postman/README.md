# Postman — Menuka API

Este diretório contém a coleção Postman para a API Menuka: `Menuka.postman_collection.json`.

Breve instruções de uso

1. Importar coleção

   - Abra o Postman → Import → selecione `postman/Menuka.postman_collection.json`.
2. Configurar variáveis (Environment)

   - Importe também `Menuka.postman_environment.json` e preencha `phone`, `password` e `username` com dados de teste locais.
     - `base_url`: ex. `http://localhost:3000`
     - `restaurant_host`: ex. `restaurant1.localhost`
     - `authToken`: (deixe vazio)
     - `adminAuthToken`: (deixe vazio)
3. Observação sobre `Host` / multi-tenant

   - O middleware `restaurantResolver` resolve o restaurante a partir do header `Host` (ex: `restaurant1.localhost`).
   - Para testar localmente, adicione uma entrada no seu `/etc/hosts` apontando `restaurant1.localhost` para `127.0.0.1`:
     - `127.0.0.1 restaurant1.localhost`
4. Autenticação automática (scripts)

   - As requests de `Create Account`, `Login User` e `Admin Login` possuem um script que extrai o cookie `authToken` do header `Set-Cookie` e salva em uma variável do Environment (`authToken` ou `adminAuthToken`).
   - As requests protegidas já usam `Cookie: authToken={{authToken}}` ou `authToken={{adminAuthToken}}` no cabeçalho para simplificar.
5. Fluxo de teste sugerido

   - (Usuário) Execute `Create Account` ou `Login User` → o script irá popular `authToken`.
   - Execute `Get Menu` (público).
   - Execute `Create Order` (usa `authToken`).
   - (Admin) Execute `Admin Login` → o script irá popular `adminAuthToken`.
   - Execute as rotas admin (Get Orders, Create Product, etc.).
6. Dicas

   - Se o servidor não retornar `Set-Cookie` por causa de CORS ou configuração, você pode usar o Cookie Jar do Postman ou colar manualmente o token na variável `authToken`.
   - Ajuste os exemplos de payload na coleção conforme a sua base de dados (IDs e estrutura de `isOrderInput`).

Arquivo na coleção

- `postman/Menuka.postman_collection.json` — coleção com todos os endpoints registrados no projeto (user + admin).

Se quiser, eu adiciono exemplos curl correspondentes a cada request ou gero uma Environment Postman (`.postman_environment.json`) com as variáveis padrão.
