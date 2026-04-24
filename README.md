# 🔗 LinkShelf — Solution (Fix the Broken Deploy #2)

> ⚠️ **This is the SOLUTION repo.** For the broken starter, see `lu-8.6-CORS-and-Build-Failures`.

---

## Summary of Fixes

| Fix # | What Changed | Files Modified |
|-------|---|---|
| 1 | CORS: wildcard `*` → `process.env.CORS_ORIGIN` + `credentials: true` | `src/index.js` |
| 2 | Added `VITE_API_URL` + `CORS_ORIGIN` to Render env vars | `render.yaml` |
| 3 | Added `npx prisma generate` to build command | `render.yaml` |

---

## Detailed Fix Breakdown

### Fix 1 — CORS Configuration

**`src/index.js`**
```diff
 app.use(
   cors({
-    origin: "*",
+    origin: process.env.CORS_ORIGIN,
+    credentials: true,
     methods: ["GET", "POST", "PUT", "DELETE"],
     allowedHeaders: ["Content-Type", "Authorization"],
   })
 );
```

Also added `CORS_ORIGIN` to `validateEnv()`:
```diff
- const required = ["DATABASE_URL", "JWT_SECRET"];
+ const required = ["DATABASE_URL", "JWT_SECRET", "CORS_ORIGIN"];
```

**Why wildcard fails with credentials:**
- When a request includes `Authorization` headers, browsers require the server to respond with a specific `Access-Control-Allow-Origin` value, not `*`.
- The preflight `OPTIONS` request fails, and the main request is never sent.

### Fix 2 — Frontend Build + Backend CORS Environment

**`render.yaml`**
```diff
 # Backend envVars
+     - key: CORS_ORIGIN
+       value: https://linkshelf-frontend.onrender.com

 # Frontend envVars
+     - key: VITE_API_URL
+       value: https://linkshelf-api.onrender.com/api
```

**Why this matters:**
- `VITE_*` env vars are replaced at **build time** by Vite, not at runtime.
- Without `VITE_API_URL` set during `npm run build`, the compiled JS bundle contains `undefined`.

### Fix 3 — Build Command

**`render.yaml`**
```diff
-   buildCommand: npm install
+   buildCommand: npm install && npx prisma generate && npx prisma migrate deploy
```

**Why this crashes:**
- `@prisma/client` is installed as a dependency, but the generated client (mapping to your schema) doesn't exist until you run `npx prisma generate`.
- Without it, any database call throws `PrismaClientInitializationError`.

---

## Rubric Mapping

| Points | Criteria | How Satisfied |
|--------|----------|---------------|
| 3 | CORS specific origin + preflight passes | ✅ `origin: process.env.CORS_ORIGIN`, `credentials: true` |
| 3 | Frontend build with `VITE_API_URL` | ✅ Set in `render.yaml` frontend envVars |
| 2 | `prisma generate` in build command | ✅ `npm install && npx prisma generate && npx prisma migrate deploy` |
| 2 | `DEPLOYMENT_LOG.md` filled in | ✅ All sections documented |
| **10** | **Total** | |
