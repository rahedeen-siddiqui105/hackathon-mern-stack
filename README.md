# hackathon-mern-stack

6th Dec 2026 Hackathon, Ibn e Adam IT Park

MERN starter: React (Vite) + Express 5 + MongoDB (Mongoose).

React (Vite) + Express 5 + MongoDB (Mongoose). One repo and one Vercel project: the frontend is served as static files and the API runs as a Vercel Function at `/api/*`.

## Structure

```
api/index.js           Vercel entry: exports the Express app
server/app.js          Express app (middleware, routes, error handler)
server/db.js           Cached Mongoose connection (safe for serverless)
server/models/Item.js  Example model: rename for your idea
server/routes/items.js Example CRUD routes: GET/POST/PATCH/DELETE /api/items
server/index.js        Local dev server (port 5000)
client/                React app (Vite), proxies /api to :5000 in dev
vercel.json            Build + routing for Vercel
```

## Run locally

```bash
cp .env.example .env      # put your MONGODB_URI in it
npm install               # installs server + client
npm run dev               # API on :5000, React on :5173
```

Open http://localhost:5173.

Your computer's IP address must be on the Atlas **Network Access** list.

## Add a new resource (e.g. "projects")

1. Copy `server/models/Item.js` to `server/models/Project.js` and change the schema.
2. Copy `server/routes/items.js` to `server/routes/projects.js` and change the model import.
3. In `server/app.js`, add `app.use('/api/projects', projectsRouter);`.
4. In React, call `api.get('/projects')`, `api.post('/projects', {...})`, and so on (see `client/src/api.js`).

## Deploy to Vercel

1. Push this repo to GitHub and import it in Vercel. No framework preset is needed; `vercel.json` handles it.
2. Add the environment variable `MONGODB_URI` in Vercel (Project → Settings → Environment Variables).
3. In Atlas **Network Access**, allow `0.0.0.0/0`. Vercel Functions don't have fixed IP addresses.
4. Deploy, then check `https://<your-app>.vercel.app/api/health`.

## Endpoints

| Method | Path             | Body                               |
|--------|------------------|------------------------------------|
| GET    | /api/health      | none                               |
| GET    | /api/items       | none                               |
| GET    | /api/items/:id   | none                               |
| POST   | /api/items       | `{ title, description?, done? }`   |
| PATCH  | /api/items/:id   | any of `title, description, done`  |
| DELETE | /api/items/:id   | none                               |
