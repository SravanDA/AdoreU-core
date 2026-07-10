# AdoreU — Enterprise Documentation Suite

**Classification:** Platform Reference  
**Maintainer:** Chief Architect  
**Last Updated:** 2026-07-10  
**Version:** 1.0.0  
**Status:** ✅ Complete — All 8 documents generated from full codebase audit

---

## About This Suite

This documentation suite is the permanent source of truth for the AdoreU platform. Every statement in every document has been traced directly back to the actual codebase at `prisma/schema.prisma`, `src/domains/`, `src/lib/`, `src/app/`, and all supporting files.

**This documentation was generated via a complete technical audit performed on 2026-07-10. It covers:**
- ~166 database models
- ~60 enums
- 9 business domains
- 91+ domain event types
- The complete 12-stage pricing pipeline
- The full 5-layer intelligence pipeline
- All 14 platform capabilities
- Every external dependency and integration status

---

## Document Index

| # | Document | Audience | Purpose |
|---|---|---|---|
| 001 | [Platform Capability Blueprint](./001_Platform_Capability_Blueprint.md) | CPO, Product | All 14 capabilities — business purpose, rules, status, gaps |
| 002 | [Technical Architecture Blueprint](./002_Technical_Architecture_Blueprint.md) | CTO, Architects | System design, stack, ADRs, deployment |
| 003 | [Domain Architecture Reference](./003_Domain_Architecture_Reference.md) | Staff Engineers | 9 domains — structure, models, events, dependencies |
| 004 | [Operational Event System](./004_Operational_Event_System.md) | Engineers | All 91 event types, outbox pattern, gap analysis |
| 005 | [Intelligence Operating System](./005_Intelligence_Operating_System.md) | AI Lead, Architects | APEX pipeline, signal generators, decision rules, LLM |
| 006 | [Dependency Graph & Integrations](./006_Dependency_Graph_And_Integrations.md) | DevOps, Engineers | npm packages, external services, integration status |
| 007 | [Database Schema Reference](./007_Database_Schema_Reference.md) | Engineers, DBAs | All models, fields, enums, indexing patterns |
| 008 | [Engineering Standards & Constitution](./008_Engineering_Standards_Constitution.md) | All Engineers | Laws, patterns, naming, security, testing, debt register |

---

## Platform at a Glance

### What AdoreU Is
An **AI-native salon and wellness operating system** for premium beauty businesses. Not a booking system. A full business operating system.

### What Makes It Different
1. **Intelligence-first** — Every business event feeds a signal engine that generates ranked, impact-scored decisions
2. **Journey-aware** — Thinks in multi-session transformation arcs, not isolated appointments
3. **Operator-grade** — Owner Today dashboard surfaces "The One Thing" with 2-click execution
4. **Financial fortress** — 12-stage deterministic pricing pipeline with 13 governance policies

### Current Implementation Status

| Layer | Status |
|---|---|
| Scheduling & Calendar | ✅ Complete |
| Checkout & Pricing Engine | ✅ Complete |
| Inventory Management | ✅ Complete |
| Team & Payroll | ✅ Complete |
| Guest CRM | ✅ Complete |
| Membership & Packages | ✅ Complete |
| Consultation OS | ✅ Complete (schema) |
| Journey OS | ✅ Complete (schema + service) |
| Today Dashboard | ✅ Complete |
| Owner Intelligence (APEX) | ⚠️ Partial — 3/20 rules, LLM mocked |
| Reports & Insights | ⚠️ Partial — engines built, UI partial |
| Campaigns & Growth | ⚠️ Scaffold — audiences defined, no delivery |
| Identity & RBAC | ✅ Complete |
| Payment Gateway | ❌ Not integrated |
| WhatsApp/SMS | ❌ Not integrated |
| LLM (OpenAI) | ⚠️ Connected conditionally (OPENAI_API_KEY) |

---

## Critical Gaps (Action Required Before Production)

| Priority | Gap | Document Reference |
|---|---|---|
| P0 | Payment gateway (Razorpay) not integrated | Doc 006, Doc 001 Cap-002 |
| P0 | Vercel cron jobs not scheduled | Doc 002, Doc 006 |
| P0 | LLM gateway returns mocked response | Doc 005 |
| P0 | WhatsApp Business API not connected | Doc 006 |
| P1 | 43 event types defined but no handlers | Doc 004 |
| P1 | Intelligence context profile hardcoded | Doc 005 |
| P1 | Goals layer always empty in APEX pipeline | Doc 005 |
| P1 | No Dead Letter Queue for failed events | Doc 004 |
| P1 | PII sent to OpenAI without masking | Doc 005, Doc 008 TD-009 |
| P2 | Learning loop not wired | Doc 005, Doc 008 TD-004 |
| P2 | Vector search not implemented | Doc 005, Doc 008 TD-010 |

---

## Architecture Decision Summary

| ADR | Decision |
|---|---|
| ADR-001 | Modular Monolith with Vertical Slices (not microservices) |
| ADR-002 | Transactional Outbox Pattern for events |
| ADR-003 | Prisma 7 with `@prisma/adapter-pg` for serverless pooling |
| ADR-004 | Pre-computed tables for expensive aggregates (Today domain) |
| ADR-005 | Capability-based RBAC over simple role checks |

---

## Technology Stack Summary

| Category | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Database | PostgreSQL (Neon.tech) + pgvector |
| ORM | Prisma 7 |
| Queue | BullMQ (Upstash Redis) |
| Deployment | Vercel |
| AI | OpenAI (gpt-4o, gpt-4o-mini, text-embedding-3-small) |
| Auth | Auth.js v5 (NextAuth) |

---

*These documents represent the official AdoreU Technical Architecture as of 2026-07-10. They must be updated whenever significant architectural changes are made. No undocumented architectural decisions.*
