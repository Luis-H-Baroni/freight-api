# Freight API

A REST API for shipping cost calculation, order management, payment processing, and delivery tracking. The system integrates with external APIs to calculate distances between Brazilian postal codes (CEP), manage user accounts for customers, managers, and delivery drivers, process payments, provide order tracking and employee time clock functionality.

## Prerequisites

- Node.js 20 or higher
- PostgreSQL
- npm ou yarn

## Installation

1. Clone the repository:

```bash
git clone https://github.com/Luis-H-Baroni/freight-api.git
cd freight-api
```

2. Install dependencies:

```bash
npm install
```

## Configuration

1. Copy the environment variables example file:

```bash
cp .env.example .env
```

2. Edit the `.env` file with your settings:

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

## Run the Application

### Docker Compose

```bash
docker-compose up
```

The API will be available at `http://localhost:3000`

## Database

### Run migrations

To create tables in the database:

```bash
npm run typeorm migration:run -- -d src/config/database.ts
```

Or using typeorm-cli sync:

```bash
npm run typeorm schema:sync
```

To revert the last migration:

```bash
npm run typeorm migration:revert -- -d src/config/database.ts
```

## Tests

### Run all tests

```bash
npm test
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Generate coverage report

```bash
npm run test:coverage
```

## Available Scripts

- `npm run build` - Compile TypeScript code
- `npm start` - Start server in production
- `npm run dev` - Start server in development
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Generate test coverage report
- `npm run lint` - Check code issues with ESLint
- `npm run lint:fix` - Automatically fix ESLint issues
- `npm run format` - Check code formatting with Prettier
- `npm run format:fix` - Automatically format code with Prettier
- `npm run typeorm` - Run TypeORM commands

## Technologies

- TypeScript
- Node.js + Express
- PostgreSQL
- TypeORM
- JWT (JSON Web Tokens)
- Swagger UI (API documentation)
- Jest (tests)
- ESLint + Prettier (code quality)

## API Documentation

Interactive API documentation is available via Swagger UI:

```
http://localhost:3000/api-docs
```

## API Endpoints

The API has following main resources:

- **Authentication** - Login for users and employees
- **Users** - User CRUD operations
- **Orders** - Freight order management
- **Freight Calculation** - Distance and price calculation
- **Payments** - Payment processing
- **Deliveries** - Delivery control
- **Time Clock** - Employee time clock registration
- **Statistics** - Reports and metrics

** Note: The external Brasil API /cep/v2 endpoint is not returning longitude and latitude coordinates. **
