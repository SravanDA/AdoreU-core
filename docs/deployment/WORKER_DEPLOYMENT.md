# AdoreU — Worker Deployment Guide

## Overview

The BullMQ worker (`src/worker.ts`) processes domain events from the Redis queue.

It **cannot run on Vercel** — Vercel serverless functions have a max execution time and no persistent connections. The worker must run as a **long-lived process** on a separate compute platform.

---

## Recommended Deployment Platforms

| Platform | Cost | Complexity | Notes |
|---|---|---|---|
| **Railway** | ~$5/mo | Low | Recommended for early stage |
| **Fly.io** | ~$3/mo | Medium | Better for scale |
| **Render** | ~$7/mo | Low | Simple but less control |
| **AWS ECS (Fargate)** | Variable | High | Best for enterprise scale |

---

## Deploying on Railway (Recommended)

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select the `AdoreU` repository
3. Set the **Start Command** to:
   ```
   npx tsx src/worker.ts
   ```
4. Add all required environment variables (see `.env.example`):
   - `DATABASE_URL`
   - `DATABASE_URL_REPLICA`
   - `REDIS_URL`
   - `OPENAI_API_KEY` (optional)
5. Deploy

Railway will keep the process alive and restart it automatically on crash.

---

## Deploying with Docker

Build the worker image:
```bash
docker build -f Dockerfile.worker -t adoreu-worker .
```

Run the worker:
```bash
docker run -d \
  --name adoreu-worker \
  --restart unless-stopped \
  -e DATABASE_URL="..." \
  -e REDIS_URL="..." \
  adoreu-worker
```

---

## Environment Variables Required

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `DATABASE_URL_REPLICA` | Optional | Falls back to DATABASE_URL |
| `REDIS_URL` | ✅ | Must be same Redis as Vercel app uses |
| `OPENAI_API_KEY` | Optional | AI handlers degrade gracefully without it |

---

## Health & Monitoring

The worker logs structured JSON to stdout. Configure your platform to:
1. Capture stdout → forward to Datadog / Logtail / Axiom
2. Alert on process restarts (Railway / Fly.io have native alerting)
3. Alert on `"ALERT: High failed job count"` log message

Queue depth is logged every 60 seconds:
```json
{"level":"info","message":"[Worker] Queue health","active":2,"waiting":0,"failed":1,"delayed":0}
```

---

## Graceful Shutdown

The worker handles `SIGTERM` and `SIGINT` gracefully:
- Waits for in-flight jobs to complete
- Closes BullMQ worker connection
- Disconnects Redis

Kubernetes / Railway / Fly.io all send `SIGTERM` before killing a process — the worker will drain cleanly.

---

## Scaling

The worker processes **5 concurrent jobs** (`concurrency: 5` in `worker.ts`).

To scale:
- **Vertical**: increase `concurrency` up to ~20 (limited by DB connection pool)
- **Horizontal**: run multiple worker instances (BullMQ is designed for this — each job is processed by exactly one worker)

At 1,000 workspaces, one worker instance with concurrency 5 is sufficient.
At 10,000 workspaces, run 2-3 worker instances.
