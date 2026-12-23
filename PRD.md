# AI Chef-Master — Product Requirements Document

> **Document type:** Reverse-engineered, as-built product requirements document  
> **Product version:** Repository package version `0.0.0`  
> **Evidence basis:** Source code and project documentation present in this repository at the time of writing. This document describes observed behavior; it is not a guarantee of production readiness or service-level objectives.

## 1. Product Overview

### Product name

AI Chef-Master

### Product description

AI Chef-Master is a browser-based cooking assistant. Users enter ingredients they have available, request an AI-generated recipe, and can ask a recipe-focused assistant questions about the generated recipe. The application supports account registration and login as well as an account-free demo session.

### Problem statement

Home cooks may have ingredients on hand but be unsure what to prepare or how to cook it. AI Chef-Master aims to turn an ingredient list into an approachable recipe and provide contextual guidance while the user cooks.

### Product vision

Make everyday cooking easier to start by helping people discover practical meal ideas from ingredients they already have. This vision is inferred from the user interface, landing-page copy, and AI prompts; no formal product strategy or roadmap is present in the repository.

### Target audience

- Home cooks seeking meal inspiration from available ingredients.
- Beginner cooks who benefit from clear, sequential instructions.
- Visitors evaluating the product through the guest demo.

These audience descriptions are inferred from the UI and prompts; no user research or persona documentation was found.

### Value proposition

- Find recipe inspiration using ingredients already available.
- Receive a structured recipe with preparation and cooking details.
- Ask follow-up questions about that recipe without leaving the cooking workspace.
- Explore the experience without registering by using the demo.

## 2. Product Objectives

### Primary objectives

1. Accept a user's available ingredients and return a generated recipe.
2. Present the recipe in a readable, beginner-oriented format.
3. Allow users to request cooking clarification tied to the current recipe.
4. Support both registered users and guest/demo users.

### Secondary objectives

- Explain the product and its workflow on a public landing page.
- Provide clear loading, validation, session, and provider-error feedback.
- Offer a responsive experience across desktop and smaller viewports.

### User benefits

- Less uncertainty about what to cook.
- Practical guidance while preparing a selected recipe.
- A low-friction path to try recipe generation without account creation.

### Business and technical goals

No business KPIs, analytics instrumentation, operational SLOs, or scale targets are defined in the repository. Product goals above are inferred from implemented UI and prompt behavior.

## 3. Technology Stack

| Area | Verified implementation |
|---|---|
| Frontend | React 19, React DOM 19, JSX, CSS |
| Frontend tooling | Vite 8, `@vitejs/plugin-react` |
| Backend | Node.js built-in `node:http` server using JavaScript ES modules |
| Languages | JavaScript (ES modules and JSX), CSS, HTML |
| AI client library | `openai` JavaScript SDK, configured with Groq's OpenAI-compatible base URL |
| AI provider and model | Groq API; fixed model identifier `openai/gpt-oss-20b` for both recipe generation and recipe chat |
| Markdown rendering | `react-markdown` |
| Authentication / cryptography | Node.js `crypto` (`scrypt`, SHA-256, random bytes/UUIDs, timing-safe comparison) |
| Data storage | Versioned JSON file for users and sessions; no relational or document database is configured |
| Development proxy | Vite forwards `/api` requests to `http://127.0.0.1:3001` |
| Tests / lint | Node.js built-in test runner; ESLint |
| External presentation resources | Google Fonts (Inter, DM Sans, Playfair Display) and Unsplash-hosted images |
| Deployment support visible in source | `PORT` environment variable, bind to `0.0.0.0`, and static serving from `dist` in the Node server |

The package manifest also declares `@huggingface/inference`, but no use of it was found in application source. The application does not call the OpenAI service; the installed `openai` package is used as an SDK client for Groq.

## 4. Functional Requirements

Status terms:

- **Implemented:** Supported by application source and/or server behavior.
- **Partially implemented:** A portion of the described experience exists, but the capability is limited or not persisted.
- **Not implemented:** Not found in the inspected source.

### 4.1 Public landing page — Implemented

- **Purpose:** Introduce the product and direct visitors to sign-in, registration, or the demo.
- **How it works:** The root path renders a marketing page with product benefits, a four-step illustrated overview, feature cards, a static illustrative recipe, and calls to action.
- **User interaction:** Visitors use section navigation, create-account/sign-in links, or the Try demo action. A responsive navigation menu is provided for smaller layouts.
- **Expected system response:** Links navigate to the relevant route or section; Try demo requests a guest session and navigates to the dashboard on success.
- **Important boundary:** Marketing descriptions of features are not proof of additional capabilities. For example, the landing page's illustrative recipe is static, not a stored or generated user recipe.

### 4.2 Account registration — Implemented

- **Purpose:** Create a persistent account for a user.
- **How it works:** The registration form submits a name, email, password, and client-side password confirmation to `POST /api/auth/register`. The server normalizes email, validates input, rejects duplicate email addresses, derives a password hash with scrypt, persists the account, creates a session, and sets an HTTP-only cookie.
- **User interaction:** A user enters a name, email, password, and confirmation. The UI supports showing or hiding password text.
- **Expected system response:** A successful registration returns a public user object and a session cookie, then the browser navigates to `/dashboard`. Validation and duplicate-account errors are shown in the form.
- **Limits:** Name up to 80 characters; email up to 254 characters and must match the server's basic email pattern; password at least 10 Unicode characters and at most 128 UTF-8 bytes. Email is trimmed and lowercased.

### 4.3 Account login — Implemented

- **Purpose:** Start an authenticated account session.
- **How it works:** The login form submits email and password to `POST /api/auth/login`. The server derives and compares password hashes and creates a session on success.
- **User interaction:** A user enters email and password, with an option to reveal the password.
- **Expected system response:** Success sets the session cookie and navigates to `/dashboard`; invalid credentials return a generic email-or-password error.

### 4.4 Guest/demo session — Implemented

- **Purpose:** Let a visitor explore the protected dashboard without registering.
- **How it works:** The Try demo button calls `POST /api/auth/demo`. The server creates a demo session with a guest identity and sets the same session-cookie mechanism used for account sessions.
- **User interaction:** The user selects Try demo from the landing or authentication page.
- **Expected system response:** The browser navigates to `/dashboard`; the dashboard labels the session as a demo session.
- **Limits:** Demo sessions expire after eight hours. Recipe and chat functionality still require their respective Groq credentials to be configured server-side.

### 4.5 Session verification and protected dashboard — Implemented

- **Purpose:** Restrict the cooking workspace and its AI endpoints to a valid session.
- **How it works:** On `/dashboard`, the frontend requests `GET /api/auth/session`. The server looks up the hash of the cookie token and returns the public user or `null`. Recipe and chat endpoints independently enforce the same valid-session check.
- **User interaction:** A visitor without a session is sent to `/login?next=%2Fdashboard`. While verification is pending, a status indicator appears.
- **Expected system response:** A valid session renders the dashboard. An invalid/expired session receives `user: null` and the client redirects to login. A network/API failure displays an error and a sign-in link.
- **Limit:** The login/registration UI always redirects to `/dashboard`; the `next` query value is not consumed by the client.

### 4.6 Ingredient entry — Implemented

- **Purpose:** Collect the ingredients used as input to recipe generation.
- **How it works:** The dashboard stores submitted ingredient strings in component state and renders them in a list with a count and progress indicator.
- **User interaction:** A user types an ingredient and selects Add ingredient. The input is trimmed; blank values are ignored. Adding an ingredient clears the displayed recipe and any prior generation error.
- **Expected system response:** The ingredient appears in the list and the progress indicator advances toward four ingredients.
- **Limits:** The UI exposes no remove, edit, deduplicate, or clear-list action. The list exists only in current page memory and is lost on navigation/reload. Duplicate values can be added.

### 4.7 Recipe generation — Implemented

- **Purpose:** Produce a recipe based on the user's ingredient list.
- **How it works:** The dashboard reveals Get a recipe after four or more ingredients. It posts the list to `POST /api/recipe`; the server validates the request and calls Groq using a server-side API key and a fixed prompt/model.
- **User interaction:** The user adds at least four ingredients and selects Get a recipe. A loading state is displayed and, on success, the page scrolls to the recipe.
- **Expected system response:** The server returns `{ "recipe": "<Markdown>" }`. The UI renders the Markdown and presents generation errors in an alert region.
- **Prompted output:** Recipe name and description, prep/cook/serving/difficulty details, supplied ingredients with amounts, optional additions, 5–8 chronological steps, and a serving suggestion. These are model instructions, not schema-enforced output guarantees.
- **Validation limits:** The API accepts 1–30 non-empty strings, each at most 80 trimmed characters. The browser UI requires four ingredients before offering generation. API request body limit is 16 KiB.

### 4.8 Recipe-specific cooking chat — Implemented

- **Purpose:** Answer follow-up questions about the currently displayed recipe.
- **How it works:** The chat component sends the current recipe and recent conversation messages to `POST /api/recipe/chat`. The server creates a Groq chat request with a system prompt that constrains the assistant to the given recipe, asks for concise answers, and includes food-safety guidance.
- **User interaction:** A user enters a question and sends it with the button or Enter; Shift+Enter allows a newline. A typing indicator is displayed. Assistant replies are rendered as Markdown.
- **Expected system response:** `{ "reply": "<text>" }`, or a user-visible error when validation, configuration, or provider access fails.
- **Limits:** The chat is available only after a recipe has been generated in the current dashboard state. A question is limited to 1,200 characters; the server accepts 1–16 messages, and the client sends up to the latest 15 messages. Chat content is not persisted across page reloads. The UI enforces a minimum 1.35-second display interval for each reply/error.

### 4.9 Sign out — Implemented

- **Purpose:** Revoke the current session and clear the browser cookie.
- **How it works:** The dashboard's Sign out action calls `POST /api/auth/logout`; the server revokes the presented token and expires the cookie.
- **User interaction:** The user selects Sign out.
- **Expected system response:** On success, the browser returns to `/`. On failure, the error is shown in the dashboard header and the action can be retried.

### 4.10 Recipe history, saved recipes, and profile management — Not implemented

No durable recipe history, favorites, shopping list, dietary-profile management, account deletion, password reset, or user profile editing was found. Account name and email are used for identity/display only.

## 5. Non-Functional Requirements

The source does not define formal performance, availability, concurrency, or accessibility targets. The following describes observed behavior and boundaries, not guaranteed service levels.

| Quality | Current implementation / evidence | Gap or constraint |
|---|---|---|
| Performance | AI calls request a maximum of 1,000 completion tokens for recipes and 500 for chat; chat UI enforces a minimum display interval. | No measured latency target, timeout, retry policy, caching, or load test was found. AI latency depends on Groq and network conditions. |
| Scalability | API and frontend can be served by one Node process. | JSON auth storage is documented as single-process; no locking or shared database supports multiple API instances. |
| Security | Password hashing, hashed random session tokens, HttpOnly/SameSite cookies, input validation, protected endpoints, bounded request sizes, and server-side provider keys are implemented. | No explicit CSRF token, request rate limit, account lockout, security-header policy, formal threat model, or security test suite was found. |
| Reliability | Server catches request-level errors, maps provider errors, and sends JSON error responses. Auth data writes use a temporary file followed by rename. | No health endpoint, monitoring, provider retry/fallback, backup/restore process, or formal availability objective was found. |
| Maintainability | Frontend components are separated by page/feature; API and auth logic are in separate modules; tests cover selected auth-store behaviors; ESLint is configured. | Backend is a custom single-file HTTP server; no API schema, structured logger, or broader automated test suite is visible. |
| Accessibility | Semantic landmarks, form labels, live regions, accessible labels on controls, and some reduced-motion handling are present. | No WCAG conformance statement, automated accessibility tests, or assistive-technology validation was found. |
| Responsiveness | CSS includes responsive breakpoints for the landing, authentication, and dashboard layouts. | Exact supported device/browser matrix is undocumented and no visual regression tests were found. |
| Usability | The UI includes loading states, inline errors, ingredient progress, and an AI response display. | Ingredient list has no edit/remove/reset operation; no saved state or recovery of in-progress cooking is present. |

## 6. User Roles and Permissions

There is no role-based access-control system. The server recognizes two session categories:

| Session category | Identity | Verified capabilities |
|---|---|---|
| Registered account | User ID, name, normalized email; `isDemo: false` in public response | Access dashboard, request recipe generation, use recipe chat, sign out |
| Demo/guest | Fixed public identity `Guest chef`, no email; `isDemo: true` | Access dashboard, request recipe generation, use recipe chat, sign out |
| Unauthenticated visitor | No valid session | View public landing/auth pages; cannot access dashboard data, generate recipes, or chat through protected endpoints |

The difference between an account and demo session is identity and session lifetime, not feature authorization. The server does not define administrator, moderator, or other privileged roles.

## 7. User Workflows

### 7.1 New account onboarding

1. A visitor opens `/` and selects Create an account, or opens `/signup`.
2. The user enters name, email, password, and confirmation.
3. The browser checks required fields and matching passwords, then posts to `/api/auth/register`.
4. The server validates fields and email uniqueness, hashes the password, persists account/session data, and sets the session cookie.
5. The browser navigates to `/dashboard`.
6. The dashboard checks the session and displays the ingredient workspace.

### 7.2 Existing account login

1. A visitor opens `/login`.
2. The user submits email and password.
3. The server verifies the password and creates a session.
4. On success, the browser navigates to `/dashboard`; on failure, the form displays the server error.

### 7.3 Demo access

1. A visitor selects Try demo on the landing page or authentication page.
2. The browser posts to `/api/auth/demo`.
3. The server creates a demo session and returns a session cookie.
4. The browser navigates to `/dashboard`, where the identity is shown as Demo session.

### 7.4 Recipe generation and follow-up

1. The user enters ingredients in the dashboard; the current list is kept in browser component state.
2. After at least four entries, the user selects Get a recipe.
3. The browser sends the list and session cookie to `/api/recipe`.
4. The API validates session and ingredient bounds, checks `GROQ_API_KEY`, and submits a prompted chat-completion request to Groq.
5. The API returns recipe Markdown or an error. The browser renders the recipe and scrolls it into view.
6. The user may enter a question in the recipe chat.
7. The browser sends the current recipe and recent messages with the session cookie to `/api/recipe/chat`.
8. The API validates session and message bounds, checks `GROQ_RECIPE_CHAT_API_KEY`, and requests an answer constrained to the current recipe.
9. The browser appends the reply to the transient conversation, or displays an error.

```mermaid
sequenceDiagram
    actor User
    participant UI as React dashboard
    participant API as Node API
    participant Store as JSON auth store
    participant Groq as Groq API

    User->>UI: Add ingredients (4+)
    User->>UI: Request recipe
    UI->>API: POST /api/recipe + session cookie
    API->>Store: Validate session token
    Store-->>API: User or no session
    API->>Groq: Prompted recipe completion
    Groq-->>API: Recipe content
    API-->>UI: 200 { recipe }
    UI-->>User: Render Markdown recipe
    User->>UI: Ask recipe question
    UI->>API: POST /api/recipe/chat + recipe/messages
    API->>Store: Validate session token
    API->>Groq: Recipe-constrained chat completion
    Groq-->>API: Reply
    API-->>UI: 200 { reply }
    UI-->>User: Render chat reply
```

### 7.5 Session expiration and logout

1. Account sessions are issued for seven days; demo sessions are issued for eight hours. Cookie `Max-Age` matches the issued session duration.
2. The dashboard verifies the session when it loads. If there is no valid session, the user is redirected to login.
3. If a session expires while the dashboard is already open, the UI does not run a periodic expiry check. A later protected API request is rejected with 401; no automatic refresh flow is implemented.
4. On sign out, the server revokes the token and clears the cookie, then the browser returns to the landing page.

### 7.6 Error and exception handling

- Invalid JSON bodies return HTTP 400; oversized bodies return 413.
- Invalid recipe/chat input returns HTTP 400; missing/invalid authentication returns 401.
- Missing AI credentials return 503.
- Groq/provider failures are logged server-side and returned to the browser as HTTP 502 with a user-facing explanation.
- Unexpected server errors are logged and return a generic HTTP 500 message.
- Frontend forms and panels display request errors in alert regions. Dashboard session-check failures provide a link back to sign-in.

## 8. System Architecture

### 8.1 Frontend architecture

- `src/main.jsx` mounts the React application.
- `src/App.jsx` selects the public landing, login, signup, or protected dashboard from `window.location.pathname`.
- The dashboard combines the header, ingredient workflow, generated recipe renderer, and recipe chat.
- `src/api.js` provides a JSON API helper for most endpoints; `src/ai.js` contains the recipe-generation fetch wrapper.
- Component state holds the current ingredients, recipe, and chat messages. There is no browser storage or server persistence for these items.

### 8.2 Backend architecture

- `server.js` creates a Node HTTP server and routes auth, recipe, chat, unknown API, and static frontend requests.
- `authStore.js` owns account/session validation, hashing, JSON persistence, and cookie helpers.
- `server.js` loads `.env` when present, initializes the authentication store, and serves production assets from `dist`.
- The server listens on `PORT` or 3001 and binds to `0.0.0.0`.

### 8.3 API communication and request flow

The browser sends same-origin JSON requests to `/api`. During local development, Vite proxies these paths to the API server on port 3001. Authentication cookies are included by the API helper using `credentials: "same-origin"`; the recipe fetch uses the browser's same-origin fetch behavior.

```mermaid
flowchart LR
    Browser[Browser / React app] -->|JSON + session cookie| API[Node HTTP API]
    API --> Auth[authStore.js]
    Auth --> File[(data/auth-store.json)]
    API -->|OpenAI-compatible chat completions| Groq[Groq API]
    API -->|Production static files| Dist[dist build output]
    Vite[Vite dev server] -->|/api proxy| API
```

### 8.4 AI integration architecture

The Node API constructs the `openai` SDK client with base URL `https://api.groq.com/openai/v1`. The recipe endpoint and chat endpoint use separate environment variables for credentials and the same hard-coded model identifier. The browser never receives the provider keys.

### 8.5 Authentication flow

Passwords are stored as scrypt-derived hashes with per-user random salts, not plaintext. Session tokens are random 32-byte values encoded as base64url; only their SHA-256 hashes are stored. The raw token is delivered in a cookie marked HttpOnly and SameSite=Lax. The cookie is additionally marked Secure when `NODE_ENV=production`.

## 9. API Requirements

All endpoints are implemented by the Node server. Unless noted, successful/error JSON responses use `Content-Type: application/json` and `Cache-Control: no-store`. Authentication uses the `chef_master_session` cookie.

| Method and endpoint | Purpose and request | Success response | Authentication |
|---|---|---|---|
| `GET /api/auth/session` | Read current session; no body | `200 { "user": <public user or null> }` | Not required |
| `POST /api/auth/register` | JSON `{ "name": string, "email": string, "password": string }` | `201 { "user": { "id", "name", "email", "isDemo": false } }`; sets session cookie | Not required |
| `POST /api/auth/login` | JSON `{ "email": string, "password": string }` | `200 { "user": <public user> }`; sets session cookie | Not required |
| `POST /api/auth/demo` | No body required | `200 { "user": { "id": "demo", "name": "Guest chef", "email": null, "isDemo": true } }`; sets session cookie | Not required |
| `POST /api/auth/logout` | No body required; revokes cookie token if valid | `200 { "success": true }`; clears cookie | No valid session required to call |
| `POST /api/recipe` | JSON `{ "ingredients": string[] }` | `200 { "recipe": string }` | Valid account or demo session |
| `POST /api/recipe/chat` | JSON `{ "recipe": string, "messages": [{ "role": "user" \| "assistant", "content": string }] }` | `200 { "reply": string }` | Valid account or demo session |

### 9.1 Validation and error responses

| Endpoint(s) | Notable validation / errors |
|---|---|
| Registration | 400 for invalid name/email/password; 409 for duplicate normalized email; malformed JSON 400; body over 16 KiB 413 |
| Login | 401 for invalid credentials; malformed JSON 400; body over 16 KiB 413 |
| Recipe | 400 unless 1–30 non-empty strings of at most 80 trimmed characters; 401 without a valid session; 503 when `GROQ_API_KEY` is missing; 502 on empty/provider failure; 413 for oversized body |
| Recipe chat | 400 for invalid recipe/messages (recipe up to 12,000 characters; 1–16 messages, each 1–1,200 characters, last message must be from user); 401 without a valid session; 503 when `GROQ_RECIPE_CHAT_API_KEY` is missing; 502 on empty/provider failure; 413 when body exceeds 128 KiB |
| Any unknown `/api` path | 404 `{ "error": "Not found." }` |
| Unexpected API exception | 500 `{ "error": "The request could not be completed." }` |

No query parameters are documented for these endpoints. The implementation matches API routes using the incoming request URL, so callers should use the exact paths shown above.

## 10. AI Integration

### Provider, model, and configuration

- **Provider:** Groq.
- **SDK:** `openai` package pointed to Groq's OpenAI-compatible endpoint.
- **Model:** `openai/gpt-oss-20b`, fixed in `server.js` for both endpoints.
- **Recipe credential:** `GROQ_API_KEY`.
- **Chat credential:** `GROQ_RECIPE_CHAT_API_KEY`.
- **Token limits:** Recipe generation requests at most 1,000 completion tokens; chat requests at most 500.

### Recipe generation

1. The frontend posts the ingredient list to the Node API.
2. The API validates session and ingredient structure/limits.
3. The API checks for the recipe-generation key and returns 503 if it is absent.
4. The server sends a system prompt requesting concise Markdown with a title, description, timings, servings, difficulty, supplied ingredients, optional additions, 5–8 steps, and a serving suggestion.
5. The server returns the provider's non-empty text as `recipe`.
6. The frontend renders it using `react-markdown`.

The prompt asks the model not to add unprovided ingredients to the supplied-ingredients section and to label pantry staples/optional additions clearly. There is no server-side recipe schema validation, deterministic recipe engine, nutrition calculator, allergy filter, or guarantee that the provider follows every prompt instruction.

### Cooking assistant

The chat endpoint receives the current recipe and conversation history from the browser on each request. Its system prompt limits assistance to cooking the supplied recipe, encourages short direct answers and practical steps, rejects unrelated requests, treats recipe/chat content as untrusted, and asks for sensible food-safety guidance. Replies are plain text/Markdown returned to the browser; chat history is not saved server-side.

### Provider failures and limitations

- Missing keys return 503 with configuration guidance.
- Empty provider output and upstream failures are converted to 502.
- Selected provider statuses (401, 403, 404, 429) produce tailored server error messages; details are logged server-side.
- No retries, fallback model/provider, streaming, per-user quota, explicit timeout, or content-moderation integration was found.
- Rate limits and usage charges are governed by the external provider and are not managed by this application.

## 11. Data Management

### Storage approach

There is no database configured. `authStore.js` persists account/session records in a versioned JSON file, defaulting to `data/auth-store.json`; `AUTH_DATA_FILE` can change the location. The README says the JSON approach is intended for a single API process. The data directory is ignored by Git.

### Stored structures

| Record | Stored information |
|---|---|
| Account | UUID, display name, normalized email, scrypt salt, scrypt-derived password hash, creation timestamp |
| Session | SHA-256 token hash, associated user ID (or `null` for demo), demo flag, creation timestamp, expiry timestamp |
| Public user response | ID, name, email, and `isDemo`; password material and raw token are not returned |

The store schema has version `1`. Writes are made to a newly created temporary file and renamed over the target. Expired sessions are filtered out when creating a new session; session lookup rejects expired records. No scheduled cleanup job or account/session administration interface was found.

### Transient user data

Ingredient lists, generated recipe text, and chat history are maintained in React component state. They are sent to the API/provider when the user requests AI output, but are not persisted as application records. Reloading or leaving the dashboard loses the in-progress data.

### Data security

The implementation avoids storing plaintext passwords and raw session tokens. The JSON file contains account-identifying information and credential hashes and should therefore be treated as sensitive operational data. No encryption-at-rest mechanism or documented backup/retention policy was found.

## 12. Security Requirements

### Measures present in the implementation

- Passwords are hashed using Node.js scrypt with a random 16-byte salt and configured work parameters.
- Login comparisons use `timingSafeEqual`; missing accounts and malformed login email use a dummy scrypt operation before returning a generic credential error.
- Session tokens are generated with cryptographic randomness; only SHA-256 hashes are stored.
- Session cookie is HttpOnly and SameSite=Lax, with Secure enabled in production mode.
- Protected dashboard workflows and AI endpoints verify the session server-side.
- Registration, recipe, and chat inputs are validated server-side; request body sizes and list/text lengths are bounded.
- AI keys are read only by the API server and are not configured as Vite-exposed `VITE_` variables.
- Frontend static-file resolution includes a path-escape check.
- Auth data and `.env` are excluded by `.gitignore`.
- The chat system prompt explicitly treats user-provided recipe and conversation content as untrusted input.

### Security gaps and recommended improvements

These are recommendations, not implemented features:

1. Add request rate limits and abuse controls for login, registration, demo-session creation, and AI calls.
2. Define and test a CSRF strategy for cookie-authenticated state-changing requests; SameSite=Lax is present, but no CSRF token or Origin validation is implemented.
3. Add security headers (for example, an appropriately scoped Content Security Policy, frame restrictions, and MIME-sniffing protection) at the application or hosting layer.
4. Require HTTPS in deployment and verify `NODE_ENV=production` so session cookies receive the Secure attribute.
5. Replace the JSON file with a transactional shared store before multi-instance deployment; define access permissions, backup, recovery, retention, and deletion policies.
6. Add account recovery, email ownership verification, and optional stronger authentication if these capabilities are required by the product.
7. Add provider usage quotas/monitoring and disclose that submitted ingredients, recipe context, and chat messages are sent to Groq.
8. Perform a threat model and security testing, including authentication abuse and prompt-injection scenarios.

No claim of compliance, penetration testing, or formal security certification is documented.

## 13. UI/UX Requirements

### Application layout and navigation

- **Landing page (`/`):** Sticky top navigation, hero section, value proposition, how-it-works section, feature cards, illustrative static recipe, call-to-action section, and footer.
- **Authentication (`/login`, `/signup`):** Split form/story layout that collapses on smaller viewports; links between sign-in, registration, demo, and home.
- **Dashboard (`/dashboard`):** Sticky header and sign-out action; introduction; ingredient panel and guidance sidebar; generated recipe and Pooja chat displayed after recipe generation.
- Unknown non-API browser paths render the landing page through the frontend route fallback.

### Design and responsive behavior

The interface uses a warm neutral/brown palette, typography including Inter, DM Sans, and Playfair Display, card/panel layouts, and ingredient/cooking-themed illustration. CSS media queries adapt layouts at smaller widths. The landing page disables reveal animations when the user prefers reduced motion; dashboard styles also include reduced-motion handling.

### Interaction and feedback

- Form labels, required-field constraints, and password show/hide controls are present.
- Buttons disable while requests are pending.
- Ingredient progress indicates the four-item UI threshold.
- Recipe generation shows loading text and a status region.
- Chat shows a typing indicator, scrolls its message container as content changes, and supports Enter/Shift+Enter behavior.
- Errors use alert regions; session checking and loading use status regions.
- Recipe and assistant Markdown are rendered with `react-markdown`.

No explicit UI for cancelling AI requests, retry timers, offline mode, draft persistence, recipe export, or resuming a previous session's work was found.

## 14. Constraints and Dependencies

### Environment variables

| Variable | Purpose | Required condition |
|---|---|---|
| `GROQ_API_KEY` | Server-side credential for recipe generation | Required for recipe generation; otherwise endpoint returns 503 |
| `GROQ_RECIPE_CHAT_API_KEY` | Server-side credential for cooking chat | Required for chat; otherwise endpoint returns 503 |
| `AUTH_DATA_FILE` | Overrides the JSON auth-store path | Optional; defaults to `data/auth-store.json` |
| `PORT` | HTTP server port | Optional; defaults to `3001` |
| `NODE_ENV` | Controls whether auth cookies receive `Secure` | Set to `production` behind HTTPS in production |

This document intentionally excludes environment-file contents, credentials, and values from local runtime data.

### External and runtime dependencies

- Groq availability, model access, rate limits, and account quota.
- Google Fonts and Unsplash image hosting for remote visual resources.
- Node.js runtime and npm-compatible package installation/build tooling.
- `dist` output must exist to serve the production frontend; the server returns 503 for missing frontend build output.

### Technical constraints

- JSON auth persistence is suitable only for a single API process, as stated in the README.
- AI model selection and output token limits are hard-coded.
- The application has no persistence layer for recipes, ingredient lists, or chat history.
- Local development assumes Vite's `/api` proxy and an API server listening on port 3001.
- Production hosting must route `/api` to the Node server or serve the frontend and API together.
- No Docker, CI/CD, cloud infrastructure, deployment manifest, or supported browser/runtime matrix was found in the inspected project files.

## 15. Future Enhancements

All items below are **proposed**, not implemented or committed product decisions.

### User experience

- Allow editing, removing, deduplicating, or clearing ingredients.
- Preserve an in-progress ingredient list and recipe across reloads.
- Add saved recipes, recipe history, favorites, and the ability to revisit a previous chat.
- Support recipe preferences such as servings, available time, dietary needs, allergies, and equipment, with validation and safe handling.
- Add explicit feedback/reporting for generated recipe quality and unsafe or incorrect advice.

### Account and data capabilities

- Add account recovery, email verification, account deletion, and privacy/data-export workflows.
- Define retention and deletion behavior for account, recipe, and conversation data.
- Migrate authentication persistence to a shared transactional database before horizontal scaling.

### AI and service operations

- Add AI request timeouts, bounded retries, usage limits, monitoring, and clear provider outage handling.
- Make model/provider and token settings environment-configurable with safe validation.
- Add structured output validation for generated recipe fields and guardrails for allergens and food safety.
- Add provider-disclosure and privacy messaging near ingredient/chat submission.

### Quality and operations

- Establish measurable latency/availability targets and monitor them.
- Add API integration tests, UI workflow tests, accessibility checks, and security regression tests.
- Add deployment/health-check documentation, backup/restore procedures, and production security-header configuration.

## 16. Acceptance Criteria

These criteria describe verifiable behavior of the current implementation. Provider-dependent recipe wording and answer quality are not deterministic acceptance outputs.

| ID | Feature | Acceptance criterion |
|---|---|---|
| AC-01 | Registration | Given a valid name, email, and password of at least 10 characters and no more than 128 UTF-8 bytes, registration returns 201, normalizes email to lowercase/trimmed form, creates a session cookie, and exposes only public user fields in the response. |
| AC-02 | Registration validation | Given an invalid email/name/password or an already-registered normalized email, registration returns 400 or 409 as applicable and does not create a second account. |
| AC-03 | Login | Given correct credentials, login returns 200 and sets a session cookie; given incorrect credentials, it returns 401 with a generic credential message. |
| AC-04 | Demo | Given a visitor selects Try demo, the server creates a demo session without creating an account record and the dashboard identifies the user as a demo session. |
| AC-05 | Session/logout | Given a valid session, `GET /api/auth/session` returns a public user; after logout, the cookie is cleared and the token can no longer authorize protected API requests. |
| AC-06 | Dashboard protection | Given no valid session, opening `/dashboard` triggers session verification and redirects to login; a session-check network failure displays an error state rather than rendering the workspace. |
| AC-07 | Ingredient threshold | Given fewer than four dashboard ingredients, the UI does not offer Get a recipe; given four or more, it offers the action and displays the count/progress. |
| AC-08 | Recipe input bounds | Given an authenticated request with 1–30 non-empty ingredients of at most 80 trimmed characters and a configured provider key, the API attempts generation; invalid list bounds return 400, missing key returns 503, and unauthenticated requests return 401. |
| AC-09 | Recipe response | Given a successful provider response containing non-empty text, the endpoint returns `{ "recipe": "<text>" }` and the dashboard displays it as Markdown. A missing/empty model response is surfaced as an error rather than an empty recipe. |
| AC-10 | Recipe chat | Given an authenticated user with a current recipe and a valid latest user message, the chat endpoint returns a non-empty `{ "reply": "<text>" }` when the provider is configured; invalid messages return 400, missing key returns 503, and an invalid session returns 401. |
| AC-11 | Error feedback | Given a failed auth or AI request, the relevant page/component renders a visible alert with a non-empty explanation and clears its pending/loading state. |
| AC-12 | Persistence boundary | Given a reload after adding ingredients, generating a recipe, or chatting, the prior ingredient list, recipe, and chat are not restored; account/session records remain in the configured JSON store subject to session expiry. |

---

### Source and evidence notes

Primary implementation evidence is in [`server.js`](./server.js), [`authStore.js`](./authStore.js), [`src/App.jsx`](./src/App.jsx), [`src/components/Main.jsx`](./src/components/Main.jsx), [`src/components/AuthenticationPage.jsx`](./src/components/AuthenticationPage.jsx), [`src/components/RecipeChat.jsx`](./src/components/RecipeChat.jsx), [`src/ai.js`](./src/ai.js), [`package.json`](./package.json), and [`README.md`](./README.md). The auth-store tests in [`authStore.test.js`](./authStore.test.js) cover account persistence/password handling, demo sessions, and registration validation.

The repository does not document formal product KPIs, target personas, privacy/retention policy, supported production topology beyond the single-process JSON-store limitation, formal accessibility conformance, or an operational SLO. Those items are identified above as inferred, unverified, or proposed rather than treated as existing commitments.
