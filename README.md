# TicketDesk — MERN Ticket System (CRUD + DB)

A full-stack **MERN** (MongoDB, Express, React, Node.js) Ticket Management System structured across every application layer with complete **Create, Read, Update, and Delete** operations for tickets (`id`, `title`, `description`, `status`, `priority`).

## Architecture (Every Layer)

| Layer | Technology | Location | Responsibility |
| --- | --- | --- | --- |
| **Database** | MongoDB + Mongoose | `server/src/models/Ticket.js`, `Counter.js` | Schema validation, indexes, timestamps, atomic sequential `id` (`TKT-1001`, ...) |
| **Repository** | Mongoose Queries | `server/src/repositories/ticketRepository.js` | Data access, filtering, search, sorting, aggregation stats |
| **Service** | Node.js ES Modules | `server/src/services/ticketService.js` | Business rules, ID generation, HTTP error mapping |
| **Middleware** | Express Middleware | `server/src/middleware/validateTicket.js`, `errorHandler.js` | Input validation and centralized error responses |
| **Controller & Routes** | Express Router | `server/src/controllers/ticketController.js`, `routes/ticketRoutes.js` | REST API endpoints for full CRUD |
| **API Client & State** | Fetch + React Hooks | `client/src/api/ticketApi.js`, `client/src/hooks/useTickets.js` | Frontend HTTP client, state sync, filters |
| **Presentation UI** | React 19 + Vite | `client/src/components/*`, `client/src/App.jsx` | Dashboard stats, search/filters, inline status/priority updates, modals |

## Ticket Schema

- `id` (`String`, unique, auto-generated `TKT-1001`, `TKT-1002`, ...; routes accept either `id` or MongoDB `_id`)
- `title` (`String`, required, 3–150 chars)
- `description` (`String`, required, 5–5000 chars)
- `status` (`open` | `in_progress` | `resolved` | `closed`, default `open`)
- `priority` (`low` | `medium` | `high` | `critical`, default `medium`)
- `createdAt`, `updatedAt` (automatic Mongoose timestamps)

## API Endpoints

### Authentication & Authorization (`/api/auth`)
- `POST /api/auth/signup` — Register a new `user` account (`name`, `email`, `password`) and receive a JWT
- `POST /api/auth/login` — Authenticate with `email` & `password` and receive a JWT
- `GET /api/auth/me` — Get the authenticated user's profile (`Authorization: Bearer <token>`)
- `GET /api/auth/users` — List all users (**Admin only**, returns `403` for standard users)

### Tickets (`/api/tickets` — requires `Authorization: Bearer <token>`)
- `GET /api/health` — API & MongoDB connection status
- `GET /api/tickets` — List tickets (`?status=&priority=&search=&sort=`) + summary stats (standard users see their own tickets; admins see all)
- `GET /api/tickets/stats` — Aggregated counts by status and priority
- `GET /api/tickets/:id` — Read a single ticket by `id` or `_id` (owner or admin)
- `POST /api/tickets` — Create a new ticket (assigned to authenticated user)
- `PUT /api/tickets/:id` — Full ticket update (owner or admin)
- `PATCH /api/tickets/:id` — Partial ticket update (owner or admin)
- `DELETE /api/tickets/:id` — Delete a ticket (owner or admin)

## Setup & Run

1. **Install all dependencies** (root, server, and client):
   ```bash
   npm run install:all
   ```

2. **Configure MongoDB**:
   Edit `server/.env` if needed (defaults to `mongodb://127.0.0.1:27017/ticket_system`).

3. **Run in development**:
   - With local/Atlas MongoDB:
     ```bash
     npm run dev
     ```
   - Zero-setup in-memory MongoDB (no external `mongod` service needed):
     ```bash
     npm run dev:memory
     ```

4. **Seed sample tickets** (optional):
   ```bash
   npm --prefix server run seed
   ```

5. **Run backend integration tests**:
   ```bash
   npm test
   ```

6. **Build frontend for production**:
   ```bash
   npm run build
   ```

## Run Everything with Docker Compose

Start MongoDB (`mongo`), the Express API (`api`), and the Nginx-served React frontend (`web`) with one command:

```bash
docker compose up --build
```

- Web UI: `http://localhost:5173`
- API Health: `http://localhost:5000/api/health`
- MongoDB (host-mapped port to avoid colliding with local port `27017`): `mongodb://127.0.0.1:27018/ticket_system`
- Seed sample data inside the running container:
  ```bash
  docker compose exec api node src/seed.js
  ```
- Stop containers (keeps `mongo_data` volume):
  ```bash
  docker compose down
  ```
