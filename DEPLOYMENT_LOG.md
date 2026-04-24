# DEPLOYMENT_LOG.md

> Deployment debugging log for LinkShelf — CORS & Build Failures.

---

## 1. What Failed?

The backend health check at `GET /api/health` passed with `{"status":"ok"}`, so the server appeared to be running fine. However, when opening the frontend:

1. The `API URL` debug banner showed `⚠️ undefined` — meaning `VITE_API_URL` was not set during the frontend build.
2. Attempting to log in produced a CORS error in the browser console:
   ```
   Access to fetch at 'https://linkshelf-api.onrender.com/api/auth/login' from origin
   'https://linkshelf-frontend.onrender.com' has been blocked by CORS policy:
   No 'Access-Control-Allow-Origin' header is present on the requested resource.
   ```
3. Even after fixing CORS, database queries crashed with:
   ```
   PrismaClientInitializationError: Prisma Client has not been generated yet.
   ```

---

## 2. Root Cause Analysis

| # | Issue Found | File(s) Affected | Why It Caused a Failure |
|---|---|---|---|
| 1 | CORS configured with wildcard `origin: "*"` | `src/index.js` | Wildcard doesn't work with credentialed requests (Authorization headers). The browser blocks the response because `Access-Control-Allow-Origin: *` is rejected for credentialed requests. |
| 2 | `VITE_API_URL` not set in Render dashboard | `render.yaml`, `frontend/src/config.js` | Vite replaces `import.meta.env.VITE_*` at build time. Without setting the env var before `npm run build`, the compiled bundle has `undefined` as the API URL. |
| 3 | Build command missing `npx prisma generate` | `render.yaml` | The Prisma Client is generated from the schema file. Without running `prisma generate` during the build, the client doesn't exist and any database operation throws `PrismaClientInitializationError`. |

---

## 3. Fixes Applied

### Fix 1 — CORS Configuration:
In `src/index.js`, replaced `origin: "*"` with `origin: process.env.CORS_ORIGIN` and added `credentials: true`. Also added `CORS_ORIGIN` to the `validateEnv()` required list so the server refuses to start without it.

### Fix 2 — Frontend Build Environment:
In `render.yaml`, added `VITE_API_URL` to the frontend service's `envVars` pointing to the backend URL. Also added `CORS_ORIGIN` to the backend service's `envVars` pointing to the frontend URL.

### Fix 3 — Build Command:
In `render.yaml`, changed the backend `buildCommand` from `npm install` to `npm install && npx prisma generate && npx prisma migrate deploy`.

---

## 4. Verification

- **Preflight OPTIONS request**: Returns `200` with correct `Access-Control-Allow-Origin` header
- **Login request**: Returns `200` with JWT token
- **Create bookmark**: Returns `201` with saved bookmark data
- **Render deploy log**: Both services show successful builds

---

## 5. Key Takeaways

CORS is enforced by the browser, not the server — so you won't see CORS errors in server logs or curl tests, only in browser DevTools. Wildcard `*` doesn't work with credentialed requests. Always use a specific origin from an environment variable. For Vite apps, remember that `VITE_*` variables are baked in at build time, not runtime — they must be set before the build runs.
