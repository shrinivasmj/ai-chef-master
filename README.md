# AI Chef-Master

An AI-powered recipe generator that creates delicious recipes from your available ingredients using Groq AI.

Generated recipes include a quick overview, optional ingredient upgrades, and beginner-friendly numbered cooking instructions.

## 🌐 Live Demo

**Visit AI Chef-Master:** [https://ai-chef-master-shrinivasmj.onrender.com](https://ai-chef-master-shrinivasmj.onrender.com)

## ✨ Features

- Generate recipes using available ingredients.
- AI-powered recipe generation with Groq.
- Beginner-friendly cooking instructions.
- Optional ingredient suggestions.
- User registration and login.
- Demo access without registration.
- Pooja AI cooking assistant for recipe-specific questions.

## Accounts and Demo Access

- Create an account at `/signup` or sign in at `/login`.
- Passwords are hashed with Node.js `scrypt`; the server stores only password hashes and hashed session tokens.
- Accounts and sessions are stored in `data/auth-store.json` by default. This file is ignored by Git. Set `AUTH_DATA_FILE` to change its location.
- JSON storage is intended for a single API server process. Use a shared database before running multiple API instances.
- Use **Try demo** on the landing or login page to open a guest session without registering.
- After generating a recipe, ask Pooja recipe-specific cooking questions in the side chat.

## 🛠️ Tech Stack

- **Frontend:** React 19, JavaScript, CSS
- **Build Tool:** Vite
- **Backend:** Node.js
- **AI Integration:** Groq API
- **Authentication:** Node.js scrypt
- **API Communication:** OpenAI-compatible SDK

## Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/shrinivasmj/ai-chef-master.git
   ```

2. Navigate to the project directory:

   ```bash
   cd ai-chef-master
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env` and configure your API keys:

   ```env
   GROQ_API_KEY=your_groq_api_key
   GROQ_RECIPE_CHAT_API_KEY=your_groq_api_key
   ```

   Keep API keys server-side. Never commit `.env` or expose keys through `VITE_` variables.

5. Start the API server:

   ```bash
   npm run api
   ```

6. Start the frontend in a second terminal:

   ```bash
   npm run dev
   ```

7. Open the local URL printed by Vite, usually `http://localhost:5173`.

The Vite development server proxies `/api` requests to the API server on port 3001.

## 🚀 Production Deployment

AI Chef-Master is deployed on Render.

- **Hosting:** Render
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm run api`
- **Frontend:** React production build served from the `dist` directory.
- **Backend:** Node.js HTTP server.

Configure these environment variables in Render:

- `GROQ_API_KEY`
- `GROQ_RECIPE_CHAT_API_KEY`
- `NODE_ENV=production`

Never commit `.env` or `data/auth-store.json`.

## 📌 GitHub Repository

[View Source Code on GitHub](https://github.com/shrinivasmj/ai-chef-master)

## 👨‍💻 Author

**Shrinivas Mj**
