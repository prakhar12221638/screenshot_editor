# Setup Guide — Cloud Screenshot Editor

## Prerequisites
1. Node.js 18+ and npm installed.
2. MongoDB running locally or via a hosted service (Atlas).
3. A Cloudinary account (for media uploads).

## Steps
1. **Clone or sync repository** (if not already in workspace).
2. **Backend configuration**
   - Navigate to `backend` and install dependencies: `npm install`.
   - Copy `.env.example`/`.env` and populate the following values:
     - `MONGO_URI` (e.g., `mongodb://localhost:27017/cloud-screenshot-editor`).
     - `JWT_SECRET` (secure random string).
     - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (from Cloudinary dashboard).
   - Start the backend server: `npm run dev` (or `npm start` for production mode). The API listens on `http://localhost:5000` by default.
3. **Frontend setup**
   - Switch to the `frontend` folder and run `npm install`.
   - Update `.env` if necessary, especially `VITE_API_URL` to match the backend (default `http://localhost:5000/api`).
   - Launch the React dev server: `npm run dev`. The UI loads (default port 5173).
4. **Workflow verification**
   - Register or log in via the `/auth` page.
   - Upload or drag a screenshot in the editor; apply toolbar actions.
   - Click **Save to Cloud**; confirm that the history panel shows the new entry.
   - Inspect backend logs for Cloudinary upload responses and MongoDB entries.

## Optional steps
- Use Postman/Insomnia to hit `/api/auth/me`, `/api/images/history`, and `/api/images/:id` with the stored JWT for troubleshooting.
- Configure production-ready environment variables via a secrets manager and run `npm start` once dependencies are installed.
