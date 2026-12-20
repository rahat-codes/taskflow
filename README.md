# TaskFlow

TaskFlow is a responsive to-do app with a static HTML/CSS/JavaScript frontend and a small Express API backed by PostgreSQL.

## Project structure

```text
.
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── backend/
│   ├── db.js
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   └── test-db.js
├── Dockerfile
├── .dockerignore
└── .gitignore
```

## Frontend

Open `index.html` in a modern browser, or open the project in VS Code and use Live Server. No frontend packages, account, or network connection are required.

The app supports adding tasks with Enter or the Add button, completing, editing and confirming deletion, filtering by status, and viewing task counts and progress. Frontend tasks are saved immediately in the browser's LocalStorage and restored on reload.

## Backend API

The backend uses Node.js, Express, and PostgreSQL. It currently provides:

- `GET /api/health` — API health check.
- `GET /api/tasks` — returns rows from the PostgreSQL `tasks` table, ordered by `id`.

The frontend currently manages its tasks independently in LocalStorage; it does not call or synchronize with this API. The backend has no task creation, update, or deletion endpoints.

### Run the backend

1. Install Node.js and PostgreSQL.
2. Create a PostgreSQL database and a `tasks` table with an `id` column. This repository does not include database migrations or a table schema.
3. Create a `.env` file in the project root (next to this README) with your local PostgreSQL connection settings:

   ```dotenv
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=taskflow
   DB_USER=your_local_database_user
   DB_PASSWORD=your_local_database_password
   ```

4. Install dependencies and start the API:

   ```powershell
   Set-Location backend
   npm ci
   npm start
   ```

5. Visit `http://localhost:3000/api/health` or `http://localhost:3000/api/tasks`.

To check the database connection, run `node test-db.js` from the `backend` directory after configuring the database and `.env`.

## Docker

The included `Dockerfile` serves the static frontend with Nginx. Build and run it from the project root:

```powershell
docker build -t taskflow .
docker run --rm -p 8080:80 taskflow
```

Then open `http://localhost:8080`. The Docker image does not run the Node.js API or include the backend.

## Data and security notes

Frontend tasks are stored only in the current browser profile on the current device. Clearing browser data removes them; they are not synchronized with PostgreSQL or other devices. If LocalStorage is unavailable, the app warns that changes will remain only until the tab closes.

Keep `.env` private and never commit real database credentials. `.gitignore` excludes `.env` files and Node.js dependency directories from Git.
