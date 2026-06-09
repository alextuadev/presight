# Presight Frontend Exercise

Build a small full-stack user directory application. The goal is to evaluate how you design a searchable, filterable, paginated UI backed by persisted data and clear API boundaries.

The application should include:

- A React client.
- A Node.js API server.
- A SQLite database used as the source of truth for user data.
- Docker configuration for running the application locally.

## Scenario

Users need to browse a large directory of people, search by name, and narrow results by nationality and hobbies. The filter sidebar should help users discover useful filters based on the result set they are currently viewing.

## Requirements

### Data Model

Seed a SQLite database with enough records to make pagination, infinite scroll, search, and filter counts meaningful.

Each user should have:

- `avatar`
- `first_name`
- `last_name`
- `age`
- `nationality`
- `hobbies`, from 0 to 10 hobbies per user

Choose a data model that supports the required behavior.

SQLite must be the persisted source of user data.

### API

Expose an API that supports:

- Paginated user results.
- Text filtering from user input across `first_name` and `last_name`.
- Filtering by one or more nationalities.
- Filtering by one or more hobbies.
- Sorting by `first_name`, `last_name`, `age`, and `nationality`.
- Pagination metadata so the client can determine whether more results are available.
- Top 20 hobbies for the active text filter and filter state, including `{ value, count }`.
- Top 20 nationalities for the active text filter and filter state, including `{ value, count }`.

The top 20 values and counts must reflect the currently applied text filter and selected filters, not the global dataset.

Filter semantics:

- Multiple selected hobbies should match users who have all selected hobbies.
- Multiple selected nationalities should match users from any selected nationality.
- Text, hobby, and nationality filters should apply together.

Sorting semantics:

- Sorted results must be deterministic. Use `id` as a final tie-breaker when values are equal.
- Pagination must respect the active sort without duplicate or missing users.

### Client

Build a React interface that includes:

- A text filter input for `first_name` and `last_name`.
- A virtualized, infinitely scrolling list of user cards.
- A sidebar containing the top 20 hobbies and top 20 nationalities for the current result set, including counts.
- Controls for applying and removing hobby and nationality filters.
- Controls for choosing sort field and sort direction.
- Loading, empty, and error states.
- A responsive layout that remains usable on desktop and mobile.

User cards should follow this structure:

```text
|----------------------------------|
| avatar      first_name+last_name |
|             nationality      age |
|                                  |
|             (2 hobbies) (+n)     |
|----------------------------------|
```

Show up to 2 hobbies on the card. If the user has more hobbies, display the remaining count as `+n`.

Use a virtual scroll implementation for the list.

When the text filter or selected filters change, the client must refresh both:

- The paginated user list.
- The top 20 hobbies and nationalities in the sidebar.

The text filter value, selected hobbies, selected nationalities, sort field, and sort direction must be reflected in the URL query string. Reloading or sharing the URL should restore the same view state.

## Implementation Notes

- Keep the database setup easy to run locally.
- Include seed logic or a documented command that creates the SQLite database.
- Include a `Dockerfile` and `docker-compose.yml` that can run the application locally.

## Evaluation Focus

We will pay particular attention to:

- Correct data persistence and API behavior.
- Correct filtering, sorting, pagination, and top 20 counts.
- Smooth infinite scrolling with virtualization.
- URL-synced state.
- Clear loading, empty, and error states.
- Easy local and Docker-based setup.

## Deliverables

Please provide:

- Source code for the React client and Node.js server.
- A `Dockerfile` and `docker-compose.yml`.
- Instructions for setup, database seeding, and running locally.
- Instructions for running with Docker Compose.

---

# People Directory — Setup & Run

Full-stack user directory: a virtualized, infinitely-scrolling list with search,
nationality (OR) and hobby (AND) filters, deterministic sorting, a facet sidebar
whose top-20 counts reflect the active filters, and URL-synced state. **SQLite** is
the source of truth; **Express** serves both the API and the built client.

> Implementation notes & rationale per phase live in [`plan.md`](./plan.md) and
> [`docs/`](./docs).

## Tech stack

- **Client:** React 19 + TypeScript + Vite, TailwindCSS 4, React Router,
  `@tanstack/react-query` (infinite scroll) + `@tanstack/react-virtual` (virtualized list).
- **Server:** Node 24 + Express 5 + TypeScript, `better-sqlite3` (synchronous).
- **Monorepo:** Yarn workspaces (`client`, `server`).

## Run with Docker (recommended)

Requires Docker + Docker Compose. From the repo root:

```bash
docker compose up --build
```

Then open **http://localhost:3001**. On first run the database is seeded
automatically (the image bakes a seeded SQLite template that is copied into a
named volume if empty); the data persists across restarts.

```bash
# Custom host port and/or seed size:
PORT=8080 SEED_COUNT=20000 docker compose up --build   # → http://localhost:8080

docker compose down       # stop
docker compose down -v    # stop and wipe the seeded DB volume
```

A single container serves the client and the `/api` on the same origin (no CORS).

## Run locally (development)

Requires **Node 24** (see `.nvmrc`) and Yarn (provided by Corepack).

```bash
nvm use            # Node 24
corepack enable    # enables yarn 1.22.x
yarn install

yarn seed          # create & seed server/data/app.db (default 5000 users)
yarn dev           # client (Vite :5173) + server (:3001) together
```

Open **http://localhost:5173**. In dev, Vite proxies `/api` → the server, so the
client and API share an origin (no CORS).

```bash
SEED_COUNT=20000 yarn seed   # seed a different number of users
yarn seed 1000               # ...or pass the count as an argument
```

## Configuration (environment variables)

**Server** (defaults in `server/src/config/env.ts`):

| Var          | Default                 | Purpose                                   |
|--------------|-------------------------|-------------------------------------------|
| `PORT`       | `3001`                  | API / server port                         |
| `DB_PATH`    | `server/data/app.db`    | SQLite file location                      |
| `SEED_COUNT` | `5000`                  | Users created by `yarn seed`              |
| `NODE_ENV`   | `development`           | `production` enables static client serving |
| `CLIENT_DIST`| `../client/dist`        | Built client to serve in prod             |

**Client:** `VITE_API_URL` — leave **unset** to use the dev proxy / same-origin
(recommended). Only set it to point the client at an API on a different origin.

## Useful scripts (run from the repo root)

| Command       | What it does                                            |
|---------------|---------------------------------------------------------|
| `yarn dev`    | Run client + server in watch mode                       |
| `yarn build`  | Type-check & build both workspaces                      |
| `yarn seed`   | Create/seed the SQLite database                         |
| `yarn start`  | Run the built server (serves the built client + `/api`) |
| `yarn format` | Prettier                                                |

## API

- `GET /api/users` — paginated list. Query: `q`, `nationality` (repeatable, OR),
  `hobby` (repeatable, AND), `sort` (`first_name|last_name|age|nationality`),
  `order` (`asc|desc`), `page`, `limit`. Returns `{ items, pageInfo }`.
- `GET /api/facets` — `{ nationalities, hobbies }`, each top-20 `{ value, count }`
  for the active filters.
- `GET /health` — liveness check.
