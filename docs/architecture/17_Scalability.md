# AdoreU Technical Architecture: Scalability Review

Can AdoreU support massive scale (e.g., 100,000 salons)?

## 1. Database Scalability (PostgreSQL + Prisma)
- **Current State**: Single PostgreSQL database, likely managed by Supabase.
- **100 - 1,000 Salons**: Easily supported by vertical scaling of the Postgres instance and adding connection pooling (PgBouncer/Supabase Pooler).
- **10,000 - 100,000 Salons**: 
  - A single monolithic Postgres DB will struggle with IOPS and storage.
  - **Advantage**: The rigorous use of `workspaceId` on almost every model makes the database highly amenable to **Tenant-Based Sharding**. AdoreU can shard workspaces across multiple database clusters (e.g., US-East Cluster, EU Cluster) relatively easily.

## 2. Application Scalability (Next.js)
- **Current State**: Deployed likely to Vercel or a serverless environment.
- **Scalability**: Infinite horizontal scalability for the frontend and Server Actions. Next.js handles sudden traffic spikes beautifully.

## 3. Background Processing (BullMQ + Redis)
- **Current State**: `worker.ts` handles async jobs.
- **Scalability**: Redis is extremely fast. BullMQ allows spinning up hundreds of concurrent worker processes across different servers. This architecture is enterprise-ready and will scale gracefully to 100,000 salons.

## 4. Bottlenecks
- **AI Token Limits**: Hitting rate limits with OpenAI for 100,000 salons running daily intelligence briefs. AdoreU will need provisioned throughput or dedicated Azure/AWS LLM deployments.
- **Prisma Connection Exhaustion**: In a serverless environment (Vercel), 10,000 concurrent users will exhaust Postgres connections instantly. Ensure Prisma Accelerate or Supabase connection pooling is utilized.
