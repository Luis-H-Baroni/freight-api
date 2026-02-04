# Freight API

API REST para sistema de cálculo de frete, gerenciamento de pedidos, pagamentos e entregas.

## Pré-requisitos

- Node.js 20 ou superior
- PostgreSQL
- npm ou yarn

## Instalação

1. Clone o repositório:

```bash
git clone https://github.com/Luis-H-Baroni/freight-api.git
cd freight-api
```

2. Instale as dependências:

```bash
npm install
```

## Configuração

1. Copie o arquivo de exemplo de variáveis de ambiente:

```bash
cp .env.example .env
```

2. Edite o arquivo `.env` com suas configurações:

```
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=freight

# JWT
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h

# External APIs
BRASIL_API_URL=https://brasilapi.com.br
OSRM_API_URL=http://router.project-osrm.org
```

## Banco de Dados

### Executar migrações

Para criar as tabelas no banco de dados:

```bash
npm run typeorm migration:run -- -d src/config/database.ts
```

Para reverter a última migração:

```bash
npm run typeorm migration:revert -- -d src/config/database.ts
```

## Executar a Aplicação

### Modo Desenvolvimento

```bash
npm run dev
```

### Modo Produção

```bash
npm run build
npm start
```

A API estará disponível em `http://localhost:3000`

## Testes

### Executar todos os testes

```bash
npm test
```

### Executar testes em modo watch

```bash
npm run test:watch
```

### Gerar relatório de cobertura

```bash
npm run test:coverage
```

## Scripts Disponíveis

- `npm run build` - Compila o código TypeScript
- `npm start` - Inicia o servidor em produção
- `npm run dev` - Inicia o servidor em desenvolvimento
- `npm test` - Executa os testes
- `npm run test:watch` - Executa testes em modo watch
- `npm run test:coverage` - Gera relatório de cobertura de testes
- `npm run lint` - Verifica problemas de código com ESLint
- `npm run lint:fix` - Corrige automaticamente problemas de ESLint
- `npm run format` - Verifica formatação do código com Prettier
- `npm run format:fix` - Formata automaticamente o código com Prettier
- `npm run typeorm` - Executa comandos do TypeORM

## Tecnologias

- TypeScript
- Node.js + Express
- PostgreSQL
- TypeORM
- JWT (JSON Web Tokens)
- Jest (testes)
- ESLint + Prettier (qualidade de código)

## API Endpoints

A API possui os seguintes recursos principais:

- **Autenticação** - Login para usuários e funcionários
- **Usuários** - CRUD de usuários
- **Pedidos** - Gerenciamento de pedidos de frete
- **Cálculo de Frete** - Cálculo de distância e preço
- **Pagamentos** - Processamento de pagamentos
- **Entregas** - Controle de entregas
- **Ponto Eletrônico** - Registro de ponto dos funcionários
- **Estatísticas** - Relatórios e métricas

** A API externa Brasil API /cep/v2 não está retornando as coordenadas de longitude e latitude. **
