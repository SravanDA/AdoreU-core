# APEX-19: Performance, Reliability & Engineering Excellence

**Classification:** Canonical Source of Truth — Engineering Standards  
**Target Audience:** Engineering Leadership, Senior Engineers, Site Reliability Engineers  
**Scope:** Performance targets, reliability architecture, observability, testing standards, deployment, and engineering culture  
**Prerequisites:** APEX-01 through APEX-18

---

## Executive Summary

AdoreU operates in an environment where downtime and slowness have direct business consequences — a salon that cannot process payments, check in guests, or access schedules is a salon that cannot operate. Unlike consumer applications where a 3-second load time is annoying, in AdoreU a 3-second load time means a guest is standing at the reception desk waiting, a professional is idle, and the business's reputation is at risk.

Engineering excellence in AdoreU is not a goal — it is a professional obligation. The people who depend on this software to run their livelihoods deserve software that is fast, reliable, and honest about its failures.

---

## Chapter 1: Performance Standards

### The Performance Contract

AdoreU makes explicit performance commitments:

**Core operations — maximum acceptable latency:**

| Operation | P50 Target | P95 Target | P99 Target |
|-----------|-----------|-----------|-----------|
| Page initial load | 800ms | 1.5s | 2.5s |
| API response (simple read) | 50ms | 100ms | 200ms |
| API response (complex query) | 150ms | 400ms | 800ms |
| Availability calculation | 100ms | 250ms | 500ms |
| Payment processing | 500ms | 1.5s | 3s |
| AI signal delivery | < 5s (async) | — | — |
| Daily Brief generation | < 10s | — | — |
| Report generation (standard) | 500ms | 2s | 5s |
| Search results | 100ms | 250ms | 500ms |

**P50 = 50th percentile (median). P95 = 95th percentile. P99 = 99th percentile.**

The P99 target matters most — a P99 of 800ms means 1 in 100 API calls takes up to 800ms. At high traffic volume, 1% of requests is a lot of requests.

### Performance Architecture Principles

**Database query budget:** No single API request may execute more than 10 database queries. Any operation requiring more is a signal that the data model or caching strategy is wrong.

**N+1 query elimination:** N+1 queries are a first-class bug, not a "performance concern." Every data access layer is reviewed for N+1 patterns before production.

**Caching strategy:**
- L1: In-process memory cache (ultra-hot data: current schedule state)
- L2: Redis (session data, hot business data, computed values)
- L3: CDN (static assets, API responses where appropriate)

**Connection pooling:** Database connections are pooled (PgBouncer for PostgreSQL). Maximum pool size is calculated based on database capacity, not application demand.

**Async-first for expensive operations:** Operations that take > 500ms are executed asynchronously. The API responds immediately with a job ID. The client polls or receives a webhook when complete.

---

## Chapter 2: Reliability Architecture

### Availability Targets

| Tier | SLA | Planned Maintenance Window |
|------|-----|--------------------------|
| Core operations (booking, checkout, schedule) | 99.9% (43.8 min/month downtime) | 2 AM – 4 AM local time Sundays |
| Analytics and reporting | 99.5% | Extended maintenance window OK |
| AI features | 99.0% | Graceful degradation to rule-based |

### Resilience Patterns

**Circuit Breaker:**  
When a dependent service (payment gateway, SMS provider) fails repeatedly, the circuit breaker trips — preventing cascading failures and allowing the system to continue operating in degraded mode.

```
CLOSED (normal) → failure threshold exceeded → OPEN (blocking)
                                                     ↓ after timeout
                                              HALF-OPEN (testing)
                                              ↓ success       ↓ failure
                                           CLOSED           OPEN (again)
```

**Retry with Exponential Backoff:**  
Transient failures (network timeout, temporary service unavailability) are retried with exponential backoff: 100ms → 200ms → 400ms → 800ms → give up.

**Bulkhead Isolation:**  
Different parts of the system are isolated so that a failure in one area does not exhaust resources for another. AI processing runs in separate infrastructure from core operational services.

**Graceful Degradation:**  
Every non-critical feature has a defined degradation mode:
- AI features unavailable → rule-based fallbacks activated, user notified
- Payment terminal offline → cash payment workflow presented
- Analytics store slow → last-known data served with staleness indicator
- Search degraded → basic filter-based lookup available

### Disaster Recovery

**RPO (Recovery Point Objective):** 1 hour. In the worst-case scenario, no more than 1 hour of business data is lost.

**RTO (Recovery Time Objective):** 4 hours. The system is restored to full operation within 4 hours of a disaster declaration.

**Backup strategy:**
- Database: Continuous WAL archiving + daily snapshots
- Event store: Immutable log with geographic replication
- File storage: Versioned, cross-region replication
- Configuration: Version-controlled, deployable in < 30 minutes

**Disaster recovery testing:** Full DR simulation conducted quarterly. Results documented and improvements implemented.

---

## Chapter 3: Observability Architecture

### The Three Pillars of Observability

**Pillar 1: Metrics**  
Numerical measurements over time. Used for dashboards, alerts, capacity planning.

Key metric categories:
- **Golden signals:** Latency, traffic, error rate, saturation
- **Business metrics:** Bookings per hour, checkouts per hour, active users
- **Infrastructure metrics:** CPU, memory, disk I/O, network
- **AI metrics:** Model inference latency, prediction volume, signal generation rate

**Pillar 2: Logs**  
Structured logs for every significant event. Never use `console.log` with unstructured strings. Every log entry has:
```json
{
  "timestamp":    "2026-07-14T14:30:00.123Z",
  "level":        "INFO",
  "service":      "appointment-service",
  "trace_id":     "tr_01J3KVWZ4NR7M8PQ",
  "span_id":      "sp_01J3KV5A2BC3DE4F",
  "workspace_id": "ws_...",
  "message":      "Appointment completed",
  "data": {
    "appointment_id": "apt_...",
    "duration_ms":    4280
  }
}
```

**Pillar 3: Traces**  
Distributed traces that follow a single request through all services. Every request has a trace ID that allows reconstruction of its complete path through the system.

### Alerting Philosophy

Alerts should alert. An alert that fires and is immediately closed as "normal" is a broken alert. Every alert must represent a condition requiring human action.

**Alert quality standards:**
- Every alert has a clear runbook (what to do when this fires)
- Alert fatigue is monitored: if an alert fires > 5x/week without actionable outcome, it is reviewed
- On-call rotation: clear escalation path, reasonable hours (no 2 AM paging for non-critical events)
- Post-mortem required for every P1 and P2 incident

---

## Chapter 4: Testing Standards

### The Testing Pyramid

```
        [E2E Tests]          ← Few, expensive, valuable
       [Integration Tests]   ← Moderate, test system boundaries
      [Unit Tests]            ← Many, fast, precise
```

**Coverage targets:**
- Unit tests: 80% line coverage minimum; 95% for core domain logic
- Integration tests: Every API endpoint has at least one integration test
- E2E tests: All critical user journeys (booking, checkout, check-in) have E2E test coverage

### Test Types

**Unit tests:** Test individual functions and classes in isolation. No database, no network, no filesystem. Pure functions with pure inputs and verifiable outputs.

**Integration tests:** Test multiple components together. Database is real (test instance). External services are mocked. Test the contract between components.

**Contract tests:** Verify that the API contract between services is maintained. Every API change that could affect consumers must have a contract test update.

**Performance tests:** Load tests for critical paths run in CI/CD pipeline. Any regression in P95 latency by > 20% blocks deployment.

**Security tests:** SAST on every PR. Dependency vulnerability scanning daily. Periodic penetration tests.

**Chaos engineering:** Monthly chaos experiments in staging:
- Kill random instances
- Introduce artificial latency
- Exhaust database connections
- Simulate payment gateway failure

Results documented and resilience improved based on findings.

---

## Chapter 5: Deployment Architecture

### Deployment Pipeline

```
Code commit
    ↓
CI pipeline:
  Unit tests
  Integration tests
  Contract tests
  SAST security scan
  Dependency audit
  Performance regression check
  Build container image
  Container security scan
    ↓ (all checks pass)
Staging deployment:
  Smoke tests
  E2E tests on staging
  Performance tests
    ↓ (approved)
Production deployment:
  Blue-green deployment
  Canary release (10% traffic)
  Automated rollback on error spike
  Full traffic after 30-minute observation
```

### Blue-Green Deployment

Two identical production environments (Blue and Green). At any time, one is active (serving traffic) and one is idle (receiving the next deployment). Switching traffic from one to the other is instant and reversible.

This enables:
- Zero-downtime deployments
- Instant rollback (switch traffic back to previous environment)
- Pre-production testing on real infrastructure

### Feature Flags

All significant new features are deployed behind feature flags. This enables:
- Gradual rollout (10% of workspaces → 50% → 100%)
- A/B testing (two variants, measure which performs better)
- Kill switch (instantly disable a feature if problems emerge)
- Beta programmes (specific workspaces get access early)

Feature flag service: LaunchDarkly or equivalent. Flag evaluations are logged for analysis.

---

## Chapter 6: Engineering Culture Standards

### Code Quality Standards

**Code review:**
- Every change requires review by at least one other engineer
- Reviews focus on: correctness, security, performance, maintainability, tests
- Review is a learning and quality function, not a gatekeeping function

**Definition of Done:**
A piece of work is "done" when:
- [ ] Code is written and self-reviewed
- [ ] Tests written and passing (unit, integration as appropriate)
- [ ] Code reviewed and approved
- [ ] Deployed to staging and smoke-tested
- [ ] Performance impact assessed (if relevant)
- [ ] Security implications considered (if relevant)
- [ ] Documentation updated (if user-facing or API-affecting)
- [ ] Feature flag configured (if gradual rollout required)
- [ ] Monitoring/alerting configured (if new infrastructure)

### Technical Debt Management

Technical debt is tracked explicitly:
- Debt items documented in a technical debt register
- New debt must be conscious (not accidental) and time-bounded
- Debt repayment allocated: 20% of engineering capacity every sprint
- Debt that creates security risk is prioritized as P1

### Post-Mortem Culture

Every incident of P2 severity or above triggers a blameless post-mortem:
- What happened?
- What was the timeline?
- What contributed to the incident?
- What went well in the response?
- What can we improve (systems, processes, tools)?
- Action items with owners and deadlines

Post-mortems are shared internally. Recurring themes are identified and addressed systematically. Post-mortems are never used as blame tools.

---

## Engineering Excellence Deliverables

✅ Performance contract (latency targets P50/P95/P99 for all core operations)  
✅ Performance architecture (query budget, caching strategy L1/L2/L3, async-first)  
✅ Availability SLAs by feature tier (99.9% / 99.5% / 99.0%)  
✅ Resilience patterns (circuit breaker, retry, bulkhead, graceful degradation)  
✅ Disaster recovery (RPO 1h, RTO 4h, backup strategy, quarterly DR testing)  
✅ Observability (metrics, structured logging, distributed tracing)  
✅ Alerting philosophy and quality standards  
✅ Testing pyramid (unit, integration, contract, performance, security, chaos)  
✅ Deployment pipeline (CI/CD, staging gates, production rollout)  
✅ Blue-green deployment with instant rollback  
✅ Feature flag architecture  
✅ Engineering culture (code review, Definition of Done, technical debt, blameless post-mortems)  

---

*This document is the engineering excellence standard of AdoreU. Every technical decision, architecture choice, and engineering process must be held to the standards defined here.*
