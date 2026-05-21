# ChatterHub – Modern Community Platform

## 🚀 Overview
**ChatterHub** is a sleek, high‑performance social media clone built with a cutting‑edge tech stack:
- **Frontend:** Vite + React (hooks, functional components, CSS modules)
- **Backend:** Node.js + Express
- **Database:** PostgreSQL (with a fallback SQLite for quick local testing)

The application implements the core Reddit‑style features:
- User registration & JWT authentication
- Communities (sub‑forums) creation & subscription
- Posts with markdown support, up‑/down‑voting, and sorting
- Nested comments with real‑time updates
- Responsive UI with dark mode and glass‑morphism effects

## 🎨 Design Highlights
- **Vibrant dark theme** using HSL‑based color palette
- **Glass‑morphism cards** for posts and community tiles
- **Micro‑animations** on hover, button clicks, and vote interactions
- **Google Fonts** – `Inter` for clean, modern typography

## 📦 Getting Started
```bash
# Clone the repo (once we push it)
git clone <REPO_URL>
cd chatterhub

# Install dependencies (root monorepo)
npm run install-all

# Run both client and server concurrently
npm run dev
```
The client will be available at **http://localhost:5173** and the API at **http://localhost:5000**.

## 🛠️ Development Guide
1. **Frontend** – Source files are under `client/src/`. Use `npm run dev:client` for hot‑reloading.
2. **Backend** – API routes live in `server/routes/`. Database connection is abstracted in `server/db/connection.js`.
3. **Environment** – Create a `.env` file based on `.env.example` with `DATABASE_URL` for PostgreSQL.

## 📚 License
MIT – Feel free to customize and extend!
