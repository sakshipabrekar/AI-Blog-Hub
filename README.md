# BlogGenius AI

An AI-assisted blogging platform. Write, optimise and publish articles with built-in AI tools, discover trending topics from live news, and manage content through a role-based admin panel.

>  API docs (Swagger): https://localhost:7086/swagger/index.html

![Dashboard](docs/screenshots/dashboard.png)

---

## Table of contents

1. [Features](#features)
2. [Screenshots](#screenshots)
3. [Tech stack](#tech-stack)
4. [Architecture](#architecture)
5. [Database design](#database-design)
6. [API overview](#api-overview)
7. [Authentication and roles](#authentication-and-roles)
8. [Getting started](#getting-started)
9. [Configuration](#configuration)
10. [Project structure](#project-structure)
11. [Deployment](#deployment)
12. [Roadmap](#roadmap)
13. [Author](#author)

---

## Features

**Accounts and security**
- Register and sign in with email or username
- JWT access tokens with silent refresh-token renewal
- Email verification and forgot / reset password flow
- BCrypt password hashing
- Role-based access control (User and Admin)

**Writing and publishing**
- Blog editor with categories, tags, thumbnail upload (Cloudinary) and SEO fields
- Draft, pending and published workflow with admin approval
- Likes, saves, comments and follows
- Public author profiles and a personal saved-blogs list

**AI tools (Groq, OpenAI-compatible API)**
- Title suggestions
- Full article generation from a topic
- Summary generation
- Hashtag generation
- SEO analysis for a target keyword
- Grammar checking

**Trending topics**
- Live trending news by category (Technology, Business, Health, Science, Entertainment) or free-text search, powered by NewsAPI
- "Use as Topic" sends an article headline straight into the editor

**Admin panel**
- Dashboard statistics
- User management (activate / deactivate)
- Review queue: approve, reject or delete pending blogs

---

## Screenshots

> Add your own images to `docs/screenshots/` using the file names below.

| Login | Register |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register.png) |

| Dashboard | Blog feed |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Blog feed](docs/screenshots/blog-feed.png) |

| Blog editor with AI tools | Trending news |
|---|---|
| ![Editor](docs/screenshots/editor-ai.png) | ![Trending](docs/screenshots/trending.png) |

| Blog detail and comments | Saved blogs |
|---|---|
| ![Detail](docs/screenshots/blog-detail.png) | ![Saved](docs/screenshots/saved.png) |

| Profile | Admin dashboard |
|---|---|
| ![Profile](docs/screenshots/profile.png) | ![Admin](docs/screenshots/admin-dashboard.png) |

| Admin: pending blogs | Admin: users |
|---|---|
| ![Pending](docs/screenshots/admin-pending.png) | ![Users](docs/screenshots/admin-users.png) |

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router 6, Axios, Tailwind CSS, Vite |
| Backend | ASP.NET Core Web API (.NET 8), C# |
| Data | Entity Framework Core, SQL Server, LINQ, migrations |
| Auth | JWT bearer tokens, refresh tokens, BCrypt.Net |
| Integrations | Groq (LLM), NewsAPI, Cloudinary (images), MailKit / SMTP (email) |
| Tooling | Swagger / OpenAPI, Serilog, Git |

---

## Architecture

```mermaid
flowchart LR
    U[Browser<br/>React + Vite] -->|REST / JSON<br/>Bearer JWT| API[ASP.NET Core Web API]

    subgraph Backend
        API --> C[Controllers]
        C --> S[Services<br/>Auth / Blog / AI / News / Email / Upload]
        S --> DB[(SQL Server<br/>EF Core)]
    end

    S -->|chat completions| G[Groq API]
    S -->|everything search| N[NewsAPI]
    S -->|image upload| CL[Cloudinary]
    S -->|SMTP| M[Email provider]
```

**Request flow:** the React app calls the API with a JWT. Controllers stay thin and delegate to services registered through dependency injection. Services talk to the database through EF Core and call external APIs where needed. Third-party keys live only on the server, never in the browser.

---

## Database design

SQL Server, managed with EF Core migrations (applied automatically on startup).

Main tables:

| Table | Purpose |
|---|---|
| `Users` | Accounts, role, verification and refresh-token fields |
| `Blogs` | Articles with slug, status, SEO fields and counters |
| `Categories`, `Tags`, `BlogTags` | Taxonomy (many-to-many between blogs and tags) |
| `Comments`, `CommentLikes` | Discussion |
| `Likes`, `SavedBlogs`, `Follows` | Engagement and social graph |
| `Notifications` | User notifications |
| `AiUsageLogs` | Tracks AI feature usage per user |
| `FileUploads` | Uploaded image records |
| `MonthlyStats` | Aggregated statistics for the admin dashboard |

Unique indexes on `Users.Email`, `Users.Username` and `Blogs.Slug`.

> Tip: add an ER diagram image at `docs/screenshots/er-diagram.png` (SSMS: Database Diagrams) and embed it here.

---

## API overview

Base URL: `http://localhost:5100/api`. Full interactive docs at `/swagger` in development.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/forgot-password`, `/auth/reset-password`, `GET /auth/verify-email` |
| Users | `GET /users/{username}`, `GET/PUT /users/me`, `POST /users/me/avatar`, `POST /users/me/change-password`, `POST /users/{id}/follow` |
| Blogs | `GET /blogs`, `GET /blogs/trending`, `GET /blogs/{slug}`, `POST /blogs`, `PUT/DELETE /blogs/{id}`, `POST /blogs/{id}/like`, `POST /blogs/{id}/save`, `GET /blogs/saved` |
| Comments | `GET/POST /blogs/{blogId}/comments`, `DELETE /blogs/{blogId}/comments/{id}` |
| Taxonomy | `GET /categories`, `GET /tags` |
| Upload | `POST /upload/image` |
| AI tools | `POST /ai/titles`, `/ai/content`, `/ai/summary`, `/ai/hashtags`, `/ai/seo`, `/ai/grammar` |
| News | `GET /ai/trending-news?topic=...&pageSize=...` |
| Admin | `GET /admin/dashboard`, `GET /admin/users`, `PUT /admin/users/{id}/status`, `GET /admin/blogs/pending`, `PUT /admin/blogs/{id}/approve`, `PUT /admin/blogs/{id}/reject`, `DELETE /admin/blogs/{id}` |

---

## Authentication and roles

One login for everyone; the account's **role** decides what it can do.

| Role | Access |
|---|---|
| Guest | Public read endpoints (feed, categories, tags) |
| User | Write blogs, use AI tools, like, comment, save, follow |
| Admin | Everything above, plus the admin panel (`[Authorize(Roles = "Admin")]`) |

- Access token (JWT, 60 minutes) carries the user id, username, email and role.
- When a request returns 401, the frontend automatically exchanges the stored refresh token for a new access token and retries.
- The frontend hides pages by role (`ProtectedRoute`, `AdminRoute`), but **authorization is enforced on the API**.

To make yourself an admin after registering:

```sql
UPDATE Users SET Role = 'Admin' WHERE Email = 'you@example.com';
```

---

## Getting started

### Prerequisites

- Node.js 18+ and npm
- .NET 8 SDK
- SQL Server (LocalDB or SQL Express)
- Accounts and keys for: [Groq](https://console.groq.com/keys), [NewsAPI](https://newsapi.org), [Cloudinary](https://cloudinary.com), and an SMTP account (for example a Gmail app password)

### 1. Clone

```bash
git clone https://github.com/sakshipabrekar/AI-Blog-Hub.git
cd AI-Blog-Hub
```

### 2. Backend

```bash
cd Bloggeniusai/Bloggeniusai

# Copy the template and fill in your own values
cp appsettings.example.json appsettings.json

# Or keep secrets out of files entirely (recommended)
dotnet user-secrets init
dotnet user-secrets set "OpenAI:ApiKey" "gsk_your_key"
dotnet user-secrets set "NewsApi:ApiKey" "your_key"
dotnet user-secrets set "Jwt:Secret" "a-long-random-string-of-32+-characters"

dotnet run
```

The API starts on `http://localhost:5100` and applies database migrations automatically. Swagger is at `http://localhost:5100/swagger`.

### 3. Frontend

From the repository root:

```bash
npm install
```

Create `.env`:

```
VITE_API_BASE_URL=http://localhost:5100/api
```

```bash
npm run dev
```

Open `http://localhost:5173`.

---

## Configuration

| Setting | Description |
|---|---|
| `ConnectionStrings:DefaultConnection` | SQL Server connection string |
| `Jwt:Secret` / `Issuer` / `Audience` / `AccessTokenMinutes` | Token signing and lifetime. Secret must be 32+ characters |
| `OpenAI:ApiKey` / `OpenAI:Model` | Groq API key and chat model (for example `openai/gpt-oss-120b`). Provider models are retired from time to time, so keep the model in config |
| `NewsApi:ApiKey` | NewsAPI key for trending topics |
| `Cloudinary:CloudName` / `ApiKey` / `ApiSecret` | Image uploads |
| `Email:*` | SMTP host, port, username, password and sender |
| `AllowedOrigins` | Comma-separated frontend origins allowed by CORS |
| `AppUrl` | Frontend URL used in verification and reset emails |

When deploying, set any of these as environment variables using a double underscore for nesting, for example `OpenAI__ApiKey`.

> **Never commit real secrets.** `appsettings.json` is git-ignored; only `appsettings.example.json` is tracked.

---

## Project structure

```
AI-Blog-Hub/
├── src/                         # React frontend
│   ├── api/                     # Axios client + API modules (auth, blogs, ai, users, admin)
│   ├── components/              # Shared UI (ProtectedRoute, AdminRoute, FormField, Alert...)
│   ├── context/                 # AuthContext (session, login, logout)
│   ├── layouts/                 # AppLayout, AuthLayout
│   └── pages/                   # Login, Dashboard, BlogEditor, TrendingBlogs, admin/...
├── Bloggeniusai/
│   └── Bloggeniusai/            # ASP.NET Core Web API
│       ├── Controllers/         # Auth, Blogs, Comments, Users, AI tools, Admin, Upload...
│       ├── Services/            # Auth, Blog, AIContent, TrendingNews, Email, Upload
│       ├── Models/              # EF Core entities
│       ├── DTOs/                # Request / response contracts
│       ├── Data/                # AppDbContext
│       ├── Migrations/          # EF Core migrations
│       └── Program.cs           # DI, JWT, CORS, Swagger, Serilog
└── docs/screenshots/            # README images
```

---

## Deployment

A free setup that works for demos:

- **Frontend:** Vercel or Netlify (set `VITE_API_BASE_URL` and add an SPA rewrite so routes like `/blogs/trending` survive a refresh)
- **API:** Render using a Docker web service (free instances sleep when idle, so the first request can take up to a minute)
- **Database:** a hosted database such as Azure SQL, or PostgreSQL via Supabase / Neon if you switch the EF Core provider
- **Config:** supply all settings as environment variables

---

## Roadmap

- [ ] Unit and integration tests (xUnit)
- [ ] Global exception-handling middleware
- [ ] Rate limiting on auth and AI endpoints
- [ ] Cache trending-news responses to stay inside the NewsAPI free quota
- [ ] Google sign-in (OAuth 2.0)
- [ ] Docker Compose and CI with GitHub Actions
- [ ] Per-user AI usage limits using `AiUsageLogs`

---

## Author

**Sakshi Pabrekar**

- GitHub: [@sakshipabrekar](https://github.com/sakshipabrekar)
- LinkedIn: _add your link_

If this project helped you, consider giving it a star.
