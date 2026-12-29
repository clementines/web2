# web2

TypeScript MERN task manager: a React single-page app with an Express API and MongoDB persistence. Create, read, update, and delete tasks from the browser.

## Stack

- **MongoDB** with Mongoose
- **Express** REST API
- **React** SPA built with Vite
- **Node.js** 20+
- **TypeScript** on the client and server

## Prerequisites

- Node.js 20 or newer (`nvm use` reads `.nvmrc`)
- npm 10+
- MongoDB on port `27017`, Docker Desktop, or the local start script's in-memory fallback

## Quick start

On Windows:

```bat
start-server.cmd
```

On any OS:

```bash
npm install
npm run start:local
```

`start-server.cmd` and `npm run start:local` create `server/.env` if needed, start MongoDB when it is not already running, and launch the API at http://localhost:4000.

To use the React UI as well, start the client in a second terminal:

```bash
npm run dev -w client
```

- SPA: http://localhost:5173
- API: http://localhost:4000
- Health: http://localhost:4000/health

## Full local setup

```bash
npm install
cp .env.example server/.env
npm run db:up
npm run seed
npm run dev
```

`npm run db:up` starts MongoDB with Docker Compose. If Docker is unavailable, point `MONGODB_URI` in `server/.env` at a local MongoDB instance, or use `npm run start:local`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Run API and SPA together |
| `npm run build` | Compile server and client |
| `npm start` | Serve the API and built SPA |
| `npm run start:local` | Start MongoDB if needed, then the local API |
| `start-server.cmd` | Windows launcher for the local API |
| `npm test` | Run server and client tests |
| `npm run lint` | Lint the workspace |
| `npm run typecheck` | Typecheck both packages |
| `npm run seed` | Replace tasks with sample data |
| `npm run db:up` | Start MongoDB in Docker |
| `npm run db:down` | Stop MongoDB |

## Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `MONGODB_URI` | required | MongoDB connection string |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS allowlist |
| `NODE_ENV` | `development` | Runtime mode |

The server exits immediately if `MONGODB_URI` is missing.

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Process and database health |
| `GET` | `/api/tasks` | List tasks (`status`, `q`, `page`, `limit`, `sort`) |
| `GET` | `/api/tasks/:id` | Get one task |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |

Errors use `{ "error": { "code", "message", "details?" } }`.

## Task model

- `title` — required, 1–120 characters
- `description` — optional, up to 2000 characters
- `status` — `todo`, `in_progress`, or `done`
- `createdAt` / `updatedAt`

## Project layout

```
client/                 Vite React SPA
server/                 Express API
scripts/start-server.mjs
start-server.cmd        Windows local API launcher
docker-compose.yml
.github/workflows/ci.yml
```

## Production

```bash
npm run build
NODE_ENV=production npm start
```

Express serves `client/dist` and the `/api` routes from the same origin.
