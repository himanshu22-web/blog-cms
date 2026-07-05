# InkWell — Full-Stack Blog / CMS Platform

A real full-stack blog platform:

- **Frontend:** React (Vite), React Router, Axios, React-Quill rich text editor
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, Multer for image uploads
- **Features:** signup/login with protected routes, CRUD for posts, cover image uploads,
  comments, likes, search + pagination, tags, per-user profile page

This is a *real* backend with its own database and its own auth system — not a wrapper
around a public API. You run two servers locally (or deploy them separately): the Express
API and the React app.

```
blog-cms/
├── backend/     ← Express + MongoDB API (port 5000)
└── frontend/    ← React app (port 5173)
```

## 1. Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- A MongoDB database — either:
  - **Local MongoDB** installed and running (`mongod`), or
  - A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (recommended if you don't
    want to install MongoDB locally — sign up, create a free cluster, get a connection string)

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in:

```
MONGO_URI=mongodb://127.0.0.1:27017/blog-cms      # or your Atlas connection string
JWT_SECRET=some_long_random_string
PORT=5000
CLIENT_URL=http://localhost:5173
```

Start the API (with auto-restart on changes):

```bash
npm run dev
```

You should see:

```
MongoDB connected: ...
Server running on http://localhost:5000
```

Sanity check: open http://localhost:5000/api/health in a browser — you should get
`{"status":"ok", ...}`.

## 3. Frontend setup

Open a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — the app is running. Vite is configured to proxy `/api` and
`/uploads` requests to the backend on port 5000, so you don't need to configure CORS URLs
manually beyond what's already in `.env`.

## 4. Using the app

1. Click **Sign up**, create an account.
2. Click **New Post** — write a post with the rich text editor, optionally attach a cover
   image and comma-separated tags, and publish.
3. View it on the home page, like it, comment on it.
4. Edit or delete your own posts from the post detail page.
5. Use the search bar on the home page to full-text search titles/content/tags.

## 5. Project structure

```
backend/
  config/db.js            MongoDB connection
  models/                 User, Post, Comment (Mongoose schemas)
  middleware/auth.js      JWT verification (protect / optionalAuth)
  middleware/upload.js    Multer image upload config
  controllers/            Route handler logic
  routes/                 Express routers
  uploads/                Uploaded images are stored here (served at /uploads/...)
  server.js               App entry point

frontend/
  src/api/axios.js        Axios instance that auto-attaches the JWT
  src/context/AuthContext.jsx   Global auth state (signup/login/logout)
  src/components/         Navbar, PostCard, CommentSection, RichTextEditor, ProtectedRoute
  src/pages/               Home, Login, Signup, PostDetail, CreatePost, EditPost, Profile
```

## 6. API reference

| Method | Endpoint                     | Auth      | Description                    |
|--------|------------------------------|-----------|---------------------------------|
| POST   | /api/auth/signup             | –         | Create account                 |
| POST   | /api/auth/login              | –         | Log in, get JWT                |
| GET    | /api/auth/me                 | required  | Get current user               |
| GET    | /api/posts                   | –         | List posts (search/tag/page)   |
| GET    | /api/posts/:idOrSlug         | optional  | Get one post                   |
| POST   | /api/posts                   | required  | Create post (multipart, `coverImage` field) |
| PUT    | /api/posts/:id                | required  | Update post (owner/admin only) |
| DELETE | /api/posts/:id                | required  | Delete post (owner/admin only) |
| PUT    | /api/posts/:id/like           | required  | Toggle like                    |
| GET    | /api/posts/:postId/comments   | –         | List comments on a post        |
| POST   | /api/posts/:postId/comments   | required  | Add comment                    |
| DELETE | /api/comments/:id             | required  | Delete comment (owner/admin)   |

## 7. Push to GitHub

From the `blog-cms` root folder:

```bash
git init
git add .
git commit -m "Initial commit: full-stack blog/CMS platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

`.env` files are already excluded via `.gitignore` in both `backend/` and `frontend/`, so
your secrets won't be pushed. Whoever clones the repo just needs to repeat steps 2–3 above
(`npm install` in both folders, create their own `.env` from `.env.example`).

## 8. Common issues

- **"Could not load posts. Is the backend server running?"** — the Express server on port
  5000 isn't running, or MongoDB isn't reachable. Check the backend terminal for errors.
- **MongoDB connection error** — double check `MONGO_URI` in `backend/.env`. For Atlas,
  make sure your current IP is allow-listed under Network Access.
- **Image uploads not showing** — make sure the backend is running; images are served from
  `http://localhost:5000/uploads/...` and Vite proxies that path automatically in dev.
