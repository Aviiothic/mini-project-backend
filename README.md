**Project Overview**

This repository is a small Client Management System API built with NestJS and TypeORM. It provides CRUD operations for Clients, Plans, and Tickets. The current schema models a one-to-many relationship between Plans and Clients (a client belongs to a single plan) and tickets linked to clients.

**Quick Links**
- Source: `src/`
- Dockerfile: `./Dockerfile`
- Compose: `./docker-compose.yml`

**Requirements**
- Node 18+
- npm
- Podman or Docker (for `docker-compose`)
- Oracle Instant Client (required by `oracledb` at runtime) if you use Oracle DB

**Install**

Run:

```
npm install
```

**Run (development)**

```
npm run start:dev
```

**Run tests**

```
npm test
```


**Environment Variables**
The app reads DB config from environment variables (see `src/config/database.config.ts`). Useful variables:

- `DB_TYPE` (default: `oracle`)
- `DB_HOST` (default: `localhost` / `db` in compose)
- `DB_PORT` (default: `1521`)
- `DB_USERNAME` (default: `anupam`)
- `DB_PASSWORD` (default: `anupam123`)
- `DB_SERVICE_NAME` (default: `FREEPDB1`)
- `DB_SYNCHRONIZE` (default: `true` in development)


**Database Schema (summary)**

- `Plan` (table: `plan`)
  - `planId` (PK, number)
  - `planName` (string)
  - `startDate`, `endDate` (date)
  - `status` (enum: `Active` | `Expired`)
  - Relations: `clients` (OneToMany → `Client`)

- `Client` (table: `client`)
  - `clientId` (PK, number)
  - `name`, `email`, `contact`, `type`, `status`
  - `planId` (FK → `Plan.planId`) — Each client belongs to one plan
  - Relations: `tickets` (OneToMany → `Ticket`)

- `Ticket` (table: `ticket`)
  - `ticketId` (PK)
  - `title`, `description`, `status`
  - `clientId` (FK → `Client.clientId`) — Each ticket belongs to one client



**APIs Exposed**

Base path: `/`

- Clients (`/clients`)
  - `POST /clients` — Create client. Body (JSON):
    ```json
    { "name": "Alice", "type": "Individual", "email": "a@b.com", "contact": "1234567890", "planId": 1 }
    ```
    Validation: `email` must be unique, `planId` must reference an existing plan.

  - `GET /clients` — List clients (includes `plan` and `tickets` relations)
  - `GET /clients/:id` — Get client by id
  - `PATCH /clients/:id` — Update client (you can update `planId` to change the plan)
  - `DELETE /clients/:id` — Delete client

- Plans (`/plans`)
  - `POST /plans` — Create plan. Body example:
    ```json
    { "planName": "Gold", "startDate": "2025-01-01", "endDate": "2025-12-31", "status": "Active" }
    ```
  - `GET /plans` — List plans (includes `clients` relation)
  - `GET /plans/:id` — Get plan by id
  - `PATCH /plans/:id` — Update plan
  - `DELETE /plans/:id` — Delete plan

- Tickets (`/tickets`)
  - `POST /tickets` — Create ticket. Body example:
    ```json
    { "title": "Issue", "description": "Details", "clientId": 1 }
    ```
    The `clientId` must reference an existing client.
  - `GET /tickets` — List tickets (includes `client` relation)
  - `GET /tickets/:id` — Get ticket by id
  - `PATCH /tickets/:id` — Update ticket (can change `clientId`)
  - `DELETE /tickets/:id` — Delete ticket

**Validation and Errors**
- DTOs use `class-validator` for input validation (e.g., `CreateClientDto` requires valid email, min/max lengths, and `planId` integer).
- Services throw `NotFoundException` for missing resources and `ConflictException` for uniqueness violations.

**Testing**
- Unit tests with Jest are available. Run:

```
npm test
```

All controller and service unit tests are currently included under `src/*/*.spec.ts` and mock repositories are used to keep tests fast and DB-independent.

**Run with Docker Compose (API + Oracle XE)**

The project includes `Dockerfile` and `docker-compose.yml` to run the API and an Oracle XE container locally. Before starting, if your app uses `oracledb`, provide Oracle Instant Client libraries by mounting them into the API container at `/opt/oracle` (see notes below).

Start:

```
docker compose up --build -d
```

Check logs:

```
docker compose logs -f api
docker compose logs -f db
```

Stop and remove:

```
docker compose down
```
