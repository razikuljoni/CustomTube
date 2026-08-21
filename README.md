# CustomTube 🎬

> A modern, decluttered YouTube web client with built-in UI extension toggles, custom color themes, dynamic topic filters, and robust API proxy handling.

**🚀 Live Demo:** [https://customtube-ten.vercel.app/](https://customtube-ten.vercel.app/)

---

## ✨ Features

- **🎨 8-Theme Dark Mode System**: Switch between Default Dark, Default Light, AMOLED Black, Dracula, Nord, Monokai, Cyberpunk, and Solarized Dark.
- **🧩 Extension-Style UI Toggles**: Toggle YouTube elements on the fly:
  - Hide Shorts Feed & Navigation
  - Hide Comments Section
  - Hide Related Videos Sidebar
  - Hide End Screen Cards & Annotations
  - Hide Horizontal Topic Filter Bar
  - Force Dark / Force Light Overrides
- **🏷️ Dynamic Topic Filter Bar**: Smooth-scrolling horizontal pills with dynamic category filtering.
- **🧭 Dynamic Sidebar Navigation**: Real-time YouTube API integration for Home, Trending, Subscriptions, History, Liked Videos, Music, Gaming, News, Sports, Podcasts, and Learning feeds.
- **🔑 Dual Auth & Resilience**: Handles OAuth `Authorization: Bearer <token>` alongside API Key fallback retry mechanism to resolve 403 scope errors automatically.
- **⚡ Production Built**: Next.js 16 App Router with React 19, Tailwind CSS v4, Zustand state persistence, and Shadcn UI components.

---

## 🛠️ Tech Stack

| Category             | Technology                              |
| -------------------- | --------------------------------------- |
| **Framework**        | Next.js 16 (App Router)                 |
| **UI Library**       | React 19                                |
| **Styling**          | Tailwind CSS v4 + Shadcn UI             |
| **State Management** | Zustand (with localStorage persistence) |
| **Database & ORM**   | SQLite + Prisma                         |
| **Package Manager**  | `pnpm` v10                              |
| **Deployment**       | Vercel, Docker, Cloudflare              |

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/your-username/CustomTube.git
cd CustomTube
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set your YouTube Data API v3 key in `.env`:

```env
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_YOUTUBE_API_KEY="your_youtube_data_api_v3_key"
YOUTUBE_API_KEY="your_youtube_data_api_v3_key"
```

### 3. Database & Dev Server

```bash
# Push database schema
pnpm db:push

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Scripts

| Script           | Command                           | Description            |
| ---------------- | --------------------------------- | ---------------------- |
| `pnpm dev`       | `next dev -p 3000`                | Start dev server       |
| `pnpm build`     | `next build`                      | Production build       |
| `pnpm start`     | `node .next/standalone/server.js` | Run production server  |
| `pnpm lint`      | `eslint .`                        | Lint codebase          |
| `pnpm typecheck` | `tsc --noEmit`                    | Check TypeScript types |
| `pnpm format`    | `prettier --write .`              | Format files           |
| `pnpm db:push`   | `prisma db push`                  | Push SQLite schema     |

---

## 📂 Project Structure

```
CustomTube/
├── src/
│   ├── app/
│   │   ├── api/youtube/       # Server-side YouTube API proxy endpoints
│   │   ├── globals.css        # Tailwind CSS v4 OKLCH theme variables
│   │   ├── layout.tsx         # Root layout with metadata
│   │   └── page.tsx           # Home entry page
│   ├── components/
│   │   ├── ui/                # Shadcn primitives
│   │   └── youtube/           # YouTube SPA components (AppShell, Header, Sidebar, VideoPlayer...)
│   ├── lib/
│   │   ├── api-auth.ts        # Header & query credential parser
│   │   ├── api.ts             # Client API wrapper
│   │   ├── db.ts              # Prisma client setup
│   │   └── youtube.ts         # Server YouTube API fetcher & fallback handler
│   └── store/
│       └── app-store.ts       # Global Zustand store (theme, activeTopic, extension settings)
├── prisma/                    # SQLite database schema
├── DEPLOYMENT.md              # Multi-platform deployment guide (Vercel, Docker, Cloudflare)
├── Dockerfile                 # Multi-stage Docker container build
├── vercel.json                # Vercel deployment configuration
└── LICENSE                    # MIT License
```

---

## 🚢 Deployment

For complete instructions on deploying to **Vercel**, **Docker**, **Cloudflare Pages**, or a **VPS**, check [DEPLOYMENT.md](./DEPLOYMENT.md).

Production URL: [https://customtube-ten.vercel.app/](https://customtube-ten.vercel.app/)

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
