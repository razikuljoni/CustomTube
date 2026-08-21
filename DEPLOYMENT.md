# CustomTube Deployment Guide

**Live Production URL:** [https://customtube-ten.vercel.app/](https://customtube-ten.vercel.app/)

This project is configured for deployment across multiple hosting providers: **Vercel**, **Cloudflare Pages / Workers**, **Docker Containers**, and **Self-Hosted Node.js / VPS**.

---

## 1. Deploying to Vercel (Recommended)

1. Push your code to GitHub.
2. Go to [Vercel Dashboard](https://vercel.com/new) and import your GitHub repository.
3. Configure Environment Variables in Vercel settings:
   - `NEXT_PUBLIC_YOUTUBE_API_KEY`: Your Google YouTube Data API v3 Key.
   - `YOUTUBE_API_KEY`: Server-side fallback API key.
   - `DATABASE_URL`: `file:./dev.db` (or PostgreSQL/MySQL URL if using remote DB).
4. Click **Deploy**. Vercel detects Next.js automatically and builds via `vercel.json`.

---

## 2. Deploying to Cloudflare (Pages / Workers)

Using OpenNext for Cloudflare (`@opennextjs/cloudflare`):

1. Install Wrangler CLI:
   ```bash
   pnpm add -D wrangler @opennextjs/cloudflare
   ```
2. Build for Cloudflare:
   ```bash
   npx open-next-cloudflare build
   ```
3. Deploy with Wrangler:
   ```bash
   npx wrangler deploy
   ```

Alternatively, use **Cloudflare Pages**:

- Build Command: `pnpm build`
- Build Output Directory: `.next`
- Add Environment Variables in Cloudflare Pages dashboard.

---

## 3. Deploying with Docker (Host Anywhere)

### Build Docker Image

```bash
docker build -t customtube:latest .
```

### Run Docker Container

```bash
docker run -d \
  -p 3000:3000 \
  -e NEXT_PUBLIC_YOUTUBE_API_KEY="your_api_key" \
  -e YOUTUBE_API_KEY="your_api_key" \
  --name customtube \
  customtube:latest
```

### Docker Compose (Optional)

```yaml
version: "3.8"
services:
  customtube:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_YOUTUBE_API_KEY=${NEXT_PUBLIC_YOUTUBE_API_KEY}
```

---

## 4. Environment Variables Reference

| Variable                      | Required | Description                                           |
| ----------------------------- | -------- | ----------------------------------------------------- |
| `NEXT_PUBLIC_YOUTUBE_API_KEY` | Yes      | Client & server YouTube Data API key                  |
| `YOUTUBE_API_KEY`             | Optional | Server-only fallback YouTube API key                  |
| `DATABASE_URL`                | Yes      | Database connection string (default: `file:./dev.db`) |
