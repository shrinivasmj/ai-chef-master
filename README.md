# AI Chef-Master

A React app that generates recipes from a list of ingredients using Groq.
Generated recipes include a quick overview, optional ingredient upgrades, and beginner-friendly numbered steps.

## Accounts and demo access

- Create an account at `/signup` or sign in at `/login`.
- Passwords are hashed with Node.js `scrypt`; the server stores only password hashes and hashed session tokens.
- Accounts and sessions are stored in `data/auth-store.json` by default. This file is ignored by Git. Set `AUTH_DATA_FILE` to change its location.
- JSON storage is intended for a single API server process. Use a shared database before running multiple API instances.
- Use **Try demo** on the landing or login page to open a guest session without registering. Demo sessions can use recipe generation when `GROQ_API_KEY` is configured.
- After generating a recipe, ask Pooja recipe-specific cooking questions in the side chat. Set `GROQ_RECIPE_CHAT_API_KEY` to a separate Groq key; it is read only by the API server.

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and set `GROQ_API_KEY` to your Groq API key. Keep this key server-side; do not use a `VITE_` variable for it.

3. Start the API server in one terminal:

   ```sh
   npm run api
   ```

4. Start the frontend in a second terminal:

   ```sh
   npm run dev
   ```

5. Open the local URL printed by Vite, usually `http://localhost:5173`.

The Vite development server proxies `/api` requests to the API server on port 3001. For production, configure the hosting platform to route `/api` to the Node API server.

Set `NODE_ENV=production` when deploying behind HTTPS so authentication cookies use the `Secure` attribute. Never commit `.env` or `data/auth-store.json`.
