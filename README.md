# TCC_Forja-IE2A

## Nome da empresa e do sistema: 
 - **Empresa:** Forja
 - **Sistema:** IE2A

## Logo do projeto:
 ![Logo](/public/images/image.png)

## Descrição do sistema:
 
O IE2A é uma plataforma web para descobrir, pesquisar e organizar jogos em um único ambiente. A aplicação permite cadastro e autenticação de usuários, consulta de catálogo, gerenciamento de favoritos, biblioteca pessoal e administração dos jogos cadastrados.

## Objetivo e problema que pretende resolver:
O objetivo do IE2A é reunir jogos de diferentes plataformas e empresas em um único catálogo, evitando a necessidade de visitar vários sites para encontrar os títulos desejados. O sistema busca oferecer praticidade, organização e economia de tempo aos usuários.

## Principais funcionalidades:
 - Cadastro e login de usuários.
 - Pesquisa de jogos por título, gênero ou plataforma.
 - Visualização do catálogo com nome, imagem, gênero, plataforma e preço.
 - Direcionamento para o link de compra do jogo.
 - Adição e remoção de jogos dos favoritos.
 - Gerenciamento da biblioteca pessoal e do progresso dos jogos.
 - Cadastro, edição e exclusão de jogos por administradores.
 - Gerenciamento de perfil e funcionários.

## Tecnologias utilizadas:
 - TypeScript.
 - CSS.
 - React.
 - Next.js no frontend.
 - Node.js e Express no backend.
 - Prisma e SQLite no banco de dados.
 - JWT para autenticação.
 - bcrypt para proteção de senhas.

## Integrantes do grupo:
 - Ismael
 - Enzo
 - Antony
 - Alfredo

## Instruções básicas para executar o projeto:

### Requisitos

- Node.js 24 ou versão compatível.
- NPM.

### 1. Instalar as dependências

Na pasta raiz do projeto, instale as dependências do backend e do frontend:

```powershell
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configurar o backend

Entre na pasta `backend`, copie o arquivo de exemplo e configure as variáveis:

```powershell
cd backend
Copy-Item .env.example .env
```

No arquivo `.env`, configure pelo menos `DATABASE_URL` e `JWT_SECRET`. Para criar o usuário administrador, também configure `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_CPF` e `ADMIN_PASSWORD`.

Gere o cliente Prisma, aplique as migrações e prepare o banco:

```powershell
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed:admin
npm run prisma:seed:games
```

O `prisma:seed:games` é opcional e adiciona jogos de demonstração ao catálogo.

### 3. Executar o backend

Ainda na pasta `backend`, execute:

```powershell
npm run dev
```

O backend estará disponível em `http://127.0.0.1:3333`.

### 4. Executar o frontend

Abra outro terminal na pasta raiz do projeto e execute:

```powershell
npm install --prefix frontend
npm run dev --prefix frontend
```

O frontend estará disponível em `http://localhost:3000`.

### 5. Validar o projeto

Na pasta `backend`, execute:

```powershell
npm run build
npm test
```

Na pasta `frontend`, execute:

```powershell
npm run lint
npm run build
```
