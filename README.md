# web2

MERN task manager: a TypeScript React SPA with an Express API and MongoDB persistence.

## Stack

- **MongoDB** with Mongoose
- **Express** REST API
- **React** SPA built with Vite
- **Node.js** 20+

## Prerequisites

- Node.js 20 or newer (`nvm use` reads `.nvmrc`)
- npm 10+
- Docker Desktop, or a local MongoDB listening on `27017`

## Setup

```bash
npm install
cp .env.example server/.env
npm run db:up
npm run seed
npm run dev
```

- SPA: http://localhost:5173
- API: http://localhost:4000
- Health: http://localhost:4000/health

If Docker is unavailable, start MongoDB yourself and keep `MONGODB_URI` in `server/.env` pointed at it.

## Scripts

| Script              | Purpose                        |
| ------------------- | ------------------------------ |
| `npm run dev`       | Run API and SPA together       |
| `npm run build`     | Compile server and client      |
| `npm start`         | Serve the API and built SPA    |
| `npm run start:local` | Start MongoDB if needed, then the local API |
| `start-server.cmd`  | Windows launcher for the local API |
| `npm test`          | Run server and client tests    |
| `npm run lint`      | Lint the workspace             |
| `npm run typecheck` | Typecheck both packages        |
| `npm run seed`      | Replace tasks with sample data |
| `npm run db:up`     | Start MongoDB in Docker        |
| `npm run db:down`   | Stop MongoDB                   |

## Environment

| Variable        | Default                 | Purpose                   |
| --------------- | ----------------------- | ------------------------- |
| `PORT`          | `4000`                  | API port                  |
| `MONGODB_URI`   | required                | MongoDB connection string |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS allowlist            |
| `NODE_ENV`      | `development`           | Runtime mode              |

The server exits immediately if `MONGODB_URI` is missing.

## API

| Method   | Path             | Description                                         |
| -------- | ---------------- | --------------------------------------------------- |
| `GET`    | `/health`        | Process and database health                         |
| `GET`    | `/api/tasks`     | List tasks (`status`, `q`, `page`, `limit`, `sort`) |
| `GET`    | `/api/tasks/:id` | Get one task                                        |
| `POST`   | `/api/tasks`     | Create a task                                       |
| `PATCH`  | `/api/tasks/:id` | Update a task                                       |
| `DELETE` | `/api/tasks/:id` | Delete a task                                       |

Errors use `{ "error": { "code", "message", "details?" } }`.

## Task model

- `title` — required, 1–120 characters
- `description` — optional, up to 2000 characters
- `status` — `todo`, `in_progress`, or `done`
- `createdAt` / `updatedAt`

## Project layout

```
client/          Vite React SPA
server/          Express API
docker-compose.yml
.github/workflows/ci.yml
```

## Production

```bash
npm run build
NODE_ENV=production npm start
```

Express serves `client/dist` and the `/api` routes from the same origin.
