# Department of Science — IIIT Ranchi

Community-maintained website for Mathematics and Computing. Institutional approval and verified content are required before official publication. No official logo or faculty records are bundled.

## Local setup

Extract the ZIP into a new folder named `iiitr-science`. Open that folder in VS Code. The root must directly contain `package.json`, `client` and `server`. In PowerShell, run `Test-Path package.json` and confirm `True` before installing.

Install Node.js 22+ and Git. From the repository root run `npm install`. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`.

1. Create a MongoDB Atlas cluster, database user with read/write access to the application database, and network access for your development IP. Copy the connection URI into `MONGODB_URI`; replace the password placeholder with the URL-encoded database password and use database name `iiitr_science`.
2. Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and paste into `JWT_SECRET`.
3. Create a Cloudinary account and copy cloud name, API key and API secret into the three Cloudinary variables. Enable PDF delivery if your account requires it. Uploaded PDFs and images are public; never upload confidential material.
4. Keep `CLIENT_ORIGIN=http://localhost:5173` and `VITE_API_URL=/api` for development.
5. Temporarily add `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12–72 characters) to server/.env. Run `npm run admin` from root, then remove both variables. Repeat for additional trusted staff.
6. Run `npm run dev`, open http://localhost:5173 and sign in at /admin. Create a draft, attach a file, then publish it. Public pages display only published records, newest first. Edit or delete records from the dashboard.

## Deployment

Use a single Node web service (for example Render) to serve both the built React application and API. This avoids cross-origin authentication issues. Build command: `npm install && npm run build`. Start command: `npm start`. Set server environment variables in the hosting dashboard, `NODE_ENV=production`, and `CLIENT_ORIGIN` to the exact HTTPS public origin without a trailing slash. Keep frontend API URL `/api`. Configure Atlas network access for the host. Create the first administrator locally against the production database using the steps above. Never commit credentials. Free hosting may sleep and institutional use may require paid hosting.

## Verification

Run `npm test` and `npm run build`. Manually verify login/logout, draft visibility, create/edit/delete, image and PDF delivery, mobile navigation, dark mode, animation toggle, WebGL fallback and keyboard navigation. Live database and cloud integration require your credentials. This source has not been end-to-end tested in the delivery environment.

## Architecture

React/Vite, Tailwind CSS v4, Motion and lazy React Three Fiber on the client; Express, Mongoose, Zod, JWT HTTP-only cookies and Cloudinary on the server. A categorized content model supports daily updates without schema changes. Public content is limited to 500 records per category; add pagination before reaching that limit. Draft media URLs are not private. No public registration. The server serves the frontend in production.

## Formatting

Run `npm run format` after installing dependencies to apply the shared Prettier and Tailwind class ordering configuration. Run `npm run format:check` to check formatting. The bundled code was reformatted offline; the exact Prettier output has not been verified.
