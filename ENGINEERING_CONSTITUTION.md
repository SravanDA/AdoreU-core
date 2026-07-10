# ENGINEERING CONSTITUTION

**Version**: 1.0.0
**Status**: ACTIVE — Highest Priority Engineering Document
**Scope**: Every engineer and AI agent operating in this repository
**Authority**: This document supersedes all other engineering guidance when conflicts arise.

> **Binding Directive**: No code shall be written, reviewed, merged, deployed, or released in this repository without adherence to this constitution. Every engineering decision must be measurable against the principles contained herein.

---

## Table of Contents

1. [Engineering Philosophy](#01-engineering-philosophy)
2. [Engineering Principles](#02-engineering-principles)
3. [Product Engineering](#03-product-engineering)
4. [Architecture](#04-architecture)
5. [Code Quality](#05-code-quality)
6. [Code Review](#06-code-review)
7. [Testing](#07-testing)
8. [APIs](#08-apis)
9. [Database](#09-database)
10. [Performance](#10-performance)
11. [Security](#11-security)
12. [Reliability](#12-reliability)
13. [Observability](#13-observability)
14. [Documentation](#14-documentation)
15. [Git](#15-git)
16. [CI/CD](#16-cicd)
17. [UX Engineering](#17-ux-engineering)
18. [Localization Engineering](#18-localization-engineering)
19. [AI Engineering](#19-ai-engineering)
20. [Product Decision Framework](#20-product-decision-framework)
21. [Engineering Checklists](#21-engineering-checklists)
22. [Engineering Anti-Patterns](#22-engineering-anti-patterns)
23. [Engineering Guardrails](#23-engineering-guardrails)
24. [Engineering Decision Trees](#24-engineering-decision-trees)
25. [Final Engineering Constitution](#25-final-engineering-constitution)

---

## 01 Engineering Philosophy

### Purpose

Define how engineers in this repository think, decide, and operate. Philosophy is not motivation. Philosophy is the operating system for judgment when rules are insufficient.

### Principles

**P-01: Long-Term Thinking Over Short-Term Speed**

Every line of code is a liability. The cost of writing code is near zero. The cost of maintaining code compounds indefinitely. Optimize for the total cost of ownership across the lifetime of the system, not the time to first commit.

- **Why**: Code written today will be read hundreds of times, modified dozens of times, and debugged under pressure at 2 AM. The initial writing is the cheapest phase.
- **What happens if ignored**: Technical debt accrues exponentially. Teams slow down. Recruitment suffers because engineers refuse to work in unmaintainable codebases.
- **AI Instruction**: When generating code, always choose the approach that a new engineer joining the team six months from now would understand without explanation. Never optimize for fewer lines at the expense of clarity.

**P-02: Maintainability Is the Primary Feature**

No feature matters if the system cannot be maintained. Maintainability is not a quality attribute — it is the foundational quality attribute upon which all others depend.

- **Decision Framework**: If a design choice makes the system harder to understand, debug, or modify, reject it regardless of how clever, performant, or elegant it appears.
- **Measure**: Can an engineer who has never seen this code understand its purpose, modify its behavior, and verify the change in under 30 minutes?

**P-03: Customer Obsession**

Engineering exists to solve customer problems. Every technical decision must trace back to a customer outcome. If a technical decision cannot be connected to customer value, it requires explicit justification.

- **Anti-Pattern**: Building infrastructure "because we might need it." Building frameworks before the second use case exists. Optimizing systems nobody uses.
- **Checklist**: Before starting any work, answer: Who is the customer? What problem does this solve? How will we know it worked?

**P-04: Business Impact Over Technical Purity**

The purpose of software is to create business outcomes. Technical excellence is a means, not an end. A perfectly architected system that ships late delivers zero value. An imperfect system that ships on time and solves the problem delivers measurable value.

- **Tradeoff**: This does not mean write bad code. It means sequence perfection: ship a correct, maintainable solution first. Optimize and refine incrementally.
- **Edge Case**: When technical shortcuts create safety, security, or data integrity risks, technical rigor wins. Never compromise on correctness of data or security of systems.

**P-05: Systems Thinking**

Every component exists within a system. Every change to a component affects the system. Understand the system before modifying the component.

- **Rule**: Before making any change, draw the dependency graph mentally. Identify what depends on this component. Identify what this component depends on. Identify what could break.
- **AI Instruction**: Before modifying any file, identify all callers, all consumers, and all tests that exercise the code path. Never modify a function signature without updating all call sites.

**P-06: Ownership**

You build it, you run it. Every piece of code has an owner. Every incident has a responsible party. Ownership is not blame — it is accountability for quality and reliability.

- **Rule**: If you wrote it, you are responsible for its behavior in production until ownership is explicitly transferred.
- **Anti-Pattern**: Throwing code "over the wall" to an ops team. Writing code without monitoring. Deploying without understanding the rollback path.

**P-07: Engineering Ethics**

We do not ship code that harms users. We do not collect data we do not need. We do not build dark patterns. We do not sacrifice user trust for business metrics.

- **Rule**: Every feature must pass the "newspaper test" — would you be comfortable if your implementation decisions were described on the front page of a major newspaper?
- **Edge Case**: Legal compliance is a minimum bar, not a maximum bar. Just because something is legal does not make it ethical.

**P-08: Decision Making Under Uncertainty**

Most engineering decisions are made with incomplete information. Waiting for perfect information is itself a decision — and usually the wrong one.

- **Framework**: Use Type 1 / Type 2 decision classification:
  - **Type 1** (irreversible): Invest heavily in analysis. Seek broad input. Document reasoning thoroughly.
  - **Type 2** (reversible): Decide quickly. Execute. Measure. Adjust.
- **Rule**: Default to Type 2 unless the decision involves data model changes, public API contracts, security boundaries, or architecture that would require more than 2 days to reverse.

### Decision Framework

```
INPUT: Engineering decision required
│
├── Does this decision affect data integrity or security?
│   └── YES → Type 1: Full analysis, RFC, team review
│
├── Can this decision be reversed in < 2 days?
│   ├── YES → Type 2: Decide now, measure, adjust
│   └── NO → Type 1: Invest in analysis
│
├── Does this affect public-facing API contracts?
│   └── YES → Type 1: Backward compatibility analysis required
│
└── DEFAULT → Type 2: Ship, measure, iterate
```

### Checklist

- [ ] Have I identified the customer this change serves?
- [ ] Have I considered the maintenance burden this creates?
- [ ] Have I thought about this change in the context of the whole system?
- [ ] Have I considered what happens when this fails?
- [ ] Can I reverse this decision if I am wrong?
- [ ] Have I documented why I made this decision?

### Engineering Notes

The best engineers are not the ones who write the most code. They are the ones who solve the most problems with the least code. The ideal change is the one that deletes code while preserving behavior.

---

## 02 Engineering Principles

### Purpose

Establish the permanent, non-negotiable engineering principles that govern every technical decision in this repository. These principles are technology-agnostic and should remain valid regardless of programming language, framework, or infrastructure choices.

### Principles and Rules

**EP-01: Readability Over Cleverness**

- **Rule**: Code is read 10x more often than it is written. Optimize for the reader, not the writer.
- **Good**: `const isEligibleForDiscount = customer.totalOrders > 10 && customer.accountAge > 365;`
- **Bad**: `const d = c.o > 10 && c.a > 365;`
- **Why**: Clever code creates a bus factor of one. When that engineer leaves, the code becomes a mystery. Readable code is maintainable code.
- **AI Instruction**: Always use descriptive variable names, even in lambdas and short functions. Never abbreviate unless the abbreviation is a universally understood domain term.

**EP-02: Simple Over Smart**

- **Rule**: Choose the simplest solution that correctly solves the problem. Complexity is a cost, not a feature.
- **Good**: A simple `if/else` chain with three branches.
- **Bad**: A generic strategy pattern with a factory and registration system for three branches.
- **Anti-Pattern**: Premature abstraction. Building a framework for one use case. Creating extension points nobody asked for.
- **Decision Framework**: If you cannot explain the solution in one sentence, it is too complex. Simplify before shipping.

**EP-03: Explicit Over Implicit**

- **Rule**: Never rely on hidden behavior, magic strings, convention-based resolution, or implicit side effects.
- **Good**: `function calculateTax(price: number, taxRate: number): number`
- **Bad**: `function process(data: any)` — What does "process" mean? What shape is "data"? What are the side effects?
- **Why**: Implicit behavior creates invisible coupling. When implicit conventions change, dependent code breaks silently.
- **AI Instruction**: Always declare types explicitly. Never use `any` in TypeScript. Never rely on JavaScript coercion. Never use side effects in getters.

**EP-04: Composition Over Inheritance**

- **Rule**: Build systems from small, composable units. Avoid deep inheritance hierarchies.
- **Good**: Functions that take other functions as parameters. Components that compose via props/children. Modules that combine via dependency injection.
- **Bad**: Class hierarchies deeper than 2 levels. Abstract base classes with 15 protected methods. Template method patterns that require reading 4 classes to understand one flow.
- **Why**: Inheritance creates tight coupling between parent and child. Changes to the parent cascade unpredictably. Composition allows replacement of parts independently.

**EP-05: Small, Atomic Changes**

- **Rule**: Every change should do one thing. Every commit should be deployable independently. Every PR should be reviewable in under 30 minutes.
- **Metric**: If a PR touches more than 400 lines of meaningful code (excluding generated files, snapshots, or lock files), it should be split.
- **Why**: Large changes are unreviewable. Unreviewable changes hide bugs. Hidden bugs cause incidents. Incidents erode trust.
- **Anti-Pattern**: "While I'm in here..." changes. Feature branches that live for weeks. PRs that combine refactoring with new functionality.

**EP-06: Deterministic Systems**

- **Rule**: Given the same input, the system must produce the same output. Every time. Without exception.
- **Good**: Pure functions. Deterministic test ordering. Reproducible builds. Seeded random generators in tests.
- **Bad**: Tests that depend on wall clock time. Functions that produce different results based on environment variables read at runtime without explicit injection. Race conditions in concurrent code.
- **AI Instruction**: Never generate code that depends on `Date.now()` without accepting a clock/timestamp parameter for testing. Never generate code that depends on non-deterministic ordering (object key order, `Set` iteration order in older engines, etc.).

**EP-07: Backward Compatibility**

- **Rule**: Never break existing consumers without a migration path. All breaking changes require versioning, deprecation notices, and migration guides.
- **Decision Framework**:
  1. Can the change be made additively (new field, new endpoint)? → Do that.
  2. Must the old behavior be removed? → Deprecate first. Support both for at least one release cycle. Remove only after consumers migrate.
  3. Is this an internal-only interface? → Relaxed rules, but still notify all consumers before changing.
- **Edge Case**: Database schema changes are always breaking for running code. Use expand-and-contract migrations.

**EP-08: Fail Safely**

- **Rule**: When a system encounters an unexpected condition, it must fail in a way that preserves data integrity, notifies operators, and degrades gracefully.
- **Good**: Return an error response to the client. Log the error with context. Trigger an alert. Continue serving other requests.
- **Bad**: Swallow the exception silently. Crash the entire process. Corrupt data by partially completing an operation. Return a success response when the operation failed.
- **AI Instruction**: Never write empty `catch` blocks. Every `catch` must either re-throw, log with context and handle, or explicitly document why the error is safe to ignore (with a comment explaining the reasoning).

**EP-09: Design for Maintenance**

- **Rule**: Every system will be maintained by someone other than its original author. Design for that person.
- **Checklist**:
  - Can a new engineer run this locally in under 15 minutes?
  - Are all environment variables documented?
  - Are error messages actionable?
  - Is there a runbook for common failure scenarios?
  - Can the system be debugged without access to production?

**EP-10: Minimize Cognitive Load**

- **Rule**: The amount of mental effort required to understand a piece of code should be minimized. Every unnecessary indirection, abstraction, or naming inconsistency adds cognitive load.
- **Good**: Flat control flow. Co-located related code. Consistent naming patterns.
- **Bad**: Deeply nested callbacks. Business logic split across 8 files for a simple operation. Different naming conventions in different modules.
- **Metric**: If understanding a code path requires holding more than 5 concepts in working memory simultaneously, refactor to reduce.

**EP-11: Consistency Beats Preference**

- **Rule**: When multiple valid approaches exist, use the one already established in the codebase. Personal preference is subordinate to codebase consistency.
- **Good**: The codebase uses `camelCase` for variables. You use `camelCase` even though you prefer `snake_case`.
- **Bad**: Introducing a new state management pattern because you prefer it, when the codebase already uses a consistent pattern.
- **AI Instruction**: Before generating code, examine the existing codebase patterns. Match naming conventions, file organization, error handling patterns, and import styles that are already established.

**EP-12: Automation First**

- **Rule**: Any task performed more than twice should be automated. Any process that depends on human memory will eventually fail.
- **Good**: Automated linting. Automated testing. Automated deployments. Automated database migrations.
- **Bad**: Manual code formatting. Manual deployment checklists. Manual data migrations. "Remember to..." instructions in READMEs.
- **Why**: Humans are unreliable at repetitive tasks. Automation is consistent, auditable, and scalable.

**EP-13: Observability First**

- **Rule**: If you cannot observe a system's behavior in production, you cannot operate it. Every new feature must ship with logging, metrics, and tracing.
- **Checklist**: Before merging any feature:
  - [ ] Can I tell if this feature is working in production?
  - [ ] Can I tell how many users are using it?
  - [ ] Can I tell if it is causing errors?
  - [ ] Can I trace a single request through the entire system?
  - [ ] Can I measure the latency of this feature?

### Tradeoffs

| Principle | Tension With | Resolution |
|-----------|-------------|------------|
| Simple over smart | Performance | Measure first. Optimize only proven bottlenecks. |
| Small changes | Large features | Break features into incremental, shippable slices. |
| Consistency | Better patterns | Migrate the entire codebase or accept existing pattern. |
| Backward compat | Velocity | Cost of breakage always exceeds cost of compatibility. |
| Automation first | Time to automate | If task recurs > 3 times per quarter, automate it. |

### Future Scalability

These principles are language-agnostic and framework-agnostic. They apply equally to a 100-line script and a 1-million-line system. They should be re-evaluated only if the fundamental nature of software development changes (e.g., AI writes and maintains all code autonomously).

---

## 03 Product Engineering

### Purpose

Define how business problems are translated into software solutions. Engineering without product thinking produces technically excellent software that nobody uses.

### Principles

**PE-01: Jobs To Be Done (JTBD)**

Every feature exists because a customer has a job they need to accomplish. The job is not "use our software." The job is the real-world outcome the customer needs.

- **Rule**: Before writing any code, articulate the JTBD in this format: "When [situation], I want to [motivation], so I can [expected outcome]."
- **Good**: "When a salon owner is closing for the day, they want to see a summary of revenue and appointments, so they can understand business performance without manual calculation."
- **Bad**: "We need a dashboard."
- **AI Instruction**: When asked to build a feature, always ask for or infer the JTBD before designing the solution.

**PE-02: Capability Thinking**

Build capabilities, not features. A capability is a reusable building block that can serve multiple features. A feature is a specific user-facing behavior that composes capabilities.

- **Good**: Build an "appointment scheduling capability" that handles time slots, conflicts, and notifications. Use it for customer booking, staff scheduling, and resource management.
- **Bad**: Build three separate scheduling implementations for three different features.
- **Decision Framework**: If two features need 70% of the same logic, extract the shared capability. Below 70%, the duplication cost is lower than the abstraction cost.

**PE-03: Product Architecture**

Product architecture is the mapping between business concepts and technical modules. Misalignment between product architecture and technical architecture creates friction.

- **Rule**: Module boundaries should align with business domain boundaries. A change to the "billing" product feature should require changes only in the "billing" technical module.
- **Anti-Pattern**: Shotgun surgery — a single product change requires modifications across 15 files in 8 different modules.

**PE-04: Metrics-Driven Development**

Every feature must define success metrics before development begins. If you cannot measure success, you cannot know if the feature is working.

- **Rule**: Every feature ticket must include:
  - Primary metric (the number that must improve)
  - Counter metric (the number that must not degrade)
  - Measurement method (how will we track this?)
  - Success threshold (what number constitutes success?)
  - Evaluation timeline (when will we evaluate?)

**PE-05: Feature Lifecycle**

Every feature goes through: Proposal → Validation → Build → Launch → Measure → Iterate or Sunset.

- **Rule**: Features without usage after 90 days of launch should be reviewed for removal.
- **Rule**: Dead code from removed features must be deleted, not commented out.
- **Anti-Pattern**: Feature flags that stay on forever. Features nobody measures. Code paths nobody exercises.

### Decision Framework

```
INPUT: Feature request
│
├── Can you articulate the JTBD?
│   ├── NO → Go back. Clarify with stakeholders.
│   └── YES ↓
│
├── Does this align with existing capabilities?
│   ├── YES → Extend the capability
│   └── NO → Is this a new capability or a one-off?
│       ├── NEW CAPABILITY → Design for reuse
│       └── ONE-OFF → Build simply, flag for review
│
├── Have success metrics been defined?
│   ├── NO → Define them before proceeding
│   └── YES ↓
│
└── Can this be built incrementally?
    ├── YES → Define the smallest shippable slice
    └── NO → Re-scope until it can be
```

### Checklist

- [ ] JTBD is articulated and validated
- [ ] Success metrics are defined with thresholds
- [ ] Feature aligns with or extends existing capabilities
- [ ] Smallest shippable increment is identified
- [ ] Rollback plan exists
- [ ] Feature flag is in place for progressive rollout

---

## 04 Architecture

### Purpose

Define the structural rules for how this system is organized, how dependencies flow, and how the system evolves over time.

### Principles

**A-01: The Dependency Rule**

Dependencies must point inward. The domain layer knows nothing about the infrastructure layer. The infrastructure layer depends on the domain layer. Never the reverse.

```
┌─────────────────────────────────────┐
│         Infrastructure              │
│  (DB, HTTP, External Services)      │
│    ┌─────────────────────────┐      │
│    │     Application         │      │
│    │  (Use Cases, Workflows) │      │
│    │    ┌───────────────┐    │      │
│    │    │    Domain      │    │      │
│    │    │ (Entities,     │    │      │
│    │    │  Value Objects, │    │      │
│    │    │  Domain Events) │    │      │
│    │    └───────────────┘    │      │
│    └─────────────────────────┘      │
└─────────────────────────────────────┘
```

- **Rule**: The domain layer must be testable without any database, HTTP server, or external service running.
- **Good**: Domain logic operates on plain objects. Repository interfaces are defined in the domain. Implementations live in infrastructure.
- **Bad**: Domain entities importing Prisma types. Business rules checking `req.headers`. Domain logic calling `fetch()`.
- **AI Instruction**: When generating domain logic, never import from database clients, HTTP frameworks, or external service SDKs. Always define interfaces in the domain layer and implement them in the infrastructure layer.

**A-02: Bounded Contexts**

Divide the system along business domain boundaries. Each bounded context owns its data, its terminology, and its invariants.

- **Rule**: A bounded context must not directly access another context's database tables. Communication between contexts happens through well-defined interfaces (APIs, events, or shared kernel).
- **Good**: The "Booking" context and the "Billing" context communicate through a `BookingCompleted` event. Each context has its own models.
- **Bad**: The "Billing" module directly queries the `appointments` table owned by the "Booking" module.
- **Edge Case**: Small systems may start with a single bounded context. Split only when the cost of coupling exceeds the cost of the boundary.

**A-03: Modular Monolith First**

Start with a well-structured monolith. Extract services only when there is a proven scaling or organizational need.

- **Decision Framework**:

| Condition | Architecture |
|-----------|-------------|
| Team < 10 engineers | Modular monolith |
| Single deployment cadence | Modular monolith |
| Different scaling requirements per module | Consider extraction |
| Independent release cycles required | Consider extraction |
| Different technology requirements | Consider extraction |

- **Rule**: The cost of distributed systems (network partitions, eventual consistency, distributed tracing, operational complexity) must be justified by a concrete scaling or organizational requirement.
- **Anti-Pattern**: Starting with microservices because "Netflix does it." Netflix has thousands of engineers. Your team has five.

**A-04: Clean Architecture**

Separate concerns into layers. Each layer has a single responsibility. Changes in outer layers never affect inner layers.

- **Layers** (from inside out):
  1. **Domain**: Entities, value objects, domain events, repository interfaces
  2. **Application**: Use cases, application services, DTOs, command/query handlers
  3. **Infrastructure**: Database implementations, HTTP controllers, external API clients, message queue consumers
  4. **Presentation**: UI components, API response formatting

- **Rule**: Import direction must always be from outer to inner. Never from inner to outer.

**A-05: Event-Driven Architecture (When Warranted)**

Use events for cross-boundary communication. Use synchronous calls within a bounded context.

- **Good**: `BookingCreated` event triggers billing calculation, notification sending, and analytics recording independently.
- **Bad**: The booking creation endpoint synchronously calls billing, notification, and analytics services before responding to the user.
- **When to Use Events**:
  - When the producer does not need the result of the consumer's processing
  - When multiple consumers need to react to the same change
  - When temporal decoupling is acceptable
- **When NOT to Use Events**:
  - When the producer needs an immediate response
  - When strong consistency is required
  - When the added complexity of event infrastructure is not justified

**A-06: CQRS (When Warranted)**

Separate read models from write models only when read and write patterns are fundamentally different.

- **When to Use**: Read-heavy workloads that need denormalized views. Complex write models with many invariants. When read performance cannot be achieved with the write model's schema.
- **When NOT to Use**: Simple CRUD operations. When read and write patterns are similar. When the team is small and the added complexity is not justified.
- **Rule**: CQRS adds complexity. Start without it. Add it for specific bounded contexts that demonstrate the need.

**A-07: Event Sourcing (Rarely)**

Store state changes as an append-only log of events instead of mutable state. Use only when audibility, temporal queries, or complex state reconstruction is a core business requirement.

- **When to Use**: Financial transactions. Audit trails required by regulation. Systems where "what happened and when" is as important as "what is the current state."
- **When NOT to Use**: Standard CRUD operations. Systems where current state is the only concern. Teams without event sourcing operational experience.
- **Rule**: Event sourcing is a powerful pattern with high operational cost. It is not the default. The default is simple state storage.

### Service Boundaries Decision Framework

```
INPUT: Should this be a separate service?
│
├── Does it have a fundamentally different scaling profile?
│   └── YES → Consider separate service
│
├── Does it need an independent release cycle?
│   └── YES → Consider separate service
│
├── Does it use a fundamentally different technology?
│   └── YES → Consider separate service
│
├── Is a separate team responsible for it?
│   └── YES → Consider separate service
│
└── NONE OF THE ABOVE → Keep it in the monolith
```

### Tradeoffs

| Pattern | Benefit | Cost |
|---------|---------|------|
| Modular Monolith | Simplicity, consistency | Cannot scale modules independently |
| Microservices | Independent scaling, deployment | Network complexity, eventual consistency |
| Event-Driven | Loose coupling, extensibility | Debugging difficulty, eventual consistency |
| CQRS | Optimized reads/writes | Two models to maintain |
| Event Sourcing | Full audit trail, temporal queries | Complex projections, storage growth |

---

## 05 Code Quality

### Purpose

Define the concrete standards for how code is written, organized, and maintained in this repository.

### Naming

**Rules**:

1. **Names must reveal intent.** A name should tell you why something exists, what it does, and how it is used.
   - Good: `calculateMonthlyRevenue`, `isAppointmentConflicting`, `MAX_RETRY_ATTEMPTS`
   - Bad: `calc`, `check`, `MAX`, `data`, `info`, `temp`, `result`

2. **Use domain terminology.** Names should come from the business domain, not from implementation details.
   - Good: `BookingService`, `appointmentSlot`, `staffAvailability`
   - Bad: `DataHandler`, `itemObj`, `entityProcessor`

3. **Boolean names must read as questions.**
   - Good: `isActive`, `hasPermission`, `canReschedule`, `shouldNotify`
   - Bad: `active`, `permission`, `reschedule`, `notify`

4. **Collections must be plural.**
   - Good: `appointments`, `staffMembers`, `services`
   - Bad: `appointmentList`, `staffMemberArray`, `serviceData`

5. **Functions must be verbs. Classes must be nouns. Constants must be SCREAMING_SNAKE_CASE.**
   - Good: `fetchCustomer()`, `class AppointmentScheduler`, `MAX_BOOKING_WINDOW_DAYS`
   - Bad: `customer()`, `class Schedule`, `maxDays`

6. **Avoid Hungarian notation, type prefixes, and encoding.**
   - Good: `appointments`, `count`, `name`
   - Bad: `arrAppointments`, `iCount`, `strName`

**AI Instruction**: When generating code, always prefer long, descriptive names over short, ambiguous ones. Never generate single-letter variable names except for `i`, `j`, `k` in trivial loop counters, or `_` for intentionally unused values.

### Functions

**Rules**:

1. **Functions should do one thing.** If the function name contains "and," it does too much.
   - Good: `validateBookingRequest()`, `createBooking()`, `sendBookingConfirmation()`
   - Bad: `validateAndCreateBookingAndSendConfirmation()`

2. **Functions should be short.** Aim for under 20 lines. If a function exceeds 40 lines, split it.

3. **Functions should have few parameters.** Ideal: 0-2. Acceptable: 3. More than 3: use an options object.
   - Good: `createBooking({ customerId, serviceId, startTime, staffId })`
   - Bad: `createBooking(customerId, serviceId, startTime, staffId, notes, source, couponCode)`

4. **Functions should not have side effects unless the name declares it.**
   - Good: `saveCustomer()` — name declares a side effect
   - Bad: `getCustomer()` that also updates the last-accessed timestamp

5. **Prefer pure functions.** Given the same inputs, return the same outputs with no side effects.
   - Good: `function calculatePrice(basePrice, discountPercent) { return basePrice * (1 - discountPercent / 100); }`
   - Bad: `function calculatePrice() { return this.basePrice * (1 - this.discountPercent / 100); }`

6. **Return early.** Eliminate nesting by handling error cases first.

```typescript
// GOOD: Return early
function processBooking(booking: Booking) {
  if (!booking) throw new Error('Booking is required');
  if (booking.isCancelled) return null;
  if (!booking.isConfirmed) return pendingResponse(booking);
  return confirmedResponse(booking);
}

// BAD: Deep nesting
function processBooking(booking: Booking) {
  if (booking) {
    if (!booking.isCancelled) {
      if (booking.isConfirmed) {
        return confirmedResponse(booking);
      } else {
        return pendingResponse(booking);
      }
    } else {
      return null;
    }
  } else {
    throw new Error('Booking is required');
  }
}
```

### Files and Folders

**Rules**:

1. **One concept per file.** A file should contain one component, one service, one utility, or one type definition.
2. **File names must match the primary export.** `BookingService.ts` exports `BookingService`.
3. **Co-locate related code.** Tests live next to the code they test. Styles live next to the component they style. Types live next to the code they describe.
4. **Folder structure should mirror domain structure**, not technical layers (for feature modules).
   - Good: `src/features/booking/`, `src/features/billing/`, `src/features/staff/`
   - Bad: `src/controllers/`, `src/services/`, `src/models/` (for a large application)
5. **Barrel files (`index.ts`) should be used for public module APIs only.** Do not re-export everything. Export only the public interface.

### Comments and Documentation

**Rules**:

1. **Code should be self-documenting.** If you need a comment to explain what the code does, rename the variable or refactor the function.
2. **Comments explain WHY, not WHAT.** The code says what. The comment says why.
   - Good: `// Business rule: Customers with > 10 visits get loyalty discount per agreement with marketing (2024-Q3)`
   - Bad: `// Add 10% discount`
3. **TODO comments must include a ticket reference.**
   - Good: `// TODO(BOOK-1234): Implement retry logic for payment failures`
   - Bad: `// TODO: fix later`
4. **JSDoc on all public APIs.** Every exported function, type, and class must have JSDoc documenting its purpose, parameters, return value, and thrown errors.
5. **Delete commented-out code.** Version control preserves history. Commented-out code is confusion, not documentation.

### Refactoring

**Rules**:

1. **Refactoring is a continuous practice, not a scheduled event.** Apply the Boy Scout Rule: leave the code cleaner than you found it.
2. **Separate refactoring from behavior changes.** A refactoring PR must not change behavior. A behavior change PR must not refactor.
3. **Use Martin Fowler's catalog of refactorings.** Name the refactoring in the PR description. Example: "Extract Method: Split `processPayment` into `validatePayment` and `executePayment`."
4. **Refactoring requires test coverage.** Never refactor code that lacks tests. Write tests first, then refactor.

### Technical Debt

**Rules**:

1. **Technical debt must be tracked explicitly.** Create tickets for known debt. Tag them. Prioritize them alongside feature work.
2. **Allocate 20% of engineering capacity to debt reduction.** This is not optional. This is the compound interest payment on accumulated debt.
3. **Distinguish deliberate debt from accidental debt.**
   - Deliberate: "We chose to skip the abstraction layer to ship by the deadline. Ticket DEBT-123 tracks the cleanup."
   - Accidental: Code that drifted into poor quality without anyone noticing.
4. **Never add debt without documenting the reason and the cleanup plan.**

---

## 06 Code Review

### Purpose

Define the responsibilities, standards, and processes for code review. Code review is not a gatekeeping ceremony. Code review is the primary mechanism for maintaining code quality, sharing knowledge, and preventing defects.

### Reviewer Responsibilities

1. **Review for correctness first, style second.** Does the code do what it claims to do? Are there edge cases that are not handled? Are there race conditions? Are there security vulnerabilities?
2. **Review for design.** Is the code in the right place? Does it follow the established architecture? Does it introduce unnecessary coupling?
3. **Review for maintainability.** Can the next engineer understand this? Are the names clear? Is the logic straightforward? Are the tests sufficient?
4. **Be constructive, not destructive.** Prefix optional suggestions with "Nit:" or "Optional:". Frame feedback as questions when uncertain: "Could this lead to X issue?" instead of "This is wrong."
5. **Provide reasoning.** Never say "change this." Say "change this because [reason]." Every piece of feedback must include a "because."
6. **Respond within 4 business hours.** Code review is a blocking activity. Delayed reviews block the team.
7. **Review the entire change, not just the diff.** Understand the context. Read the linked ticket. Run the code if needed.

### Author Responsibilities

1. **Self-review before requesting review.** Read every line of your own diff. Remove debug code, commented-out code, and leftover experiments.
2. **Write a clear PR description.** Include:
   - What changed and why
   - How to test it
   - Screenshots/recordings for UI changes
   - Risk assessment (what could go wrong)
   - Link to the ticket/issue
3. **Keep PRs small.** Under 400 lines of meaningful code. If larger, explain why it cannot be split.
4. **Respond to all review comments.** Every comment must be resolved — either with a code change or an explanation of why the current approach is correct.
5. **Do not take feedback personally.** The review is about the code, not about you.

### Review Checklist

- [ ] Does the code compile and pass all tests?
- [ ] Does the code solve the stated problem?
- [ ] Are there edge cases that are not handled?
- [ ] Are error cases handled appropriately?
- [ ] Is the code consistent with the existing codebase patterns?
- [ ] Are new dependencies justified and evaluated for security?
- [ ] Is the change backward compatible?
- [ ] Are there adequate tests for the new behavior?
- [ ] Is the PR description clear and complete?
- [ ] Are there any security implications?
- [ ] Is observability maintained (logging, metrics)?

### Approval Criteria

- All automated checks pass (lint, tests, type checks, security scans)
- All review comments are resolved
- At least one approving review from a code owner
- No unresolved security concerns
- PR description is complete

### Rejection Criteria

- Introduces known bugs or regressions
- Missing tests for new behavior
- Violates architecture boundaries (dependency rule violations)
- Introduces security vulnerabilities
- PR is too large to review effectively without justification
- Missing observability for new features

### Anti-Patterns

| Anti-Pattern | Problem | Solution |
|-------------|---------|----------|
| Rubber-stamping | Approving without reading | Hold reviewers accountable for bugs in reviewed code |
| Nitpick wars | Blocking PRs on style | Automate style with linters. Focus reviews on logic. |
| Review hoarding | One person reviews everything | Distribute review load. Use CODEOWNERS rotation. |
| Ghost PRs | PRs that sit for days | Set SLA: first review within 4 hours |
| Mega PRs | PRs with 2000+ lines | Reject and require splitting |

---

## 07 Testing

### Purpose

Define the testing philosophy, strategy, and standards for this repository. Tests are not a checkbox. Tests are the specification of system behavior. Tests are the safety net that enables refactoring. Tests are the documentation that never goes stale.

### Testing Philosophy

1. **Tests exist to prevent regressions.** Every test must protect against a specific failure mode.
2. **Tests are first-class code.** They deserve the same quality, naming, and refactoring attention as production code.
3. **Tests must be deterministic.** A flaky test is worse than no test. It erodes trust in the entire test suite.
4. **Tests must be fast.** Slow tests are not run frequently. Tests not run frequently do not catch bugs.
5. **Test behavior, not implementation.** Tests should verify what the code does, not how it does it. Refactoring should not break tests.

### Testing Pyramid

```
            ┌───────┐
            │  E2E  │  Few (5-10%)
            │ Tests │  Slow, expensive, critical paths only
          ┌─┴───────┴─┐
          │Integration │  Moderate (15-25%)
          │   Tests    │  Module boundaries, API contracts
        ┌─┴───────────┴─┐
        │   Unit Tests   │  Many (65-80%)
        │                │  Fast, isolated, comprehensive
        └────────────────┘
```

### Unit Tests

- **What to Test**: Pure business logic, calculations, validations, transformations, state machines.
- **How to Test**: Isolated from all external dependencies. Use dependency injection to provide test doubles.
- **Naming Convention**: `describe('ModuleName', () => { it('should [expected behavior] when [condition]') })`
- **Rules**:
  - One assertion per test (logical assertion — multiple `expect` statements for one logical assertion are fine)
  - No network calls
  - No database calls
  - No file system access
  - Run in under 100ms each

```typescript
// GOOD: Tests behavior, not implementation
describe('PriceCalculator', () => {
  it('should apply percentage discount to base price', () => {
    const result = calculatePrice({ basePrice: 100, discountPercent: 20 });
    expect(result).toBe(80);
  });

  it('should never return a negative price', () => {
    const result = calculatePrice({ basePrice: 100, discountPercent: 150 });
    expect(result).toBe(0);
  });
});

// BAD: Tests implementation details
describe('PriceCalculator', () => {
  it('should call the discount strategy', () => {
    const spy = jest.spyOn(strategy, 'apply');
    calculatePrice({ basePrice: 100, discountPercent: 20 });
    expect(spy).toHaveBeenCalledWith(100, 20);
  });
});
```

### Integration Tests

- **What to Test**: Interactions between modules. Database queries returning correct results. API endpoints returning correct responses. Third-party service integrations.
- **How to Test**: Use real databases (test containers or test databases). Use real HTTP servers. Mock only external third-party services.
- **Rules**:
  - Each test must set up its own data and clean up after itself
  - Tests must not depend on each other's state
  - Tests must not depend on ordering
  - Run in under 5 seconds each

### Contract Tests

- **What to Test**: API contracts between services. Request/response shapes. Error response formats.
- **When to Use**: When two services communicate over HTTP or events. When a public API is consumed by external clients.
- **Rule**: Contract tests should be owned by the consumer and verified by the provider.

### End-to-End Tests

- **What to Test**: Critical user journeys only. Happy path through the most important flows.
- **Rules**:
  - Limit to 10-20 critical paths
  - Do not use E2E tests for edge cases (use unit tests)
  - E2E tests must be resilient to timing issues (use proper waits, not `sleep()`)
  - E2E tests must reset state before each run

### Performance Tests

- **What to Test**: Response time under load. Throughput under concurrent users. Database query performance under data volume.
- **Rules**:
  - Establish baselines before optimizing
  - Run performance tests against production-like data volumes
  - Set alerts for performance degradation (e.g., P95 latency increase > 20%)

### Anti-Patterns

| Anti-Pattern | Problem | Solution |
|-------------|---------|----------|
| Testing implementation | Breaks on refactoring | Test behavior and outputs |
| Excessive mocking | Tests pass but system breaks | Use integration tests for interactions |
| Flaky tests | Erodes trust | Fix immediately or delete |
| Slow test suites | Tests not run locally | Optimize, parallelize, or restructure |
| No tests for bug fixes | Same bug recurs | Every bug fix must include a regression test |
| Test duplication | Maintenance burden | Each behavior tested at one level only |

### Coverage

- **Rule**: Coverage is a useful metric for finding untested code, not a target to game.
- **Minimum**: 80% line coverage for business logic modules. 100% for critical paths (payments, auth, data mutations).
- **Anti-Pattern**: Writing tests that exercise code without asserting meaningful behavior just to increase coverage numbers.

### AI Instruction

When generating code, always generate corresponding tests. When generating a function, generate at least: one happy path test, one error/edge case test, and one boundary condition test. Use the testing patterns established in the existing test suite.

---

## 08 APIs

### Purpose

Define the standards for designing, implementing, versioning, and maintaining APIs. APIs are contracts. Breaking an API is breaking a promise to every consumer.

### REST API Design

**Rules**:

1. **Use nouns for resources, HTTP methods for operations.**
   - Good: `GET /api/v1/appointments`, `POST /api/v1/appointments`, `PATCH /api/v1/appointments/:id`
   - Bad: `GET /api/v1/getAppointments`, `POST /api/v1/createAppointment`

2. **Use consistent pluralization.** Resources are always plural.
   - Good: `/appointments`, `/customers`, `/services`
   - Bad: `/appointment`, `/customer`, `/service`

3. **Use nested resources for relationships (one level only).**
   - Good: `/customers/:customerId/appointments`
   - Bad: `/customers/:customerId/appointments/:appointmentId/services/:serviceId/notes`

4. **Use query parameters for filtering, sorting, and pagination.**
   - Good: `GET /appointments?status=confirmed&sort=startTime&page=1&limit=20`
   - Bad: `GET /appointments/confirmed/sorted-by-start-time/page-1`

### Versioning

- **Rule**: Version all public APIs via URL path prefix: `/api/v1/`, `/api/v2/`
- **Rule**: Only create new versions for breaking changes. Additive changes (new fields, new endpoints) do not require a new version.
- **Rule**: Support the previous version for at least 6 months after a new version launches.
- **Rule**: Include a deprecation header (`Deprecation: true`, `Sunset: <date>`) on deprecated endpoints.

### Error Handling

**Rule**: Use RFC 9457 Problem Details format for all error responses.

```json
{
  "type": "https://api.example.com/errors/booking-conflict",
  "title": "Booking Conflict",
  "status": 409,
  "detail": "The requested time slot 2024-01-15T10:00 conflicts with an existing appointment for staff member 'Jane Smith'.",
  "instance": "/api/v1/appointments",
  "conflictingAppointmentId": "apt_abc123"
}
```

**HTTP Status Code Rules**:

| Code | When to Use |
|------|------------|
| 200 | Successful GET, PATCH, or PUT |
| 201 | Successful POST that creates a resource |
| 204 | Successful DELETE |
| 400 | Client sent malformed request (syntax error) |
| 401 | Authentication required or invalid credentials |
| 403 | Authenticated but not authorized |
| 404 | Resource does not exist |
| 409 | Conflict with current state |
| 422 | Validation error (semantically invalid) |
| 429 | Rate limit exceeded |
| 500 | Server error (never intentional) |

**Anti-Pattern**: Returning 200 with `{ "success": false, "error": "..." }`. This breaks every HTTP client, monitoring tool, and retry mechanism.

### Pagination

- **Rule**: Use cursor-based pagination for real-time data and large datasets.
- **Rule**: Use page-based pagination for stable, UI-friendly datasets.
- **Rule**: Always include pagination metadata in responses.

```json
{
  "data": [...],
  "pagination": {
    "total": 150,
    "page": 2,
    "pageSize": 20,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPreviousPage": true
  }
}
```

### Idempotency

- **Rule**: `GET`, `PUT`, `DELETE` must be idempotent by design.
- **Rule**: `POST` operations that create resources must support an `Idempotency-Key` header.
- **Rule**: The server must store the result of the first request keyed by the `Idempotency-Key` and return the cached result for subsequent requests with the same key.
- **Why**: Network retries are inevitable in distributed systems. Without idempotency, a retried payment creates a double charge. A retried booking creates a double booking.

### Validation

- **Rule**: Validate at the API boundary. Trust nothing from the client.
- **Rule**: Return all validation errors at once, not one at a time.
- **Rule**: Validation error responses must identify the field, the constraint, and a human-readable message.

```json
{
  "type": "https://api.example.com/errors/validation",
  "title": "Validation Error",
  "status": 422,
  "errors": [
    { "field": "startTime", "constraint": "future_date", "message": "Start time must be in the future" },
    { "field": "serviceId", "constraint": "exists", "message": "Service with ID 'svc_xyz' does not exist" }
  ]
}
```

### Rate Limiting

- **Rule**: Every public API must have rate limiting.
- **Rule**: Return `429 Too Many Requests` with `Retry-After` header.
- **Rule**: Rate limits must be documented in API documentation.
- **Rule**: Use sliding window algorithm for rate limiting. Fixed windows cause thundering herd at window boundaries.

### Backward Compatibility

- **Rule**: Adding a new field to a response → NOT breaking
- **Rule**: Adding a new optional field to a request → NOT breaking
- **Rule**: Adding a new endpoint → NOT breaking
- **Rule**: Removing a field from a response → BREAKING
- **Rule**: Making an optional field required → BREAKING
- **Rule**: Changing a field type → BREAKING
- **Rule**: Renaming a field → BREAKING
- **Rule**: Changing error response format → BREAKING
- **Rule**: Removing an endpoint → BREAKING

### AI Instruction

When generating API endpoints, always include: input validation, proper error responses with RFC 9457 format, appropriate HTTP status codes, pagination for list endpoints, and rate limiting considerations. Never generate an endpoint without error handling.

---

## 09 Database

### Purpose

Define the standards for schema design, query patterns, migrations, and database operations. The database is the most critical and hardest-to-change component of any system. Mistakes here have the longest-lasting consequences.

### Schema Design

**Rules**:

1. **Every table must have a primary key.** Prefer UUIDs (`cuid()` or `uuid()`) over auto-incrementing integers for distributed-system readiness.
2. **Every table must have `createdAt` and `updatedAt` timestamps.** These are non-negotiable for debugging, auditing, and data lifecycle management.
3. **Use foreign keys to enforce referential integrity.** Do not rely on application code alone.
4. **Use enums for fixed sets of values.** Use lookup tables for dynamic sets. The distinction: if adding a value requires a code change, use an enum. If adding a value is a data operation, use a lookup table.
5. **Never store derived data without a compelling performance reason.** Store the source data. Calculate the derived data. If performance requires caching derived data, use materialized views or explicit cache tables with clear invalidation strategies.
6. **Column names must be `snake_case` in the database, `camelCase` in application code.** Use the ORM's mapping to translate.

### Indexes

**Rules**:

1. **Index every foreign key column.** This is mandatory for join performance.
2. **Index columns used in `WHERE`, `JOIN`, and `ORDER BY` clauses of frequent queries.**
3. **Use composite indexes for queries that filter on multiple columns.** Order columns by selectivity (most selective first).
4. **Monitor index usage.** Unused indexes waste storage and slow writes. Review `pg_stat_user_indexes` quarterly.
5. **Never create an index without measuring the query it optimizes.** Use `EXPLAIN ANALYZE` before and after.

### Transactions

**Rules**:

1. **Keep transactions as short as possible.** Long transactions hold locks and block other operations.
2. **Never perform external calls (HTTP, queues, email) inside a database transaction.** If the external call hangs, the transaction holds locks indefinitely.
3. **Use the appropriate isolation level.** Default to `READ COMMITTED`. Use `SERIALIZABLE` only for operations requiring absolute consistency (e.g., financial calculations).
4. **Handle deadlocks gracefully.** Implement retry logic with exponential backoff for deadlock-prone operations.

### Migrations

**Rules**:

1. **Migrations are forward-only.** Every migration must be reversible, but rollbacks should be accomplished through new forward migrations.
2. **Migrations must be backward compatible with running application code.**
   - **Expand-Contract Pattern**:
     1. **Expand**: Add new column/table. Deploy code that writes to both old and new.
     2. **Migrate**: Backfill data from old to new.
     3. **Contract**: Deploy code that reads from new. Remove old column/table.
3. **Never rename a column in a single migration.** Add the new column, backfill, update code to use new column, then drop old column.
4. **Never drop a table or column without confirming it is unused in all deployed versions.**
5. **Test migrations against production-volume data.** A migration that runs in 100ms on 1000 rows may take 4 hours on 10 million rows.

### Normalization and Denormalization

- **Rule**: Normalize to Third Normal Form (3NF) by default.
- **Rule**: Denormalize only when you have measured a performance problem and normalization is the cause.
- **Rule**: When denormalizing, document which queries it optimizes and which data consistency mechanisms are in place (triggers, application-level sync, event-driven sync).

### Performance

**Rules**:

1. **Use `EXPLAIN ANALYZE` before optimizing any query.** Never guess. Always measure.
2. **Avoid `SELECT *`.** Select only the columns you need. This matters for wide tables and network overhead.
3. **Avoid N+1 queries.** Use eager loading, joins, or batch queries.
4. **Use connection pooling.** Creating connections is expensive. Use PgBouncer or built-in ORM pooling.
5. **Paginate all list queries.** Never return unbounded result sets.
6. **Set statement timeouts for all application queries.** A runaway query should not take down the database.

### Anti-Patterns

| Anti-Pattern | Problem | Solution |
|-------------|---------|----------|
| No foreign keys | Data integrity violations | Always use foreign keys |
| Over-indexing | Slow writes, wasted storage | Index only what queries need |
| Storing JSON blobs | Cannot query, validate, or index | Use proper columns for queryable data |
| No migrations | Schema drift between environments | All schema changes through migrations |
| Business logic in SQL | Untestable, hidden behavior | Keep business logic in application layer |
| Missing timestamps | Cannot debug or audit | `createdAt` and `updatedAt` on every table |

---

## 10 Performance

### Purpose

Define the approach to performance engineering. Performance is not an afterthought. Performance is a feature that must be designed, measured, and maintained.

### Principles

**PERF-01: Measure Before Optimizing**

- **Rule**: Never optimize without a measurement showing a problem. Premature optimization is the root of most unnecessary complexity.
- **Process**:
  1. Establish a performance baseline
  2. Define the performance budget (target latency, throughput)
  3. Identify the bottleneck through profiling
  4. Optimize the bottleneck
  5. Measure again to verify improvement
  6. Document the optimization and the before/after numbers

**PERF-02: Optimize the Right Layer**

- **Decision Framework**:

```
Performance problem identified
│
├── Is it a database query? (Most common)
│   ├── Check for missing indexes
│   ├── Check for N+1 queries
│   ├── Check for unnecessary columns (SELECT *)
│   └── Check for missing pagination
│
├── Is it a network/API call?
│   ├── Can results be cached?
│   ├── Can calls be batched?
│   └── Can calls be made in parallel?
│
├── Is it rendering/UI?
│   ├── Check for unnecessary re-renders
│   ├── Check for large bundle sizes
│   └── Check for unoptimized images/assets
│
├── Is it CPU-bound?
│   ├── Profile the code to find hot spots
│   ├── Consider algorithmic improvements (O(n²) → O(n log n))
│   └── Consider offloading to background processing
│
└── Is it memory?
    ├── Check for memory leaks
    ├── Check for unbounded caches
    └── Check for loading entire datasets into memory
```

### Latency Budgets

| Operation | Target | Maximum |
|-----------|--------|---------|
| API response (P50) | < 100ms | < 200ms |
| API response (P95) | < 300ms | < 500ms |
| API response (P99) | < 500ms | < 1000ms |
| Database query | < 50ms | < 200ms |
| Page load (initial) | < 2s | < 3s |
| Page load (subsequent) | < 500ms | < 1s |
| Search results | < 200ms | < 500ms |

### Caching

**Rules**:

1. **Cache only when you have measured that caching is needed.** Caching adds complexity (invalidation, stale data, memory pressure).
2. **Every cache must have a TTL (Time To Live).** No infinite caches.
3. **Every cache must have an invalidation strategy.** Document what invalidates the cache and how.
4. **Use the nearest cache first.**

```
Request → Browser Cache → CDN → Application Cache → Database Cache → Database
```

5. **Cache key must include all variables that affect the cached value.**
   - Good: `booking:list:salon_123:status_confirmed:page_1`
   - Bad: `bookings` (does not differentiate by salon, status, or page)

### Anti-Patterns

| Anti-Pattern | Problem | Solution |
|-------------|---------|----------|
| Premature optimization | Added complexity without proven need | Measure first |
| Caching everything | Memory pressure, stale data | Cache hot paths only |
| Missing cache invalidation | Users see stale data | Every cache needs invalidation |
| N+1 queries | Database overwhelmed | Use eager loading or batch queries |
| Loading full datasets | Memory exhaustion | Paginate and stream |
| Synchronous heavy work | Blocked request threads | Move to background jobs |

---

## 11 Security

### Purpose

Define the security principles, practices, and requirements for this repository. Security is not a feature. Security is a constraint that applies to every feature.

### Principles

**SEC-01: Secure by Default**

- **Rule**: The default behavior of every system must be secure. Insecurity requires explicit opt-in, not the other way around.
- **Good**: Authentication required for all endpoints by default. Routes must explicitly declare `public: true` to be unauthenticated.
- **Bad**: All endpoints are public by default. Authentication must be added to each endpoint manually.

**SEC-02: Principle of Least Privilege**

- **Rule**: Every user, service, and process must have the minimum permissions necessary to perform its function. Nothing more.
- **Good**: A service that reads bookings has read-only access to the bookings table.
- **Bad**: A service that reads bookings has full admin access to the entire database.

**SEC-03: Defense in Depth**

- **Rule**: Security must be enforced at every layer. A failure in one layer must not compromise the entire system.
- **Layers**: Network → API Gateway → Application (middleware) → Business Logic → Data Access → Database

**SEC-04: Never Trust Input**

- **Rule**: All input from users, APIs, events, files, and environment variables must be validated, sanitized, and escaped before use.
- **This applies to**:
  - HTTP request bodies, query parameters, headers
  - URL parameters
  - File uploads (name, content, size, type)
  - Webhook payloads
  - Environment variables (validate at startup)
  - Data from other internal services (they might be compromised)

### OWASP Top 10 Mitigations

| Risk | Prevention |
|------|-----------|
| **Broken Access Control** | Enforce authorization at the business logic layer, not just the API layer. Test authorization for every endpoint. Default deny. |
| **Security Misconfiguration** | Automate configuration. Use environment-specific configs. Disable debug modes in production. Remove default credentials. |
| **Software Supply Chain** | Pin dependencies. Audit weekly. Use lockfiles. Verify checksums. Monitor for CVEs. |
| **Cryptographic Failures** | Use TLS everywhere. Hash passwords with bcrypt/argon2. Never store plaintext secrets. Use AES-256 for encryption at rest. |
| **Injection** | Use parameterized queries (never string concatenation for SQL). Use ORM for database access. Escape user input in templates. |
| **Insecure Design** | Threat model during design phase. Review architecture for security before implementation. |
| **Authentication Failures** | Use proven libraries (next-auth, passport). Implement rate limiting on login. Require MFA for admin accounts. |
| **Data Integrity Failures** | Sign and verify all data in transit between services. Validate software updates. |
| **Logging Failures** | Log all authentication events, access control failures, and data mutations. Never log secrets, passwords, or PII. |
| **Mishandling Exceptions** | Never expose stack traces to clients. Log full details server-side. Return generic error messages to clients. |

### Secrets Management

**Rules**:

1. **Never commit secrets to version control.** Not even in "test" files or "example" configs.
2. **Use environment variables or secret managers (e.g., Vault, AWS Secrets Manager).** Never hardcode secrets.
3. **Rotate secrets regularly.** Automate rotation where possible.
4. **Different secrets for each environment.** Production, staging, and development must use different credentials.
5. **Audit secret access.** Log who accessed which secret and when.

### Threat Modeling

- **Rule**: Every new feature that handles user data, authentication, or money must undergo threat modeling before implementation.
- **Process**: Use STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege).
- **Output**: For each threat identified, document: the threat, the mitigation, and the residual risk.

### AI Instruction

When generating code: never hardcode API keys, database credentials, or tokens. Always use environment variables. Always use parameterized queries. Always validate and sanitize input. Always escape output. Never log sensitive data (passwords, tokens, PII).

---

## 12 Reliability

### Purpose

Define how the system is designed, operated, and recovered to maximize uptime and minimize impact of failures. Reliability is not the absence of failures. Reliability is the ability to handle failures gracefully.

### SRE Principles

**REL-01: Embrace Risk (Error Budgets)**

- **Rule**: 100% reliability is the wrong target. Define an error budget that balances reliability with development velocity.
- **Formula**: Error Budget = 1 - SLO. If SLO is 99.9%, error budget is 0.1% (about 43 minutes per month).
- **Rule**: When error budget is exhausted, freeze feature releases and focus exclusively on reliability.

**REL-02: SLIs, SLOs, and SLAs**

| Concept | Definition | Example |
|---------|-----------|---------|
| **SLI** (Service Level Indicator) | The metric being measured | Request success rate, P95 latency |
| **SLO** (Service Level Objective) | The target for the SLI | 99.9% success rate, P95 < 300ms |
| **SLA** (Service Level Agreement) | The contractual commitment | 99.5% uptime with financial penalties |

- **Rule**: SLOs must be stricter than SLAs. The gap between SLO and SLA is the safety margin.
- **Rule**: Start with these SLIs: availability, latency (P50, P95, P99), and error rate.

**REL-03: Design for Failure**

- **Rule**: Every external dependency will fail. Design every integration with the assumption that the dependency is down.
- **Patterns**:
  - **Circuit Breaker**: Stop calling a failing service to prevent cascade failures. After a cooldown, test with a single request.
  - **Retry with Backoff**: Retry transient failures with exponential backoff and jitter.
  - **Timeout**: Every external call must have a timeout. No infinite waits.
  - **Fallback**: Define degraded behavior when a dependency is unavailable.
  - **Bulkhead**: Isolate failures to prevent one failing component from taking down the entire system.

### Incident Response

**Process**:

1. **Detect**: Automated alerting detects the issue.
2. **Triage**: Determine severity (Sev 1-4).
3. **Mitigate**: Restore service first. Root cause analysis later.
4. **Communicate**: Update status page. Notify affected customers.
5. **Resolve**: Fix the root cause.
6. **Postmortem**: Blameless retrospective within 72 hours.

**Severity Levels**:

| Severity | Definition | Response Time | Example |
|----------|-----------|---------------|---------|
| Sev 1 | Service is down for all users | Immediate (< 5 min) | Production database is unreachable |
| Sev 2 | Major feature is degraded | < 30 min | Booking creation fails for 50% of requests |
| Sev 3 | Minor feature is degraded | < 4 hours | Email notifications are delayed |
| Sev 4 | Cosmetic or non-urgent issue | Next business day | Dashboard chart displays incorrectly |

### Rollback

**Rules**:

1. **Every deployment must be rollback-ready.** If a deployment cannot be rolled back in under 5 minutes, it is not ready to deploy.
2. **Database migrations must support rollback.** Forward-only migrations must be backward compatible with the previous application version.
3. **Test rollback procedures regularly.** A rollback that has never been tested is not a rollback. It is a hope.

### Recovery

- **Rule**: Define Recovery Time Objective (RTO) and Recovery Point Objective (RPO) for the system.
  - **RTO**: Maximum acceptable time to restore service. Target: < 1 hour for critical systems.
  - **RPO**: Maximum acceptable data loss. Target: 0 for transactional data, < 1 hour for analytical data.
- **Rule**: Back up data automatically. Test restores monthly. An untested backup is not a backup.

### Chaos Engineering

- **Rule**: Regularly and intentionally inject failures in non-production environments to verify system resilience.
- **Start Simple**: Kill a single instance. Inject latency into a dependency. Simulate a database failover.
- **Graduate**: Network partitions. Regional failovers. Cascading failures.

---

## 13 Observability

### Purpose

Define how the system's internal state is made visible through external outputs. Observability is not monitoring. Monitoring tells you when something is wrong. Observability tells you why.

### Three Pillars

**OBS-01: Structured Logging**

- **Rule**: All logs must be structured (JSON). Unstructured text logs are unsearchable at scale.
- **Rule**: Every log entry must include: `timestamp`, `level`, `message`, `requestId` (correlation ID), `service`, and relevant context fields.
- **Rule**: Use consistent log levels:
  - `ERROR`: Something failed and requires attention
  - `WARN`: Something unexpected happened but was handled
  - `INFO`: Significant business events (user created, payment processed)
  - `DEBUG`: Detailed diagnostic information (disabled in production)

```json
{
  "timestamp": "2024-01-15T10:30:45.123Z",
  "level": "ERROR",
  "message": "Payment processing failed",
  "requestId": "req_abc123",
  "service": "billing",
  "customerId": "cust_xyz",
  "paymentId": "pay_456",
  "error": "Gateway timeout",
  "retryCount": 3
}
```

- **Anti-Patterns**:
  - Logging PII (personally identifiable information)
  - Logging secrets or tokens
  - Logging inside tight loops (performance impact)
  - Using `console.log` in production code

**OBS-02: Distributed Tracing**

- **Rule**: Every request must carry a correlation ID (trace ID) from entry to exit, across all service boundaries.
- **Rule**: Instrument all external calls (database, HTTP, queue) with span data (operation name, duration, status).
- **Why**: In a distributed or async system, understanding the path of a single request is impossible without tracing.
- **AI Instruction**: When generating API handlers or middleware, always propagate the `x-request-id` header. If no request ID is present, generate one at the entry point.

**OBS-03: Metrics**

- **Rule**: Collect metrics at four levels:
  1. **Infrastructure**: CPU, memory, disk, network
  2. **Application**: Request rate, error rate, latency (P50/P95/P99)
  3. **Business**: Bookings created, revenue processed, users registered
  4. **Developer**: Deploy frequency, lead time, mean time to recovery (MTTR)

- **Golden Signals** (monitor these for every service):
  1. **Latency**: How long requests take
  2. **Traffic**: How many requests are being made
  3. **Errors**: How many requests are failing
  4. **Saturation**: How full the system is (queue depth, CPU, memory)

### Dashboards

- **Rule**: Every service must have a dashboard showing the four golden signals.
- **Rule**: Dashboards must be linked from the service's README.
- **Rule**: Dashboards must be understandable by an engineer who has never worked on the service.

### Alerting

**Rules**:

1. **Alert on symptoms, not causes.** Alert when users are affected (high error rate, high latency). Do not alert on every log error.
2. **Every alert must be actionable.** If the on-call engineer cannot do anything about it, it should not be an alert.
3. **Every alert must link to a runbook** that describes: what the alert means, how to diagnose the issue, and how to mitigate it.
4. **Alert fatigue kills reliability.** Review and prune alerts quarterly. If an alert fires more than 5 times without requiring action, delete it.

---

## 14 Documentation

### Purpose

Define the documentation standards for this repository. Documentation is not a nice-to-have. Documentation is the mechanism by which knowledge survives beyond the individual who created it.

### Types of Documentation

**DOC-01: Architecture Decision Records (ADRs)**

- **Rule**: Every significant architecture decision must be recorded in an ADR.
- **Format**:
  - **Title**: Short, descriptive title
  - **Date**: When the decision was made
  - **Status**: Proposed / Accepted / Deprecated / Superseded
  - **Context**: What is the problem or situation?
  - **Decision**: What was decided and why?
  - **Consequences**: What are the tradeoffs? What are the risks?
  - **Alternatives Considered**: What other options were evaluated and why were they rejected?
- **Rule**: ADRs are immutable once accepted. If a decision changes, create a new ADR that supersedes the old one.

**DOC-02: README**

Every project and significant module must have a README containing:

1. **What is this?** One paragraph explaining the purpose.
2. **How do I run it?** Step-by-step instructions to get the system running locally.
3. **How do I test it?** How to run the test suite.
4. **How do I deploy it?** Deployment process or link to CI/CD pipeline.
5. **Who owns this?** Team or individual responsible.
6. **Architecture overview.** High-level diagram of the system's structure.

**DOC-03: API Documentation**

- **Rule**: Every API endpoint must be documented with request/response examples, error cases, and authentication requirements.
- **Rule**: API documentation must be generated from code (OpenAPI/Swagger) or live alongside the code in the same PR.
- **Anti-Pattern**: API documentation in a separate wiki that is never updated.

**DOC-04: Runbooks**

- **Rule**: Every alert must have a corresponding runbook.
- **Format**: Symptom → Diagnosis Steps → Mitigation Steps → Escalation Path
- **Rule**: Runbooks must be tested during incident drills.

**DOC-05: RFCs (Request for Comments)**

- **Rule**: Any change that affects more than one team, changes a public API, or introduces a new architectural pattern must go through an RFC process.
- **Process**: Write → Circulate → Discuss → Decide → Record decision in ADR

### Anti-Patterns

| Anti-Pattern | Problem | Solution |
|-------------|---------|----------|
| Documentation in wikis | Goes stale, disconnected from code | Documentation lives in the repo |
| No ADRs | New engineers repeat old mistakes | Record every significant decision |
| Outdated docs | Worse than no docs (actively misleading) | Review docs as part of code review |
| Tribal knowledge | Bus factor of one | Write it down or it does not exist |

### AI Instruction

When generating new modules, services, or APIs, always generate: a README file, JSDoc comments on all exports, and suggest creating an ADR if the change introduces a new pattern or technology.

---

## 15 Git

### Purpose

Define the Git workflow, commit standards, and branching strategy for this repository. Git history is permanent documentation. Treat it with the same care as production code.

### Branching Strategy

- **`main`**: Always deployable. Protected branch. No direct commits.
- **`feature/*`**: Short-lived branches for new features. Merged via PR.
- **`fix/*`**: Short-lived branches for bug fixes. Merged via PR.
- **`hotfix/*`**: Emergency production fixes. Merged to main, then backported.

**Rules**:

1. **Feature branches must be short-lived.** Maximum 3 days. If longer, the change is too large.
2. **Rebase feature branches onto main before merging.** This keeps the history linear and readable.
3. **Delete branches after merging.** Stale branches are confusion.

### Commits

**Format**: Conventional Commits

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

**Types**:

| Type | Usage |
|------|-------|
| `feat` | New feature |
| `fix` | Bug fix |
| `refactor` | Code restructuring without behavior change |
| `test` | Adding or modifying tests |
| `docs` | Documentation changes |
| `chore` | Build, CI, tooling changes |
| `perf` | Performance improvement |
| `style` | Formatting, whitespace (no logic change) |

**Rules**:

1. **Each commit must be atomic.** One logical change per commit.
2. **Each commit must leave the codebase in a working state.** Never commit code that does not compile or breaks tests.
3. **Commit messages must explain WHY, not WHAT.** The diff shows what changed. The message explains the reasoning.
   - Good: `fix(booking): prevent double-booking by checking slot availability within transaction`
   - Bad: `fix bug`

### Pull Requests

**Rules**:

1. **Every PR must reference a ticket or issue.**
2. **Every PR must have a description** following the template: What, Why, How, Testing, Risk.
3. **PRs that change UI must include screenshots or recordings.**
4. **PRs must pass all CI checks before review is requested.**
5. **Squash merge for feature branches** (clean history). Merge commit for release branches (preserve context).

### Versioning

- **Rule**: Use Semantic Versioning (SemVer): `MAJOR.MINOR.PATCH`
  - `MAJOR`: Breaking changes
  - `MINOR`: New features (backward compatible)
  - `PATCH`: Bug fixes (backward compatible)

### Hotfixes

**Process**:

1. Create `hotfix/description` branch from `main`
2. Fix the issue with minimal change
3. Add a regression test
4. PR review (expedited: single reviewer sufficient for Sev 1)
5. Merge to `main`
6. Deploy immediately
7. Verify fix in production
8. Create postmortem if applicable

---

## 16 CI/CD

### Purpose

Define the continuous integration and continuous deployment pipeline requirements for this repository. The pipeline is not a tool. The pipeline is the factory floor. Its quality determines the quality of everything it produces.

### Continuous Integration

**Rules**:

1. **Every push triggers the full CI pipeline.** No exceptions.
2. **CI must complete in under 10 minutes.** Slow CI = slow feedback = slow development.
3. **CI failures block merging.** A failing pipeline is not advisory. It is a gate.

**Pipeline Stages**:

```
Push → Install → Type Check → Lint → Unit Tests → Integration Tests → Security Scan → Build → Done
```

| Stage | Purpose | Failure Action |
|-------|---------|---------------|
| Install | Verify dependencies resolve | Fix lockfile conflicts |
| Type Check | Verify type safety | Fix type errors |
| Lint | Verify code style and patterns | Fix lint errors |
| Unit Tests | Verify business logic | Fix failing tests |
| Integration Tests | Verify module interactions | Fix integration issues |
| Security Scan | Identify vulnerabilities | Fix or document exceptions |
| Build | Verify the artifact builds | Fix build errors |

### Continuous Deployment

**Rules**:

1. **Every merge to `main` triggers deployment to staging.**
2. **Production deployment requires explicit approval** (for now; automate as confidence grows).
3. **Use progressive rollout.** Roll out to 1% → 10% → 50% → 100% of traffic.
4. **Monitor error rate during rollout.** Automated rollback if error rate exceeds threshold.

### Feature Flags

- **Rule**: Every new user-facing feature must be behind a feature flag.
- **Rule**: Feature flags must have an owner, an expiration date, and a cleanup ticket.
- **Anti-Pattern**: Feature flags that exist for years. Old flags become dead code that nobody dares to remove.
- **Rule**: When a feature is fully rolled out, remove the flag within 2 weeks.

### Rollback

- **Rule**: Every deployment must support instant rollback to the previous version.
- **Rule**: Rollback must not require code changes. It must be a deployment configuration change.
- **Rule**: Test rollback in staging before every production deployment.

### Artifacts

- **Rule**: Build artifacts must be immutable. The same artifact deployed to staging is the same artifact deployed to production.
- **Rule**: Tag every artifact with the Git SHA that produced it.
- **Rule**: Never build from source in production. Deploy pre-built, tested artifacts.

---

## 17 UX Engineering

### Purpose

Define the engineering standards for user experience implementation. UX is not design's responsibility alone. Engineering decisions directly impact user experience.

### Principles

**UX-01: Consistency**

- **Rule**: Use a design system with standardized components, spacing, colors, and typography.
- **Rule**: The same action should look and behave the same everywhere in the application.
- **Anti-Pattern**: Custom-styled buttons that look different on every page. Different loading indicators for different sections.

**UX-02: Accessibility**

- **Rule**: All interactive elements must be keyboard accessible.
- **Rule**: All images must have alt text.
- **Rule**: Color must not be the only means of conveying information.
- **Rule**: Touch targets must be at least 44x44 pixels.
- **Rule**: Use semantic HTML elements (`<button>`, `<nav>`, `<main>`, `<form>`) instead of generic `<div>` elements with click handlers.
- **Rule**: Test with screen readers regularly.
- **Rule**: Meet WCAG 2.1 AA compliance at minimum.

**UX-03: Loading States**

- **Rule**: Every asynchronous operation must have a visible loading state.
- **Rule**: Use skeleton screens instead of spinners for content that has a known structure.
- **Rule**: Never show a blank screen while data is loading.
- **Rule**: Show loading indicators within 200ms. If the operation completes faster, never show the indicator (avoid flashing).

**UX-04: Error States**

- **Rule**: Every error must be communicated to the user with:
  1. **What happened** (in plain language, not technical jargon)
  2. **What they can do about it** (retry, contact support, check input)
- **Rule**: Error messages must never expose technical details (stack traces, database errors, internal server error codes).
- **Rule**: Inline validation errors must appear next to the field that caused them, not in a generic error banner.

**UX-05: Forms**

- **Rule**: Validate inline, on blur for each field, and on submit for the form.
- **Rule**: Preserve form data on validation failure. Never clear the form.
- **Rule**: Disable the submit button during submission to prevent double-submit.
- **Rule**: Show clear success feedback after successful submission.
- **Rule**: Label every field. Placeholder text is not a label.

**UX-06: Feedback**

- **Rule**: Every user action must produce visible feedback within 100ms.
- **Rule**: Destructive actions (delete, cancel) require confirmation.
- **Rule**: Provide undo capability instead of confirmation dialogs when possible.
- **Rule**: Success states should be clearly distinguishable from error states (not just color — use icons, text, and placement).

**UX-07: Microcopy**

- **Rule**: Button labels must describe the action: "Save Changes," "Create Appointment," "Cancel Booking."
- **Bad**: "Submit," "OK," "Yes," "Continue."
- **Rule**: Error messages must be specific: "Email address is required" not "Field is required."
- **Rule**: Empty states must guide the user to the next action: "No appointments yet. Create your first appointment."

---

## 18 Localization Engineering

### Purpose

Define the engineering standards for building a localization-ready system. Localization is not translation. Localization is the process of making software behave correctly for users in different locales, including text, dates, numbers, currencies, directions, and cultural conventions.

### Principles

**L10N-01: Unicode Everywhere**

- **Rule**: All text processing must use UTF-8 encoding. No exceptions.
- **Rule**: Database columns storing text must use `TEXT` or `VARCHAR` with UTF-8 encoding.
- **Rule**: API responses must declare `Content-Type: application/json; charset=utf-8`.
- **Edge Case**: Emoji, CJK characters, and RTL text all require proper Unicode handling. Test with these character sets.

**L10N-02: Externalize All User-Facing Strings**

- **Rule**: No user-facing text string may be hardcoded in source code. All strings must be in resource files that can be translated independently.
- **Anti-Pattern**: `<p>No appointments found</p>` in source code. Use `<p>{t('appointments.empty')}</p>`.

**L10N-03: Never Concatenate Translated Strings**

- **Rule**: String concatenation breaks in languages with different word orders.
- **Bad**: `t('welcome') + ' ' + userName + ', ' + t('you_have') + ' ' + count + ' ' + t('appointments')`
- **Good**: `t('welcome_message', { name: userName, count: count })` with `"welcome_message": "Welcome {name}, you have {count} appointments"`

**L10N-04: Pluralization**

- **Rule**: Use ICU MessageFormat or equivalent for pluralization. Different languages have different plural rules (some have 6 plural forms).
- **Rule**: Never assume singular/plural is sufficient. Use the CLDR plural rules.

**L10N-05: Date, Time, Number, and Currency Formatting**

- **Rule**: Never format dates, times, numbers, or currencies manually. Use `Intl.DateTimeFormat`, `Intl.NumberFormat`, and similar locale-aware APIs.
- **Rule**: Store dates in UTC. Display in the user's timezone.
- **Rule**: Store currencies with their currency code. Never assume a currency symbol.

**L10N-06: Right-to-Left (RTL) Support**

- **Rule**: Use logical CSS properties (`margin-inline-start`, `padding-inline-end`) instead of physical properties (`margin-left`, `padding-right`).
- **Rule**: Test all layouts in RTL mode during development.
- **Rule**: Icons that imply direction (arrows, progress bars) must be mirrored in RTL layouts.

**L10N-07: Translation Memory and Glossary**

- **Rule**: Maintain a glossary of domain-specific terms and their approved translations.
- **Rule**: Key domain terms (business concepts, feature names) must be locked and not translated by individual translators without approval.
- **Rule**: Use translation memory (TM) to ensure consistency across the application.

**L10N-08: Semantic Validation**

- **Rule**: After translation, validate that the semantic meaning is preserved. Use reverse translation (translate back to the source language and compare) as a validation mechanism.
- **Rule**: Measure translation confidence. Flag low-confidence translations for human review.

### Anti-Patterns

| Anti-Pattern | Problem | Solution |
|-------------|---------|----------|
| Hardcoded strings | Cannot translate | Externalize all user-facing text |
| String concatenation | Breaks word order | Use parameterized templates |
| Assuming left-to-right | Broken RTL layouts | Use logical CSS properties |
| Manual date formatting | Wrong format per locale | Use Intl APIs |
| No glossary | Inconsistent terminology | Maintain domain glossary |
| Translating code identifiers | Broken references | Never translate technical identifiers |

---

## 19 AI Engineering

### Purpose

Define the standards for integrating AI capabilities (LLMs, agents, RAG systems) into this repository. AI is a powerful tool with unique failure modes. The same engineering rigor applied to deterministic systems must be applied to probabilistic systems, with additional safeguards.

### Principles

**AI-01: Prompt Engineering**

- **Rule**: Prompts are code. Version them. Review them. Test them. Do not iterate on prompts in production.
- **Rule**: Use structured prompts with clear sections:
  1. **System Instruction**: Define the AI's role, constraints, and output format
  2. **Context**: Provide all relevant information the AI needs
  3. **Task**: State the specific task clearly
  4. **Format**: Define the expected output structure
  5. **Examples**: Provide few-shot examples when output format is complex

- **Rule**: Never include sensitive data (API keys, customer PII) in prompts unless the data is required for the task and the AI provider's data handling policies have been reviewed.

**AI-02: Context Engineering**

- **Rule**: The quality of AI output is directly proportional to the quality of context provided. Invest more in context engineering than prompt engineering.
- **Rule**: Structure context hierarchically:
  1. **Persistent Context**: System instructions, domain rules, style guidelines
  2. **Session Context**: Conversation history, user preferences
  3. **Task Context**: Current request, relevant data, constraints
  4. **Retrieved Context**: RAG results, search results, documentation

**AI-03: Retrieval-Augmented Generation (RAG)**

- **Rule**: When AI needs access to domain-specific or current information, use RAG instead of fine-tuning.
- **Rules for RAG Quality**:
  1. **Chunking**: Split documents into semantically meaningful chunks (not arbitrary character counts).
  2. **Retrieval Quality**: Measure precision and recall of retrieval. A bad retriever produces bad answers regardless of model quality.
  3. **Context Relevance**: Filter retrieved chunks for relevance before passing to the model. More context ≠ better answers.
  4. **Citation**: Every AI-generated claim based on retrieved data must include a citation to the source document.

**AI-04: Hallucination Detection and Prevention**

- **Rule**: AI outputs must never be trusted without validation.
- **Detection Strategies**:
  1. **Ground Truth Comparison**: When ground truth exists, compare AI output against it.
  2. **Source Attribution**: Require the AI to cite sources. Verify the citations exist and support the claims.
  3. **Consistency Checks**: Run the same prompt multiple times. Inconsistent outputs indicate low reliability.
  4. **Structured Output**: Use JSON schema validation to ensure output conforms to expected structure.
  5. **Human-in-the-Loop**: For high-stakes decisions (financial, medical, legal), require human review of AI output.

**AI-05: AI Testing**

- **Rule**: AI systems must be tested differently from deterministic systems.
- **Testing Approaches**:
  1. **Evaluation Sets**: Maintain a curated set of input-output pairs. Measure accuracy, precision, recall, and F1 scores.
  2. **Regression Testing**: When prompts or models change, run the full evaluation set and compare results.
  3. **Edge Case Testing**: Test with adversarial inputs, empty inputs, excessively long inputs, and multilingual inputs.
  4. **A/B Testing**: When changing prompts or models, run both versions in parallel and compare outcomes on real traffic.

**AI-06: Guardrails**

- **Rule**: Every AI system must have input guardrails (block harmful inputs) and output guardrails (block harmful outputs).
- **Input Guardrails**: Content filtering, length limits, injection detection (prompt injection).
- **Output Guardrails**: PII detection and redaction, harmful content filtering, format validation.
- **Rule**: Never expose raw AI output directly to users without post-processing and validation.

**AI-07: Cost Optimization**

- **Rule**: AI API calls are expensive. Optimize for cost:
  1. **Use the smallest model that achieves the required quality.** Do not use GPT-4 class models for tasks that GPT-3.5 class models handle adequately.
  2. **Cache AI responses** for identical or semantically equivalent queries.
  3. **Batch requests** when possible to reduce per-request overhead.
  4. **Monitor token usage** per feature. Set alerts for unexpected cost increases.
  5. **Set hard spending limits** per API key and per day.

**AI-08: Deterministic AI (When Required)**

- **Rule**: For features that require consistent behavior (e.g., content classification, entity extraction), configure AI for minimum randomness:
  - Set `temperature: 0`
  - Use structured output (JSON schema)
  - Provide explicit few-shot examples
  - Validate output against expected schema

**AI-09: Prompt Versioning**

- **Rule**: Prompts must be versioned independently of application code.
- **Rule**: Prompt changes must go through the same review process as code changes.
- **Rule**: Maintain a changelog for prompt versions that documents: what changed, why, and the evaluation results before/after.

**AI-10: Model Routing**

- **Rule**: Use different models for different tasks based on complexity, quality requirements, and cost.
- **Decision Framework**:

| Task Type | Model Class | Temperature |
|-----------|-------------|-------------|
| Classification, extraction | Small/fast model | 0 |
| Simple Q&A, summarization | Medium model | 0-0.3 |
| Creative content, conversation | Large model | 0.5-0.7 |
| Complex reasoning, analysis | Frontier model | 0-0.3 |

---

## 20 Product Decision Framework

### Purpose

Define the systematic evaluation framework for every feature, enhancement, or technical initiative. No feature should be built without passing through this framework.

### Evaluation Matrix

Every proposed change must be scored on these dimensions:

| Dimension | Question | Weight |
|-----------|----------|--------|
| **Customer Value** | Does this solve a real customer problem? How many customers are affected? | Critical |
| **Business Value** | Does this increase revenue, reduce costs, or improve retention? | Critical |
| **Engineering Effort** | How much effort to build? How much uncertainty? | High |
| **Future Maintenance** | What is the ongoing cost of maintaining this? | High |
| **Scalability** | Does this work at 10x current scale? | Medium |
| **Reliability** | Does this introduce new failure modes? | High |
| **Performance** | Does this degrade performance? | Medium |
| **Security** | Does this introduce new attack surface? | Critical |
| **Accessibility** | Is this usable by users with disabilities? | High |
| **Localization** | Does this work across languages and locales? | Medium |
| **AI Readiness** | Does this produce structured data that AI systems can consume? | Medium |
| **Observability** | Can we measure whether this is working? | High |

### Decision Formula

```
Priority Score = (Customer Value × 3 + Business Value × 3) ÷ (Engineering Effort + Future Maintenance)

Where each dimension is scored 1-5:
1 = None/Negligible
2 = Low
3 = Medium
4 = High
5 = Critical/Essential
```

**Rules**:

- Score > 3.0: Build it
- Score 2.0-3.0: Consider it, seek more data
- Score < 2.0: Do not build it unless mandated by compliance or security

### Feature Readiness Checklist

Before a feature is considered "ready to build":

- [ ] JTBD is articulated
- [ ] Success metrics are defined
- [ ] Customer value is validated (not assumed)
- [ ] Architecture impact is assessed
- [ ] Security review is completed (if applicable)
- [ ] Performance impact is estimated
- [ ] Localization requirements are identified
- [ ] Accessibility requirements are identified
- [ ] Observability plan is defined
- [ ] Rollback plan exists
- [ ] Maintenance cost is estimated

---

## 21 Engineering Checklists

### Purpose

Provide deterministic checklists for critical engineering activities. These checklists are mandatory. They are not suggestions.

### Before Coding

- [ ] I have read and understood the requirements
- [ ] I have identified the JTBD
- [ ] I have checked if existing code already solves this problem
- [ ] I have checked the Engineering Constitution for relevant guidelines
- [ ] I have identified the affected modules and their dependencies
- [ ] I have identified the testing strategy
- [ ] I have estimated the scope and communicated it
- [ ] I have checked if a feature flag is needed

### Before PR

- [ ] I have self-reviewed every line of my diff
- [ ] I have removed all debug code, console.logs, and commented-out code
- [ ] All tests pass locally
- [ ] Type checking passes with zero errors
- [ ] Linting passes with zero errors
- [ ] I have written tests for new behavior
- [ ] I have written tests for error cases
- [ ] PR description is complete (What, Why, How, Testing, Risk)
- [ ] PR is under 400 lines of meaningful code
- [ ] I have not mixed refactoring with behavior changes
- [ ] UI changes include screenshots or recordings

### Before Merge

- [ ] All CI checks pass
- [ ] At least one approval from a code owner
- [ ] All review comments are resolved
- [ ] No unresolved security concerns
- [ ] Branch is up to date with main
- [ ] Commit messages follow conventional commits format

### Before Deployment

- [ ] All tests pass in the deployment environment
- [ ] Feature flags are configured correctly
- [ ] Monitoring dashboards are ready
- [ ] Alerts are configured for the new feature
- [ ] Rollback plan is documented and tested
- [ ] Database migrations have been run and verified
- [ ] Configuration changes are deployed

### Before Release

- [ ] Release notes are written
- [ ] Version number is updated (SemVer)
- [ ] All features are tested in staging
- [ ] Performance testing is completed
- [ ] Security scan is clean
- [ ] Documentation is updated
- [ ] Stakeholders are notified

### Before Rollback

- [ ] The issue is confirmed (not a false alarm)
- [ ] The previous version is identified
- [ ] Database compatibility is verified (schema is backward compatible)
- [ ] Rollback is tested in staging
- [ ] Stakeholders are notified
- [ ] Monitoring is in place to verify rollback success

### Before Migration

- [ ] Migration is tested against production-volume data
- [ ] Migration is backward compatible with running code
- [ ] Rollback migration is prepared and tested
- [ ] Backup is taken before migration
- [ ] Migration time is estimated and communicated
- [ ] Maintenance window is scheduled (if downtime is expected)
- [ ] Post-migration validation queries are prepared

### Before API Changes

- [ ] Change is backward compatible (or versioned)
- [ ] API documentation is updated
- [ ] Consumer impact is assessed
- [ ] Deprecation notices are added (if applicable)
- [ ] Migration guide is provided (for breaking changes)
- [ ] Contract tests are updated
- [ ] Rate limiting is configured

### Before Prompt Changes

- [ ] Prompt is versioned
- [ ] Evaluation set results are compared (before/after)
- [ ] Edge cases are tested
- [ ] Output format is validated
- [ ] Cost impact is estimated
- [ ] Hallucination rate is measured
- [ ] Rollback path is defined

### Before Localization

- [ ] All user-facing strings are externalized
- [ ] String templates use parameterization (not concatenation)
- [ ] Pluralization uses ICU MessageFormat
- [ ] Date/time/number formatting uses locale-aware APIs
- [ ] Layout is tested in RTL mode
- [ ] Glossary is updated with new domain terms
- [ ] String context is provided for translators

---

## 22 Engineering Anti-Patterns

### Purpose

Catalog the engineering anti-patterns that repeatedly cause failures. Each anti-pattern includes: why it is harmful, how to detect it, how to prevent it, and how to refactor away from it.

### AP-01: God Object / God Module

- **Why Harmful**: A single module that does too much becomes a bottleneck for changes. Every feature touches it. Every developer conflicts on it. Every bug risks a cascade.
- **Detection**: A file with > 500 lines. A module imported by > 50% of other modules. A class with > 20 methods.
- **Prevention**: Follow single responsibility principle. Extract domain-specific logic into separate modules.
- **Refactoring**: Identify distinct responsibilities. Extract each into its own module with a clear interface.

### AP-02: Premature Abstraction

- **Why Harmful**: Abstractions built before the second use case is known are wrong 90% of the time. They add complexity that must be understood, maintained, and worked around.
- **Detection**: Generic "framework" code with only one implementation. Parameters that are always the same value. Interfaces with one implementor.
- **Prevention**: Wait for the rule of three — extract a shared abstraction only when you have three concrete use cases that genuinely share the pattern.
- **Refactoring**: Inline the abstraction. Replace with concrete implementations. Re-evaluate if a shared abstraction is needed.

### AP-03: Shotgun Surgery

- **Why Harmful**: A single logical change requires modifications across many files and modules. This increases the risk of missing a change site and introducing bugs.
- **Detection**: A feature change requires touching > 5 unrelated files. Similar boilerplate in many places.
- **Prevention**: Co-locate related code. Align module boundaries with business domains.
- **Refactoring**: Move related code into a single module. Create a clear interface for the module.

### AP-04: Lava Flow

- **Why Harmful**: Dead code, unused configurations, and remnants of old designs remain in the codebase because nobody is certain if they are still needed.
- **Detection**: Code with no test coverage and no callers. Configuration for features that no longer exist. Environment variables that are never read.
- **Prevention**: Delete dead code aggressively. Use git history to recover if needed. Run dead code analysis regularly.
- **Refactoring**: Use code coverage tools and static analysis to identify dead code. Delete it. Verify with tests.

### AP-05: Golden Hammer

- **Why Harmful**: Using a familiar technology or pattern for every problem, regardless of fit. "When all you have is a hammer, everything looks like a nail."
- **Detection**: The same framework or pattern is used for all problems, even when simpler alternatives exist. "We always use X" without considering alternatives.
- **Prevention**: Evaluate technology choices per problem. Document why a technology was chosen.
- **Refactoring**: Assess the fitness of current technology for each use case. Migrate where the fit is poor.

### AP-06: Copy-Paste Programming

- **Why Harmful**: Duplicated code means duplicated bugs. When one copy is fixed, the others remain broken. Maintenance cost multiplies linearly.
- **Detection**: Identical or near-identical code blocks in multiple places. The same bug fixed in one place but not another.
- **Prevention**: Extract shared logic into functions, modules, or shared libraries.
- **Refactoring**: Identify duplicated code. Extract into a shared function with parameterization. Update all call sites.

### AP-07: Hidden Coupling

- **Why Harmful**: Two modules depend on each other through shared state, implicit conventions, or execution order, but this dependency is not visible in the code structure.
- **Detection**: Module A breaks when module B changes, but A does not import B. Tests that fail when run in a different order. Code that depends on global state.
- **Prevention**: Make all dependencies explicit through imports and dependency injection. Avoid global state.
- **Refactoring**: Make hidden dependencies explicit. Inject dependencies. Eliminate shared mutable state.

### AP-08: Stringly-Typed Code

- **Why Harmful**: Using strings where enums, types, or objects would be appropriate. No compile-time safety. Typos cause runtime failures.
- **Detection**: String comparisons like `if (status === 'active')`. String keys for configuration. String-based dispatching.
- **Prevention**: Use TypeScript enums, union types, or const objects. Use typed configuration.
- **Refactoring**: Replace string literals with typed constants. Add exhaustiveness checking.

### AP-09: Cargo Cult Programming

- **Why Harmful**: Using patterns, libraries, or practices without understanding why they exist. Leads to unnecessary complexity and misapplied solutions.
- **Detection**: "We do it this way because the tutorial said so." Complex patterns applied to simple problems. Dependencies added "just in case."
- **Prevention**: Require engineers to explain why they chose a pattern. Document decisions in ADRs.
- **Refactoring**: Question every pattern. If you cannot explain why it exists, simplify.

### AP-10: Feature Creep Without Measurement

- **Why Harmful**: Continuously adding features without measuring usage or impact. Leads to bloated, unmaintainable software.
- **Detection**: Features without usage metrics. Features nobody can explain the purpose of. UI with dozens of rarely-used options.
- **Prevention**: Require usage metrics for every feature. Review usage quarterly. Sunset unused features.
- **Refactoring**: Measure current usage. Remove features with < 5% usage. Simplify remaining features.

### AP-11: Configuration Over Convention (Excessive)

- **Why Harmful**: Making everything configurable creates a combinatorial explosion of states to test. Most configurations are never changed from defaults.
- **Detection**: Configuration files with > 50 settings. Most settings use default values. Bugs caused by unexpected configuration combinations.
- **Prevention**: Start with sensible defaults. Add configuration only when a real need for runtime flexibility is demonstrated.
- **Refactoring**: Identify configuration settings that are always set to the same value. Hardcode those values. Document the remaining configuration.

### AP-12: Silently Swallowing Errors

- **Why Harmful**: Hiding errors prevents detection of real problems. Issues grow silently until they cause catastrophic failure.
- **Detection**: Empty `catch` blocks. `catch` blocks that only log without re-throwing or handling. Functions that return `null` on error without logging.
- **Prevention**: Every error must be either handled (with user notification or retry), logged with context, or re-thrown.
- **Refactoring**: Audit all error handling. Add logging. Add monitoring. Add alerts for error rates.

---

## 23 Engineering Guardrails

### Purpose

Permanent rules that prevent common engineering failures. These are non-negotiable. Violation requires explicit justification documented in an ADR.

### Code and Design

- **G-001**: Never duplicate business logic. A business rule must exist in exactly one place.
- **G-002**: Never optimize before measuring. Premature optimization adds complexity without proven benefit.
- **G-003**: Never trust user input. All input must be validated and sanitized at the system boundary.
- **G-004**: Never trust AI output without validation. AI-generated content must pass structured validation before use.
- **G-005**: Never silently swallow exceptions. Every `catch` block must log, handle, or re-throw.
- **G-006**: Never create hidden coupling. All dependencies must be explicit through imports or injection.
- **G-007**: Never hardcode business rules in UI components. Business logic belongs in the domain layer.
- **G-008**: Never introduce non-deterministic behavior without documenting it. Random, time-dependent, or order-dependent behavior must be explicit.
- **G-009**: Never use `any` in TypeScript. Use `unknown` if the type is truly unknown, then narrow.
- **G-010**: Never commit secrets to version control. Not in code. Not in comments. Not in configuration. Not in tests.
- **G-011**: Never use `SELECT *` in production queries. Specify columns explicitly.
- **G-012**: Never perform external calls inside database transactions.
- **G-013**: Never return a 200 status code for error responses.
- **G-014**: Never use string concatenation for SQL queries. Use parameterized queries.
- **G-015**: Never store passwords in plaintext. Use bcrypt or argon2.
- **G-016**: Never log PII (personally identifiable information) or secrets.
- **G-017**: Never expose stack traces or internal error details to clients.
- **G-018**: Never create database migrations that are not backward compatible with running code.
- **G-019**: Never deploy without a rollback plan.
- **G-020**: Never delete data without a soft-delete mechanism or backup.
- **G-021**: Never create a REST endpoint without input validation.
- **G-022**: Never create a REST endpoint without error handling.
- **G-023**: Never create a UI component without loading, error, and empty states.
- **G-024**: Never hardcode URLs, ports, or environment-specific values. Use configuration.
- **G-025**: Never assume the happy path. Handle errors, edge cases, and boundary conditions.

### Architecture and Design

- **G-026**: Always follow the dependency rule. Dependencies point inward. Domain never imports infrastructure.
- **G-027**: Always prefer readability over cleverness.
- **G-028**: Always preserve backward compatibility unless versioning is used.
- **G-029**: Always think about rollback before deploying.
- **G-030**: Always measure before optimizing.
- **G-031**: Always document architecture decisions in ADRs.
- **G-032**: Always minimize cognitive load in code organization and naming.
- **G-033**: Always separate refactoring from behavior changes in PRs.
- **G-034**: Always use feature flags for new user-facing features.
- **G-035**: Always include a cleanup ticket when introducing temporary code.

### Testing

- **G-036**: Always write a regression test when fixing a bug.
- **G-037**: Always test error paths, not just happy paths.
- **G-038**: Always make tests deterministic. No flaky tests.
- **G-039**: Always test boundary conditions (empty collections, null values, max lengths, zero, negative numbers).
- **G-040**: Always test authorization for every endpoint.

### Data

- **G-041**: Always use UTC for storing timestamps. Display in user timezone.
- **G-042**: Always use transactions for operations that modify multiple related records.
- **G-043**: Always paginate list queries. Never return unbounded result sets.
- **G-044**: Always include `createdAt` and `updatedAt` on every database table.
- **G-045**: Always validate data at the database level (constraints, foreign keys) in addition to application level.

### Observability

- **G-046**: Always use structured (JSON) logging.
- **G-047**: Always include a correlation ID (request ID) in every log entry.
- **G-048**: Always monitor the four golden signals (latency, traffic, errors, saturation).
- **G-049**: Always create a dashboard for every new service.
- **G-050**: Always link every alert to a runbook.

### Security

- **G-051**: Always use HTTPS in production. No exceptions.
- **G-052**: Always set appropriate CORS policies. Never use `*` in production.
- **G-053**: Always validate JWT tokens on every request (do not trust the client).
- **G-054**: Always rate-limit authentication endpoints.
- **G-055**: Always use the principle of least privilege for service accounts and API keys.

### API

- **G-056**: Always version public APIs.
- **G-057**: Always use standard HTTP status codes correctly.
- **G-058**: Always return all validation errors at once (not one at a time).
- **G-059**: Always include pagination metadata in list responses.
- **G-060**: Always document API endpoints with request/response examples.

### Reliability

- **G-061**: Always set timeouts on external calls. No infinite waits.
- **G-062**: Always implement retry logic with exponential backoff for transient failures.
- **G-063**: Always design for graceful degradation when dependencies are unavailable.
- **G-064**: Always test the rollback procedure before relying on it.
- **G-065**: Always back up data. Always test restores.

### Performance

- **G-066**: Always use connection pooling for database connections.
- **G-067**: Always lazy-load images and non-critical resources.
- **G-068**: Always set cache TTLs. No infinite caches.
- **G-069**: Always profile before optimizing. Use `EXPLAIN ANALYZE` for queries.
- **G-070**: Always set statement timeouts for database queries.

### UX

- **G-071**: Always provide loading states for asynchronous operations.
- **G-072**: Always provide error states with actionable messages.
- **G-073**: Always provide empty states with guidance.
- **G-074**: Always preserve form data on validation failure.
- **G-075**: Always make destructive actions undoable or require confirmation.

### Localization

- **G-076**: Always externalize user-facing strings.
- **G-077**: Always use parameterized templates for translated strings.
- **G-078**: Always use locale-aware APIs for date, time, number, and currency formatting.
- **G-079**: Always test layouts in RTL mode.
- **G-080**: Always use UTF-8 encoding for text processing.

### AI

- **G-081**: Always version prompts independently of application code.
- **G-082**: Always validate AI output against expected structure before using it.
- **G-083**: Always implement input and output guardrails for AI systems.
- **G-084**: Always monitor AI costs and set spending limits.
- **G-085**: Always maintain evaluation sets for AI features.

### Process

- **G-086**: Always keep PRs under 400 lines of meaningful code.
- **G-087**: Always respond to code review comments within 4 business hours.
- **G-088**: Always include a description in every PR.
- **G-089**: Always reference a ticket in every PR.
- **G-090**: Always use conventional commits format.

### Dependency Management

- **G-091**: Always pin dependency versions. Use lockfiles.
- **G-092**: Always audit dependencies for security vulnerabilities weekly.
- **G-093**: Always evaluate the maintenance status of a dependency before adding it.
- **G-094**: Never add a dependency for functionality that can be implemented in < 50 lines.
- **G-095**: Always document why a dependency was chosen.

### Error Handling

- **G-096**: Always handle the case where an external service returns unexpected data.
- **G-097**: Always validate response shapes from external APIs.
- **G-098**: Always implement circuit breakers for critical external dependencies.
- **G-099**: Always return meaningful error codes to API consumers.
- **G-100**: Always separate client errors (4xx) from server errors (5xx) in monitoring.

### Miscellaneous

- **G-101**: Never use `setTimeout` or `setInterval` for business logic timing. Use a proper job scheduler.
- **G-102**: Never parse or construct URLs with string concatenation. Use `URL` constructor.
- **G-103**: Never use regex for parsing HTML or structured formats. Use a proper parser.
- **G-104**: Never store session data in memory in a multi-instance deployment. Use a shared store.
- **G-105**: Never assume system clocks are synchronized across services. Use logical ordering or vector clocks for causality.
- **G-106**: Never build retry logic without a maximum retry limit and circuit breaker.
- **G-107**: Never send unbounded payloads over the network. Always limit request/response sizes.
- **G-108**: Never ignore CORS preflight requests in API design.
- **G-109**: Never use deprecated APIs or dependencies without a migration plan.
- **G-110**: Never disable linting rules without a documented justification in the code.
- **G-111**: Always ensure database migrations are idempotent (safe to run multiple times).
- **G-112**: Always treat build warnings as potential errors. Investigate and resolve them.
- **G-113**: Always design background jobs to be idempotent and safe for concurrent execution.
- **G-114**: Always validate configuration at application startup. Fail fast on missing or invalid configuration.
- **G-115**: Always use immutable data structures where possible to prevent unintended mutations.
- **G-116**: Never use mutable global state. Pass state explicitly through function parameters or dependency injection.
- **G-117**: Always handle pagination edge cases: empty results, last page, negative page numbers.
- **G-118**: Always sanitize file upload names and validate file types server-side.
- **G-119**: Always set appropriate cache headers for API responses and static assets.
- **G-120**: Always implement health check endpoints for every service.

---

## 24 Engineering Decision Trees

### Purpose

Provide deterministic decision trees for common engineering decisions. Follow these trees to ensure consistent decision-making across the team.

### Architecture Decision Tree

```
QUESTION: How should I structure this new module?
│
├── Is it a new business domain (bounded context)?
│   ├── YES → Create a new feature module with its own:
│   │         domain/, application/, infrastructure/ layers
│   │
│   └── NO → Does it extend an existing domain?
│       ├── YES → Add to existing feature module
│       └── NO → Is it a shared utility?
│           ├── YES → Add to shared/lib/ with clear API
│           └── NO → Re-evaluate requirements
│
├── Does it need its own database tables?
│   ├── YES → Own the tables within the module's migration scope
│   └── NO → Use existing tables through the owning module's interface
│
└── Does it need to communicate with other modules?
    ├── YES → Within same deployment?
    │   ├── YES → Use direct function calls through interfaces
    │   └── NO → Use API calls or events
    └── NO → No cross-module dependencies needed
```

### Testing Decision Tree

```
QUESTION: What type of test should I write?
│
├── Am I testing pure business logic (calculations, validations)?
│   └── YES → Unit test (mocked dependencies)
│
├── Am I testing database queries or API endpoints?
│   └── YES → Integration test (real database, test containers)
│
├── Am I testing a contract with an external service?
│   └── YES → Contract test (pact or similar)
│
├── Am I testing a critical user journey end-to-end?
│   └── YES → E2E test (Playwright, limited to critical paths)
│
├── Am I testing performance under load?
│   └── YES → Performance test (k6, artillery)
│
└── DEFAULT → Unit test for logic, integration test for boundaries
```

### API Design Decision Tree

```
QUESTION: How should I design this API endpoint?
│
├── Is this a CRUD operation on a resource?
│   └── YES → Use standard REST conventions
│       GET (list/read), POST (create), PATCH (update), DELETE (delete)
│
├── Is this a complex query with many filter/sort options?
│   └── YES → Consider GraphQL or a dedicated query endpoint
│
├── Is this a long-running operation?
│   └── YES → Return 202 Accepted with a status polling endpoint
│
├── Does this trigger side effects across multiple domains?
│   └── YES → Command pattern: POST to a commands endpoint
│       Process asynchronously. Return status URL.
│
└── Is this a real-time data stream?
    └── YES → Consider WebSocket or SSE (Server-Sent Events)
```

### Caching Decision Tree

```
QUESTION: Should I cache this?
│
├── Is this data read frequently and written rarely?
│   ├── YES → Cache it
│   └── NO → Probably not
│
├── Is staleness acceptable for this data?
│   ├── YES → Cache with TTL
│   │   ├── Very stale OK (< 1 hour) → CDN cache
│   │   ├── Moderate staleness (< 5 min) → Application cache
│   │   └── Near-real-time needed → Cache with event-driven invalidation
│   └── NO → Do not cache (or cache with immediate invalidation)
│
├── Is the cache key space bounded?
│   ├── YES → Safe to cache
│   └── NO → Implement eviction policy (LRU) and max size
│
└── Can I invalidate reliably?
    ├── YES → Cache with invalidation
    └── NO → Do not cache. Stale data is worse than slow data.
```

### State Management Decision Tree

```
QUESTION: Where should this state live?
│
├── Is it server-authoritative data?
│   └── YES → Database. Client fetches and caches temporarily.
│
├── Is it UI-only state (modal open, tab selected)?
│   └── YES → Component local state (useState)
│
├── Is it shared across components on the same page?
│   └── YES → Lift state to nearest common ancestor or use context
│
├── Is it shared across pages?
│   └── YES → URL state (query params) or global store
│
├── Does it need to persist across sessions?
│   └── YES → Database (for server data) or localStorage (for preferences)
│
└── Does it need real-time sync across clients?
    └── YES → Server state with WebSocket push
```

### Database Decision Tree

```
QUESTION: How should I model this data?
│
├── Is this a new entity with its own lifecycle?
│   └── YES → New table with primary key, timestamps, and foreign keys
│
├── Is this a property of an existing entity?
│   └── YES → Add column to existing table (with migration)
│
├── Is this a many-to-many relationship?
│   └── YES → Junction table with composite primary key
│
├── Is this unstructured or variable-schema data?
│   ├── Small, read-only → JSONB column
│   └── Queryable/large → Separate table with proper columns
│
├── Is this temporal data (history, audit)?
│   └── YES → Append-only table with timestamp.
│       Never update. Never delete.
│
└── Is this a computed/derived value?
    ├── Performance-critical → Materialized view or cache table
    └── Not performance-critical → Calculate on read
```

### Refactoring Decision Tree

```
QUESTION: Should I refactor this code?
│
├── Is the code hard to understand?
│   └── YES → Rename variables, extract functions, add comments
│
├── Is the same logic duplicated in multiple places?
│   └── YES → Extract shared function (if duplicated 3+ times)
│
├── Is the function too long (> 40 lines)?
│   └── YES → Extract helper functions
│
├── Is the module too large (> 500 lines)?
│   └── YES → Split into focused modules
│
├── Does the code have no tests?
│   └── YES → Write tests FIRST, then refactor
│
├── Is there a known bug caused by code complexity?
│   └── YES → Simplify the complex code, then fix the bug
│
└── Is this blocking a feature I need to build?
    ├── YES → Refactor in a separate PR, then build the feature
    └── NO → Add to tech debt backlog with priority score
```

### AI Decision Tree

```
QUESTION: Should I use AI for this feature?
│
├── Is the task well-defined with clear rules?
│   ├── YES → Use traditional code. AI is unnecessary overhead.
│   └── NO → AI might be appropriate. Continue.
│
├── Is the task about natural language understanding or generation?
│   └── YES → AI is likely the right tool
│
├── Is accuracy above 95% required?
│   ├── YES → AI with human-in-the-loop validation
│   └── NO → AI with automated validation may suffice
│
├── Can the output be structurally validated?
│   ├── YES → Safe to proceed with validation guardrails
│   └── NO → High risk. Consider alternative approaches.
│
├── Is the cost per invocation acceptable?
│   ├── YES → Proceed
│   └── NO → Can results be cached? Can a smaller model work?
│
└── Is the failure mode acceptable?
    ├── YES → Deploy with monitoring
    └── NO → Add fallback to non-AI path
```

### Localization Decision Tree

```
QUESTION: How should I handle this text?
│
├── Is this user-facing text?
│   ├── YES → Externalize to translation resource file
│   └── NO → Keep inline (internal logs, developer tools, code comments)
│
├── Does the text contain variables?
│   └── YES → Use parameterized template: t('key', { var: value })
│
├── Does the text involve counts?
│   └── YES → Use ICU MessageFormat with plural rules
│
├── Does the text involve dates, times, or numbers?
│   └── YES → Use Intl formatting APIs
│
└── Is this a domain-specific term?
    └── YES → Add to glossary. Lock the translation.
```

### Security Decision Tree

```
QUESTION: Is this change secure?
│
├── Does it handle user input?
│   └── YES → Validate, sanitize, and escape at the boundary
│
├── Does it access data?
│   └── YES → Verify authorization (not just authentication)
│       Is the user allowed to access THIS specific resource?
│
├── Does it store sensitive data?
│   └── YES → Encrypt at rest. Hash passwords. Never store PII unnecessarily.
│
├── Does it call an external service?
│   └── YES → Use HTTPS. Validate certificates. Set timeouts.
│
├── Does it add a new dependency?
│   └── YES → Check for known vulnerabilities. Review maintainership.
│
└── Does it change authentication or authorization logic?
    └── YES → Requires dedicated security review before merge.
```

### Performance Decision Tree

```
QUESTION: Is this a performance problem?
│
├── Have you measured it?
│   ├── YES → Continue
│   └── NO → Measure first. Do not guess.
│
├── Is it a database query?
│   ├── YES →
│   │   ├── Run EXPLAIN ANALYZE
│   │   ├── Check for missing indexes
│   │   ├── Check for N+1 queries
│   │   ├── Check for unnecessary columns
│   │   └── Check for missing pagination
│   │
│   └── NO ↓
│
├── Is it an API/network call?
│   ├── YES →
│   │   ├── Can it be cached?
│   │   ├── Can multiple calls be batched?
│   │   ├── Can calls be parallelized?
│   │   └── Can the response be paginated?
│   │
│   └── NO ↓
│
├── Is it a rendering issue?
│   ├── YES →
│   │   ├── Check for unnecessary re-renders
│   │   ├── Check component memoization
│   │   ├── Check bundle size
│   │   └── Check image optimization
│   │
│   └── NO ↓
│
└── Is it CPU or memory?
    └── YES →
        ├── Profile to find hot spots
        ├── Check for memory leaks
        ├── Check algorithmic complexity
        └── Consider background processing
```

---

## 25 Final Engineering Constitution

### Purpose

Summarize the permanent engineering beliefs that define this repository. These are the laws that every engineer and AI agent must follow. They are not guidelines. They are not suggestions. They are laws.

### The Laws

**Law 1: Maintainability Above All**
Every engineering decision must be evaluated against the question: "Will this make the system easier or harder to maintain?" Maintainability is the meta-quality that enables all other qualities.

**Law 2: Measure, Then Act**
No optimization without measurement. No feature without metrics. No deployment without monitoring. No architecture decision without data. Intuition informs hypotheses. Data informs decisions.

**Law 3: Simplicity Is the Ultimate Sophistication**
The best solution is the simplest one that correctly solves the problem. Complexity is a cost. Every abstraction, indirection, and generalization must justify its existence with concrete, proven need.

**Law 4: Code Is Communication**
Code is written once and read hundreds of times. Optimize for the reader. Names must reveal intent. Functions must do one thing. Files must tell a coherent story. Cleverness is a liability.

**Law 5: Failures Will Happen**
Design for failure. Handle errors explicitly. Set timeouts on every external call. Plan for rollback before every deployment. Test recovery before every migration. Hope is not a strategy.

**Law 6: The Customer Is the Compass**
Every line of code must trace back to a customer outcome. If a technical decision cannot be connected to customer value, it requires explicit justification. Technology serves people, not the reverse.

**Law 7: Own What You Build**
Engineers own their code from creation to production to retirement. This includes reliability, security, performance, monitoring, and documentation. There is no "ops team" to throw code over the wall to.

**Law 8: Break Nothing**
Backward compatibility is not optional. Consumers depend on our contracts. Breaking changes require versioning, deprecation periods, and migration guides. The cost of a breaking change is always greater than the cost of backward compatibility.

**Law 9: Security Is Non-Negotiable**
Never trust input. Never commit secrets. Never expose internals. Never skip authorization checks. Security is not a feature to be prioritized. It is a constraint that applies to every feature.

**Law 10: Automate the Repeated**
If a task is performed more than twice, automate it. Manual processes depend on human memory and are guaranteed to fail eventually. Automation is consistent, auditable, and scalable.

**Law 11: Make the Invisible Visible**
If you cannot observe it, you cannot operate it. Every service must emit structured logs, metrics, and traces. Every feature must be measurable. Every failure must be detectable.

**Law 12: Small Steps, Always**
Small commits. Small PRs. Small deployments. Small features. Small changes are reviewable, testable, deployable, and reversible. Large changes are none of these.

**Law 13: Tests Are the Specification**
Tests define what the system does. Tests enable refactoring. Tests prevent regressions. Code without tests is unverified, unreliable, and un-refactorable.

**Law 14: Document Decisions, Not Just Code**
Code shows how. Documentation shows why. ADRs preserve the reasoning behind decisions. Without documented reasoning, the next engineer will either blindly follow or blindly change.

**Law 15: Consistency Over Perfection**
A consistent codebase where everything follows the same patterns is more valuable than a codebase with isolated pockets of perfection surrounded by inconsistency.

**Law 16: AI Is a Tool, Not a Replacement**
AI augments engineering judgment. It does not replace it. AI output must be validated, tested, and reviewed with the same rigor as human-written code. Probabilistic systems require deterministic guardrails.

**Law 17: Respect the Rate of Change**
The hardest-to-change components (database schemas, public APIs, architecture decisions) deserve the most careful design. The easiest-to-change components (UI, formatting, copy) can be iterated quickly.

**Law 18: Leave It Better Than You Found It**
Every engineer who touches the codebase should improve it. Fix the warning. Rename the unclear variable. Add the missing test. Delete the dead code. Small improvements compound into massive quality gains.

---

## Appendix A: Expanded Section Guidance

### Purpose

Provide the Edge Cases, Tradeoffs, Engineering Notes, AI Instructions, and Future Scalability subsections that complete every section of this constitution.

---

### A-01: Engineering Philosophy — Extended

#### Edge Cases

- **Startup vs. Established Product**: In the earliest stages (pre-product-market-fit), speed of learning outweighs code quality. However, even at this stage, data integrity and security rules are non-negotiable. The moment product-market-fit is achieved, begin investing in maintainability.
- **Conflicting Stakeholder Priorities**: When product management demands speed and engineering demands quality, the resolution is always: ship the smallest correct increment. "Small and correct" satisfies both.
- **Legacy Systems**: When working with legacy code that violates these principles, do not attempt a wholesale rewrite. Apply the Strangler Fig pattern — build new functionality correctly and gradually migrate.
- **Open-Source Contributions**: When contributing to external open-source projects, follow the project's conventions, not this constitution. This constitution governs code in this repository only.

#### Future Scalability

This philosophy section is designed to be platform-agnostic. Whether the team moves to a new language, a new cloud provider, or a fundamentally different architecture, these thinking patterns remain valid. The only scenario that would require revision is a paradigm shift in how software is created — for example, fully autonomous AI engineering where human judgment is no longer in the loop.

---

### A-03: Product Engineering — Extended

#### Edge Cases

- **Infrastructure Work Without Direct Customer Impact**: Internal tooling, developer experience improvements, and infrastructure upgrades do not have direct customer JTBDs. For these, the "customer" is the engineering team. Define the JTBD from the engineer's perspective: "When I need to deploy a fix, I want the pipeline to complete in under 5 minutes, so I can restore service quickly."
- **Regulatory/Compliance Features**: Sometimes the JTBD is driven by legal requirements, not customer demand. The metric is "compliance achieved" and the counter-metric is "user friction introduced." Minimize friction while achieving compliance.
- **Technical Migration Projects**: When migrating from one technology to another (e.g., database migration), the product frame is: "When using the current system, engineers experience [pain]. After migration, they will experience [improvement], measured by [metric]."

#### Tradeoffs

| Situation | Product Pressure | Engineering Pressure | Resolution |
|-----------|-----------------|---------------------|------------|
| Ship fast vs. ship right | "Customers need it now" | "It's not ready" | Define the smallest version that is both shippable and correct |
| Build vs. buy | "Build it custom" | "Use an existing solution" | Buy/use when available. Build only when custom is a competitive advantage. |
| Feature vs. debt | "New feature drives revenue" | "Debt is slowing us down" | Allocate 80/20. Never go below 15% debt reduction. |
| Measure everything vs. ship | "We need metrics first" | "Just ship it and see" | Define one primary metric and one counter-metric. Ship with basic instrumentation. Iterate. |

#### Engineering Notes

Product engineering is not about engineers "thinking like product managers." It is about engineers understanding the business context well enough to make autonomous technical decisions that align with business goals. An engineer who understands the customer's problem will write better code than an engineer who only understands the ticket.

#### AI Instruction

When an AI agent is asked to build a feature, it must first articulate or confirm the JTBD. If the JTBD is not clear from the request, the agent must infer it from context or ask for clarification. The agent must never build a feature without understanding why it exists.

---

### A-04: Architecture — Extended

#### Edge Cases

- **Monolith-to-Services Migration**: Never do a "big bang" rewrite. Use the Strangler Fig pattern. Identify the highest-value, most independent bounded context. Extract it first. Prove the pattern works. Then continue incrementally.
- **Shared Database Across Services**: This is an anti-pattern, but sometimes unavoidable during migration. If two services share a database, one service must be the "owner" and the other accesses data through the owner's API, not directly through SQL.
- **Cross-Cutting Concerns**: Logging, authentication, and monitoring are cross-cutting concerns that do not fit neatly into bounded contexts. Handle them through middleware, interceptors, or shared libraries — never by copying the logic into every module.
- **Event Schema Evolution**: When using events for cross-boundary communication, event schemas will evolve. Use schema registries and versioned events. Consumers must tolerate unknown fields (open-closed principle for events).

#### Engineering Notes

Architecture is not decided once and forever. Architecture evolves. The key insight from evolutionary architecture is: make decisions reversible when possible, and invest heavily in decisions that are irreversible. Database schema choices are hard to reverse. API contracts are hard to reverse. Internal module boundaries are easy to change. Invest your design energy proportionally.

The single most important architectural principle for this repository is the dependency rule. If every engineer internalizes "dependencies point inward, domain knows nothing about infrastructure," 80% of architecture problems never occur.

#### Future Scalability

This architecture guidance is designed to scale from a single-developer project to a 100-person engineering organization. The modular monolith starting point provides the boundaries needed for team autonomy without the operational complexity of distributed systems. When scaling demands service extraction, the clean module boundaries make extraction surgical rather than traumatic.

---

### A-07: Testing — Extended

#### Edge Cases

- **Testing Third-Party Integrations**: For external services (payment processors, email providers, SMS gateways), use contract tests in CI and integration tests with sandbox environments. Never hit production APIs in tests.
- **Testing Time-Dependent Logic**: Never use `Date.now()` or `new Date()` directly. Inject a clock abstraction. In tests, use a fixed or controllable clock. This makes time-dependent tests deterministic.
- **Testing Concurrency**: Race conditions are among the hardest bugs to reproduce. Use stress tests with concurrent requests to uncover them. Use database isolation levels and optimistic locking to prevent them.
- **Testing Data Migrations**: Migration tests must verify: (1) the migration runs successfully on production-volume data, (2) the migrated data is correct, (3) the rollback migration works, (4) the running application is compatible with both the pre-migration and post-migration schema.
- **Testing Feature Flags**: Test both the "on" and "off" states of every feature flag. Test the transition from "off" to "on" and from "on" to "off." Test that the system behaves correctly when the feature flag service is unavailable.

#### Tradeoffs

| Situation | More Testing | Less Testing | Resolution |
|-----------|-------------|-------------|------------|
| Time pressure | Comprehensive test suite | Ship faster | Write tests for critical paths. Add edge case tests after shipping. |
| Prototype code | Full test coverage | Move fast, learn | Minimal tests for prototypes. Delete the prototype and rebuild with tests. |
| Generated code | Test generated output | Trust the generator | Test the generation inputs and the generated output behavior. Do not test internals. |
| Flaky test | Fix the root cause | Delete the test | Fix it. If unfixable within 48 hours, quarantine and track. Delete after 1 week if still unfixable. |

#### Engineering Notes

The most dangerous belief in testing is "more tests = better quality." Quality comes from testing the right things at the right level. One well-designed integration test that verifies an entire booking workflow provides more confidence than 50 unit tests that verify individual setters.

The second most dangerous belief is "100% coverage means no bugs." Coverage measures which code was executed, not whether the assertions are meaningful. A test with no assertions achieves coverage without verifying anything.

#### Future Scalability

As the codebase grows, test execution time will become a bottleneck. Plan for this:
1. Parallelize test execution from day one.
2. Use test sharding for large suites.
3. Run unit tests on every push. Run integration tests on PR merge. Run E2E tests on deployment to staging.
4. Invest in test infrastructure (test containers, test data factories, fixture management) early. This infrastructure pays dividends for years.

---

### A-08: APIs — Extended

#### Edge Cases

- **Bulk Operations**: When clients need to create, update, or delete many resources at once, provide a bulk endpoint (e.g., `POST /api/v1/appointments/bulk`) rather than requiring N individual requests. Bulk endpoints must report per-item success/failure.
- **Long-Running Operations**: For operations that take longer than 30 seconds, return `202 Accepted` immediately with a status URL. The client polls the status URL until the operation completes. Include an `estimatedCompletionTime` in the status response.
- **Partial Failures**: When a bulk operation partially succeeds, return `207 Multi-Status` with per-item status. Never return `200` when some items failed or `500` when some items succeeded.
- **API Versioning Across Databases**: When a new API version requires a schema change, the old API version must continue to work with the new schema. This means schema changes must be additive, not destructive.
- **Webhook Delivery**: When sending webhooks to external consumers, implement: delivery retries with exponential backoff, signature verification (HMAC), idempotency (consumers must handle duplicate deliveries), and a dead letter queue for permanently failing deliveries.

#### Tradeoffs

| Decision | REST | GraphQL | Resolution |
|----------|------|---------|------------|
| Simple CRUD | ✅ Natural fit | Overhead | REST |
| Complex nested queries | Multiple round trips | ✅ Single query | GraphQL for reads, REST for writes |
| Strict contracts | ✅ OpenAPI schema | Schema-defined | Both work. Use what the team knows. |
| Caching | ✅ HTTP caching native | Requires custom | REST for cache-heavy workloads |
| Multiple consumers with different needs | Multiple endpoints | ✅ Consumer-driven queries | GraphQL |

#### Engineering Notes

The best API is one that requires no documentation to use correctly. This is achieved through: consistent naming, predictable behavior, standard HTTP semantics, and clear error messages. If a developer needs to read the documentation to understand what `PATCH /appointments/:id` does, the API has failed.

API design is contract design. Treat every public API endpoint as a promise to every current and future consumer. Breaking that promise has a cost measured in trust, migration effort, and customer churn.

#### Future Scalability

APIs designed with these principles will scale across: multiple client applications (web, mobile, third-party integrations), multiple API versions, and multiple backend services. The key to future scalability is: version from day one, paginate from day one, and rate limit from day one. Adding these retroactively is a breaking change.

---

### A-09: Database — Extended

#### Edge Cases

- **Multi-Tenant Data Isolation**: If the system serves multiple tenants (e.g., multiple salons), enforce tenant isolation at the database level. Options: row-level security (PostgreSQL RLS), tenant ID in every query, or separate schemas per tenant. Row-level security is the safest because it prevents application-level bugs from leaking data.
- **Soft Deletes vs. Hard Deletes**: Default to soft deletes (`deletedAt` timestamp) for data that has business value or regulatory requirements. Use hard deletes only for truly temporary data (session tokens, OTP codes). Soft-deleted records must be excluded from all queries by default (use a global filter or middleware).
- **Large Table Operations**: `ALTER TABLE` on tables with millions of rows can lock the table for extended periods. Use `CREATE INDEX CONCURRENTLY` for indexes. Use background migrations for data transformations. Consider `pg_repack` for table restructuring without downtime.
- **JSON Columns**: JSONB in PostgreSQL is powerful but dangerous. Use JSONB for truly unstructured data (external API responses, user preferences). Never use JSONB for data you need to query, join, or enforce constraints on. If you find yourself writing `WHERE data->>'email' = ?`, that field belongs in its own column.
- **Time Zone Handling**: Store all timestamps as `TIMESTAMP WITH TIME ZONE` (timestamptz) in PostgreSQL. This stores the value in UTC internally and converts on display. Never use `TIMESTAMP WITHOUT TIME ZONE` — it creates ambiguity about which timezone the value represents.

#### Tradeoffs

| Decision | Normalize | Denormalize | Resolution |
|----------|-----------|-------------|------------|
| Data integrity is critical | ✅ Single source of truth | Data can drift | Normalize |
| Read performance is critical | Joins are expensive | ✅ Pre-joined data | Denormalize with sync mechanism |
| Schema evolves frequently | ✅ Easier to change | Must update copies | Normalize |
| Reporting/analytics queries | Complex joins | ✅ Flat tables | Denormalize into reporting tables |

#### Engineering Notes

The database is the most valuable and most dangerous component of any system. It is the most valuable because it contains the data that makes the business possible. It is the most dangerous because mistakes are hard to undo. A wrong index can be dropped. A wrong column can be removed. But deleted data without a backup is gone forever.

The single most impactful thing you can do for database performance is: understand your query patterns before designing your schema. The schema should serve the queries, not the other way around.

#### AI Instruction

When generating database schemas or Prisma models: always include `id`, `createdAt`, and `updatedAt` fields. Always define foreign key relationships explicitly. Always add `@@index` for foreign key columns and frequently filtered columns. Never use `String` for fields that should be enums. Never use `Json` for fields that need to be queried individually.

#### Future Scalability

PostgreSQL scales vertically to handle most workloads up to millions of rows per table. When approaching limits: use read replicas for read-heavy workloads. Use partitioning for time-series data. Use connection pooling for high-concurrency workloads. Only consider sharding or a different database when PostgreSQL's single-node performance is demonstrably insufficient for the workload — and measure before deciding.

---

### A-10: Performance — Extended

#### Edge Cases

- **Cold Start Performance**: Serverless functions, lazy-loaded modules, and fresh application starts have different performance characteristics than steady-state operation. Measure both. Optimize cold starts separately from hot paths.
- **Performance Under Degradation**: When a dependency is slow or failing, the system's performance profile changes dramatically. Test performance with simulated dependency degradation (timeouts, slow responses, error responses).
- **Client-Side Performance**: Server response time is only part of the user-perceived latency. Include client-side rendering, JavaScript execution, font loading, and image loading in performance budgets.
- **Batch vs. Real-Time**: Some operations that seem like they need to be real-time actually do not. Sending a confirmation email can be deferred by 30 seconds without affecting user experience. Generating a report can be done asynchronously. Question every "real-time" requirement.

#### Engineering Notes

The three laws of performance engineering:
1. **Don't optimize what you haven't measured.** Intuition about bottlenecks is wrong more than half the time.
2. **Optimize the biggest bottleneck first.** A 50% improvement in a function that takes 1ms saves 0.5ms. A 10% improvement in a query that takes 500ms saves 50ms. Always optimize the biggest contributor to total latency.
3. **Set a performance budget and enforce it.** Without a budget, performance degrades gradually until someone notices and declares an emergency. With a budget, degradation is caught immediately.

#### AI Instruction

When generating code that involves data access, API calls, or rendering: always consider the performance implications. Prefer pagination over loading all records. Prefer lazy loading over eager loading for large datasets. Prefer debounced inputs over real-time search for expensive queries. Always add a comment when a performance tradeoff is intentional.

#### Future Scalability

Performance requirements will increase as the user base grows. Design for 10x current load from day one by: paginating all list queries, indexing all frequent query patterns, caching hot paths, and using connection pooling. These low-cost practices prevent most performance crises before they occur.

---

### A-11: Security — Extended

#### Edge Cases

- **Internal Service-to-Service Communication**: Even internal services should authenticate each other. A compromised internal service should not be able to access other services without authentication. Use mutual TLS or service tokens.
- **File Uploads**: File uploads are a major attack surface. Validate file type server-side (not just the extension). Limit file size. Store uploaded files in a separate storage service (S3, etc.), not on the application server's filesystem. Generate random filenames — never use user-provided filenames directly.
- **Rate Limiting Authenticated Users**: Rate limits should apply to authenticated users as well as unauthenticated requests. A compromised or malicious authenticated user can still cause denial of service.
- **Third-Party OAuth**: When integrating third-party OAuth providers, validate tokens server-side. Never trust tokens provided by the client without verification. Check token expiration and revocation.
- **Admin Interfaces**: Admin interfaces must have stricter security controls: MFA required, IP allowlisting, audit logging of every action, and session timeouts shorter than user-facing sessions.

#### Tradeoffs

| Security Measure | Benefit | User Friction | Resolution |
|-----------------|---------|---------------|------------|
| MFA for all users | Strong security | Login friction | MFA for admin/sensitive actions. Optional for regular users. |
| CAPTCHA on forms | Bot prevention | User annoyance | Use invisible CAPTCHA or rate limiting instead. |
| Short session timeouts | Reduced attack window | Frequent re-login | Sliding window sessions. Shorter for admin. |
| IP allowlisting | Network-level security | Remote work friction | Allowlist for admin only. VPN for general access. |

#### Engineering Notes

Security is the one area where "we'll fix it later" is never acceptable. A security vulnerability discovered post-launch causes: data breaches (legal liability), customer trust erosion (revenue loss), regulatory fines, and reputation damage. The cost of fixing a security issue after launch is 10-100x the cost of preventing it during development.

The most common security mistake is not a clever attack — it is a simple misconfiguration: an S3 bucket left public, a default password left unchanged, or debug mode left enabled in production. Automate security configuration checks.

#### Future Scalability

Security requirements will increase over time as: the user base grows (more attractive target), regulations evolve (GDPR, SOC2, HIPAA), and attack sophistication increases. Build security automation from day one: dependency scanning in CI, secret scanning in pre-commit hooks, and automated penetration testing in staging.

---

### A-12: Reliability — Extended

#### Edge Cases

- **Cascading Failures**: When Service A depends on Service B, and Service B fails, Service A must not crash. Implement circuit breakers, timeouts, and fallback behavior. The failure should be contained, not propagated.
- **Database Failover**: When the primary database fails and a replica is promoted, there may be a brief period of data loss (up to the replication lag). Design for this: use synchronous replication for critical data (payments), accept async replication for non-critical data (analytics).
- **Partial System Failure**: The system should degrade gracefully when individual components fail. If the notification service is down, bookings should still be created — the notification can be sent later. Define which features are "core" (must always work) and which are "auxiliary" (can degrade).
- **Clock Skew**: In distributed systems, clocks on different machines are never perfectly synchronized. Do not rely on wall-clock ordering for causality. Use sequence numbers, version vectors, or a centralized ordering service for operations where order matters.

#### Engineering Notes

Reliability is not the same as uptime. Uptime measures whether the system is running. Reliability measures whether the system is delivering value. A system that is "up" but returning stale data, processing payments incorrectly, or losing messages is not reliable.

The error budget concept from Google SRE is the single most important mental model for reliability engineering. It transforms reliability from an absolute ("we must be 100% available") to a tradeoff ("we can be 99.9% available, and spend our 0.1% error budget on shipping features faster"). This makes reliability a business decision, not a religious one.

#### AI Instruction

When generating infrastructure code, service integrations, or external API calls: always include timeout configuration, retry logic with exponential backoff and jitter, circuit breaker patterns for critical dependencies, and fallback behavior for non-critical dependencies. Never generate an external call without a timeout.

#### Future Scalability

As the system grows, reliability challenges shift from single-server concerns (process crashes, disk full) to distributed-system concerns (network partitions, consensus failures, data inconsistency). The reliability patterns in this section (circuit breakers, error budgets, graceful degradation) apply at all scales. The specific implementations will evolve, but the principles remain constant.

---

### A-13: Observability — Extended

#### Edge Cases

- **High-Cardinality Metrics**: Metrics with high cardinality (e.g., per-user metrics, per-request-ID metrics) can overwhelm monitoring systems. Use sampling for high-cardinality data. Reserve full-cardinality metrics for dimensions with bounded values (status codes, endpoint names, error types).
- **PII in Logs**: Logs must never contain PII. Implement structured logging with a sanitization layer that redacts sensitive fields before writing. Common PII in logs: email addresses in URLs, phone numbers in error messages, names in debug output.
- **Observability of Scheduled Jobs**: Background jobs and cron tasks are invisible by default. Instrument them with: start/end timestamps, success/failure counts, duration metrics, and heartbeat monitoring (alert if a scheduled job does not run when expected).
- **Observability of Client-Side Errors**: Server-side observability is necessary but insufficient. Implement client-side error tracking (e.g., Sentry, LogRocket) to capture JavaScript errors, API call failures, and performance degradation experienced by actual users.

#### Engineering Notes

The difference between monitoring and observability: monitoring tells you "the error rate is 5%." Observability tells you "the error rate is 5% because the payment provider is returning 503 errors for customers in the EU region, which started 15 minutes ago after their latest deployment." Observability requires structured, contextual, correlated telemetry data — not just counters and gauges.

Invest in observability infrastructure early. It is much harder to add observability retroactively than to build it in from the start. The cost of not having observability is measured in hours of incident response time, lost revenue during outages, and engineer burnout from firefighting.

#### AI Instruction

When generating any server-side code: include structured logging for all significant operations (creation, modification, deletion, authentication, authorization failures). Always include the correlation/request ID. Never log at the DEBUG level in production code paths. Use INFO for business events, WARN for handled anomalies, ERROR for failures requiring attention.

---

### A-14: Documentation — Extended

#### Edge Cases

- **Documentation for Internal-Only Code**: Internal code requires documentation, but at a different level. Internal functions need JSDoc. Internal modules need a README explaining their purpose and API. Internal architecture decisions need ADRs. The audience is "the next engineer who touches this code."
- **Documentation During Rapid Iteration**: During prototyping or rapid iteration, lightweight documentation is acceptable: a README with "what this is" and "how to run it." Full documentation should be written when the code stabilizes.
- **Versioned Documentation**: When the API has multiple versions, documentation must exist for each supported version. Clearly mark which version the documentation describes. Use URL-based versioning for documentation sites.

#### Engineering Notes

Documentation has a half-life. The closer documentation is to the code, the longer its half-life. Code comments that describe "why" have the longest half-life because they are updated alongside the code. External wikis have the shortest half-life because they are maintained separately and quickly drift from reality.

The most valuable documentation is: (1) Architecture Decision Records, because they explain why the system is the way it is; (2) Runbooks, because they reduce incident response time from hours to minutes; (3) API documentation with examples, because they enable consumers to integrate without asking questions.

#### AI Instruction

When an AI agent creates a new module, file, or significant function: always generate inline documentation (JSDoc/TSDoc for exports, comments for non-obvious logic). When creating a new feature directory, generate a README.md explaining the feature's purpose, architecture, and key decisions. When introducing a new pattern or technology, suggest creating an ADR.

---

### A-15: Git — Extended

#### Edge Cases

- **Merge Conflicts in Lock Files**: Lock file conflicts (e.g., `package-lock.json`) should be resolved by deleting the lock file and regenerating it (`npm install`), not by manually editing the lock file.
- **Reverting a Merge Commit**: Reverting a merge commit is complex. Use `git revert -m 1 <merge-commit-sha>`. Be aware that this creates a "revert commit" that will prevent the reverted branch from being merged again without further action. Document this in the PR.
- **Force Pushes**: Force pushes to shared branches are prohibited. Force pushes to personal feature branches are acceptable only before the first review.
- **Large Binary Files**: Never commit large binary files to git. Use Git LFS for assets that must be versioned, or store them in object storage (S3) and reference them by URL.
- **Sensitive Data in Git History**: If a secret is accidentally committed, it must be treated as compromised. Rotate the secret immediately. Use `git filter-branch` or BFG Repo-Cleaner to remove it from history. Force push the cleaned history (this is the one exception to the force push prohibition).

#### Engineering Notes

Git history is a form of documentation. A clean git history tells the story of how the system evolved. Each commit message explains a decision. The diff shows the implementation. Together, they provide context that no other form of documentation can.

Squash merging for feature branches creates clean history at the cost of losing individual commit detail. This is the right tradeoff for most feature work. For large, multi-step changes, consider a merge commit with well-structured individual commits to preserve the step-by-step narrative.

---

### A-16: CI/CD — Extended

#### Edge Cases

- **CI Flakiness**: A flaky CI pipeline is a team productivity disaster. Every engineer retries builds "just in case." Trust erodes. Real failures are missed. Track CI reliability as a metric. Target > 99% reliability (non-flaky passes for green code).
- **Long CI Pipelines**: If CI takes > 10 minutes, developers will push fewer commits, batch more changes, and create larger PRs — all of which decrease quality. Invest in CI speed: parallelize tests, cache dependencies, use incremental builds.
- **Deployment to Multiple Environments**: Use the same artifact for all environments. Configure behavior through environment variables, not build-time flags. The artifact deployed to staging must be the same artifact deployed to production.
- **Database Migrations in CI/CD**: Run migrations as a separate deployment step before the application deployment. This ensures the schema is updated before the new code expects it. If migration fails, the deployment should not proceed.

#### Tradeoffs

| Decision | Speed | Safety | Resolution |
|----------|-------|--------|------------|
| Skip tests for hotfix | ✅ Faster deploy | Risk regression | Run unit tests minimum. Skip E2E. Deploy with heightened monitoring. |
| Auto-deploy to prod | ✅ Continuous delivery | Risk of bad deploys | Auto-deploy to staging. Manual approval for prod. Graduate to auto as confidence builds. |
| Build on every push | Confidence | CI resource cost | Build on every push to feature branches. Full pipeline on PR to main. |

#### Engineering Notes

The CI/CD pipeline is the factory floor. If the factory floor is slow, unreliable, or broken, nothing of quality can be produced regardless of engineer talent. Investing in CI/CD infrastructure has one of the highest ROIs in software engineering.

Deploy frequency is a measure of engineering health. Teams that deploy frequently have: smaller changes (easier to review and debug), faster feedback loops (problems caught sooner), and lower risk per deployment (less surface area for failure).

#### AI Instruction

When generating CI/CD configuration: always include dependency caching, parallel test execution, type checking before testing, and clear stage separation. Never generate a pipeline that runs tests without first checking types and lint. Never generate a deployment step without a rollback mechanism.

---

### A-17: UX Engineering — Extended

#### Edge Cases

- **Offline Behavior**: Define what happens when the network is unavailable. At minimum: show a clear "offline" indicator. Ideal: queue actions locally and sync when connectivity returns. Never silently fail with no feedback.
- **Slow Connections**: Test the application on throttled connections (3G, high latency). Loading indicators should appear, data should load progressively, and the UI should remain usable during loading.
- **Large Datasets in UI**: When displaying lists that could contain thousands of items: use virtual scrolling or pagination. Never render thousands of DOM elements simultaneously.
- **Touch vs. Mouse Input**: Do not assume mouse input. Touch targets must be 44x44px minimum. Hover states must have tap equivalents. Context menus must have mobile alternatives.
- **Concurrent Editing**: When two users might edit the same resource simultaneously, implement optimistic concurrency control. Show a conflict resolution UI when a save fails due to a stale version.

#### Tradeoffs

| UX Goal | Tension With | Resolution |
|---------|-------------|------------|
| Rich animations | Performance | Use CSS transforms (GPU-accelerated). Respect `prefers-reduced-motion`. |
| Instant feedback | Data consistency | Optimistic UI with server reconciliation. |
| Clean design | Information density | Progressive disclosure. Show essentials. Reveal details on demand. |
| Accessibility | Visual design | Accessible designs are better designs. They force clarity. Never sacrifice accessibility. |

#### Engineering Notes

The most impactful UX engineering investment is not the design system — it is error handling. The difference between a frustrating product and a delightful product is what happens when things go wrong. Generic "Something went wrong" errors are the single most common UX failure in software. Every error state should tell the user: what happened, why, and what they can do about it.

#### AI Instruction

When generating UI components: always include three states: loading, success/content, and error. Always include empty states with call-to-action guidance. Always use semantic HTML. Always ensure keyboard navigation works. Never generate a form without inline validation. Never generate a submit button that does not disable during submission.

---

### A-18: Localization Engineering — Extended

#### Edge Cases

- **Text Expansion**: Translated text is often 30-50% longer than English source text. UI layouts must accommodate this expansion without breaking. Test with pseudo-localization (artificially expanded strings) during development.
- **Bi-Directional Text (BiDi)**: When RTL and LTR text appear in the same string (e.g., an Arabic sentence containing an English brand name), the Unicode BiDi algorithm handles rendering. Test these mixed-direction scenarios explicitly.
- **Locale-Specific Business Logic**: Some business rules vary by locale (e.g., tax calculations, age of majority, legal holidays). These must not be hardcoded. Use locale-aware configuration.
- **Translation Context**: The same English word can have different translations depending on context. "Book" (noun) vs. "Book" (verb) translate differently in most languages. Provide context strings for translators with every translation key.
- **Memory Poisoning**: When using Translation Memory (TM), incorrect translations can poison the memory and propagate to all future translations using that segment. Implement TM validation processes and periodic audits.

#### Engineering Notes

Localization is one of the most underestimated engineering challenges. It touches every layer of the stack: UI layout (RTL support), data storage (Unicode), business logic (locale-specific rules), and content (translation management). The cost of adding localization support after the fact is 5-10x the cost of building it in from the start.

The most common localization bug is string concatenation. In English, "You have 3 appointments" seems simple to construct from parts. But in many languages, the word order, the plural form of "appointments," and even the word "have" change based on the number. Use ICU MessageFormat and let the localization framework handle the complexity.

#### Future Scalability

As the application expands to new markets, localization requirements will grow from simple text translation to: locale-specific date/time/currency formatting, locale-specific UI layouts (RTL), locale-specific content (images, examples, default data), and locale-specific legal requirements. The externalization and parameterization patterns defined in this section provide the foundation for all of these.

---

### A-19: AI Engineering — Extended

#### Edge Cases

- **Prompt Injection**: Users may attempt to inject instructions into prompts through their input. Always sanitize user input that is included in prompts. Use delimiters to separate instructions from user data. Consider XML tags or clear boundary markers to isolate user content.
- **Token Limits**: When the context window is exceeded, the AI silently drops information. Implement token counting before API calls. If the context is too large, use summarization or chunking strategies to stay within limits.
- **Model Deprecation**: AI providers deprecate models on schedules that may not align with your release cycles. Abstract the model identifier behind configuration. Monitor provider deprecation notices. Test with new models before the old ones are removed.
- **Non-English Prompts**: LLMs perform differently in non-English languages. If the application serves multilingual users, test prompt quality in every supported language. Consider translating prompts to English for processing, then translating results back.
- **Determinism Across Providers**: Even at `temperature: 0`, different models from different providers produce different outputs for the same prompt. Never rely on exact output matching across models. Use semantic evaluation (meaning-based comparison) instead.
- **Rate Limiting from Providers**: AI API providers impose rate limits. Implement client-side rate limiting, request queuing, and graceful degradation when rate limits are hit. Never let a rate limit error propagate to the end user as a raw error.

#### Tradeoffs

| Decision | Use AI | Use Traditional Code | Resolution |
|----------|--------|---------------------|------------|
| Classification with < 20 categories | Overhead of AI | ✅ Rule-based if rules are clear | Use rules if categories are well-defined. Use AI if categories are fuzzy. |
| Text generation | ✅ Natural language output | Template-based | AI for dynamic, personalized content. Templates for structured, repetitive content. |
| Data extraction from unstructured text | ✅ AI excels here | Regex is brittle | AI with structured output validation. |
| Decision-making with clear rules | Unnecessary risk | ✅ Deterministic code | Never use AI for decisions that can be made deterministically. |

#### Engineering Notes

The cardinal sin of AI engineering is treating AI as a black box. Every AI-powered feature must have: a clear specification of expected behavior, a measurable evaluation metric, a fallback for when AI fails, and monitoring for output quality. AI systems that are deployed without these guardrails degrade silently and unpredictably.

The second cardinal sin is optimizing prompts without evaluation sets. Prompt changes that "feel better" to the engineer may actually degrade quality for edge cases. Always measure prompt changes against a curated evaluation set with diverse examples.

Context engineering is more important than prompt engineering. A mediocre prompt with excellent context (relevant documents, clear constraints, good examples) outperforms an excellent prompt with poor context every time.

#### Future Scalability

AI capabilities are advancing rapidly. This section's principles — versioned prompts, structured evaluation, deterministic guardrails, cost monitoring, human-in-the-loop for high-stakes decisions — remain valid regardless of which models are available. The specific model recommendations will change. The engineering discipline around AI integration must not.

---

## Appendix B: Cross-Cutting Concerns

### Purpose

Address engineering concerns that span multiple sections and require coordinated attention.

### B-01: Error Handling Strategy

Error handling is the most cross-cutting concern in software engineering. A consistent error handling strategy must span all layers.

**Layer-by-Layer Error Handling**:

| Layer | Responsibility | Output |
|-------|---------------|--------|
| **Domain** | Throw domain-specific errors with codes | `BookingConflictError`, `InvalidTimeSlotError` |
| **Application** | Catch domain errors, map to appropriate responses | Error DTOs with codes and messages |
| **Infrastructure** | Catch infrastructure errors (DB, network), wrap in application errors | Log details, return generic error |
| **API** | Format errors per API standard (RFC 9457) | HTTP response with proper status code |
| **UI** | Display user-friendly error messages | Toast, inline error, error page |

**Rules**:

1. Never let infrastructure errors (Prisma errors, network errors, file system errors) leak to the client.
2. Every error layer must add context, not remove it. Log the full context server-side. Return only safe context client-side.
3. Define a finite set of error codes for the application. Document them. Use them consistently.
4. Unexpected errors (errors not explicitly handled) must trigger alerts. They indicate a gap in error handling.

### B-02: State Management Strategy

State management touches UI, API, database, and cache layers. A consistent strategy prevents the most common class of bugs: stale state, inconsistent state, and phantom state.

**Principles**:

1. **Single Source of Truth**: Every piece of state has exactly one authoritative source. All other representations are caches that can be invalidated.
2. **Server State vs. Client State**: Server state (data from the database) is managed differently from client state (UI state). Use server-state management tools (React Query, SWR) for server state. Use local state for UI state.
3. **Optimistic Updates**: For operations that will almost certainly succeed (changing a name, toggling a setting), update the UI immediately and reconcile with the server response. For operations that might fail (payment processing, resource reservation), wait for server confirmation.
4. **State Synchronization**: When multiple clients view the same data, define the synchronization strategy: polling (simple, wasteful), WebSocket push (real-time, complex), or stale-while-revalidate (good enough for most cases).

### B-03: Concurrency and Race Conditions

Concurrency bugs are among the hardest to detect, reproduce, and fix. They manifest intermittently and often only under load.

**Rules**:

1. **Idempotent Operations**: Design all write operations to be idempotent. A retried request must produce the same result as the original request.
2. **Optimistic Concurrency Control**: For resources that might be edited concurrently, use a version field. The update request includes the expected version. If the version does not match, the update is rejected with a `409 Conflict`.
3. **Database-Level Locking**: For critical operations (inventory reduction, balance updates), use `SELECT FOR UPDATE` to lock the row during the transaction. Keep the transaction short.
4. **Queue-Based Processing**: For operations that must be processed exactly once and in order, use a message queue with guaranteed delivery and ordered consumption.
5. **Deduplication**: For any operation triggered by external events (webhooks, messages), implement deduplication using a unique event ID stored in the database.

### B-04: Data Lifecycle Management

Data is not permanent. Every piece of data has a lifecycle: creation, active use, archival, and deletion.

**Rules**:

1. **Data Retention Policy**: Define how long each type of data is retained. Transactional data: minimum required by regulation. Logs: 90 days by default. Analytics: indefinite but aggregated after 1 year.
2. **Archival Strategy**: Data accessed less than once per quarter should be archived. Archived data should be queryable but may have higher latency.
3. **Deletion Strategy**: Implement proper data deletion workflows. Soft delete first. Hard delete after retention period. Cascade deletes to related records. Verify no orphaned records remain.
4. **GDPR Right to Erasure**: If the application serves EU users, implement a data erasure workflow that identifies and removes all personal data for a given user across all tables and systems.

### B-05: Dependency Management Strategy

Every external dependency is a liability. It introduces: upgrade risk, security risk, maintenance risk, and abandonment risk.

**Rules**:

1. **Evaluate Before Adding**: Before adding a dependency, evaluate: Is it actively maintained (commits in last 6 months)? Does it have a security policy? How many transitive dependencies does it introduce? Could this functionality be implemented in less than 50 lines?
2. **Pin Versions**: Use exact version pinning in lockfiles. Update dependencies on a regular schedule (weekly for security patches, monthly for minor versions, quarterly for major versions).
3. **Audit Regularly**: Run `npm audit` (or equivalent) weekly. Address critical and high vulnerabilities within 48 hours. Address moderate vulnerabilities within one sprint.
4. **Minimize the Dependency Tree**: Prefer dependencies with fewer transitive dependencies. A single dependency that pulls in 200 packages introduces 200 potential security vulnerabilities.
5. **Have a Replacement Plan**: For every critical dependency, know what the replacement would be if the dependency were abandoned. Document this in the ADR that justified adding the dependency.

---

## Appendix C: Technology-Specific Guidance

### Purpose

Provide technology-specific implementation guidance for the primary technologies used in this repository. These guidelines supplement the technology-agnostic principles above.

### C-01: TypeScript Guidance

**Rules**:

1. **Strict Mode**: Always use `strict: true` in `tsconfig.json`. This enables `strictNullChecks`, `noImplicitAny`, and other safety features.
2. **Type Inference**: Let TypeScript infer types when the inference is clear and unambiguous. Annotate explicitly when inference would be unclear to a reader.
   - Good: `const count = items.length;` (inference is obvious)
   - Good: `function getUser(id: string): Promise<User | null>` (return type annotation helps readers)
   - Bad: `const count: number = items.length;` (redundant annotation)
3. **Union Types Over Enums**: Prefer union types (`type Status = 'active' | 'inactive' | 'suspended'`) over TypeScript enums for most use cases. Enums generate runtime JavaScript code. Union types are compile-time only.
4. **`unknown` Over `any`**: When the type is truly unknown, use `unknown` and narrow with type guards. `any` disables type checking entirely. `unknown` forces you to verify the type before using the value.
5. **Branded Types for Domain IDs**: Use branded types to prevent accidental ID mixups:

```typescript
type CustomerId = string & { readonly __brand: 'CustomerId' };
type AppointmentId = string & { readonly __brand: 'AppointmentId' };

// This prevents: getAppointment(customerId) — a compile-time error
```

6. **Discriminated Unions for State Machines**: Model state machines as discriminated unions:

```typescript
type BookingState =
  | { status: 'pending'; createdAt: Date }
  | { status: 'confirmed'; confirmedAt: Date; confirmedBy: StaffId }
  | { status: 'cancelled'; cancelledAt: Date; reason: string }
  | { status: 'completed'; completedAt: Date; rating?: number };
```

7. **Zod for Runtime Validation**: Use Zod schemas for validating external input (API requests, environment variables, webhook payloads). Zod provides both runtime validation and TypeScript type inference from a single schema definition.

### C-02: React / Next.js Guidance

**Rules**:

1. **Server Components by Default**: In Next.js App Router, all components are Server Components by default. Only add `'use client'` when the component needs: event handlers, state (useState/useReducer), effects (useEffect), or browser-only APIs.
2. **Data Fetching**: Fetch data in Server Components using `async/await`. Use Server Actions for mutations. Avoid client-side `useEffect` for data fetching — use React Query or SWR if client-side fetching is necessary.
3. **Component Hierarchy**: Structure components in this hierarchy:
   - **Page** (`page.tsx`): Route entry point. Fetches data. Passes to layout.
   - **Layout** (`layout.tsx`): Shared structure across pages.
   - **Feature Components**: Business-specific UI (e.g., `BookingCalendar`, `StaffSchedule`).
   - **UI Components**: Reusable, domain-agnostic (e.g., `Button`, `Modal`, `DataTable`).
4. **State Management**: For server state: React Query / SWR. For local UI state: `useState`. For shared UI state: React Context (with caution — avoid putting rapidly-changing state in context). For URL state: `useSearchParams`.
5. **Error Boundaries**: Wrap every page and every major feature section in an error boundary. Error boundaries must show a user-friendly error message with a retry option, not a blank screen.
6. **Loading States**: Use `loading.tsx` files for route-level loading states. Use Suspense boundaries for component-level loading states. Show skeleton screens, not spinners.

### C-03: Prisma / Database Guidance

**Rules**:

1. **Schema as Source of Truth**: The Prisma schema is the single source of truth for the database structure. All schema changes go through Prisma migrations.
2. **Relation Loading**: Always specify which relations to include in queries. Default to not loading relations. Use `include` or `select` explicitly.
   - Good: `prisma.appointment.findMany({ include: { customer: true } })`
   - Bad: Relying on a global middleware that auto-includes all relations
3. **Transaction Scope**: Use Prisma's `$transaction` for operations that must be atomic. Keep transactions small. Never perform API calls or heavy computation inside a transaction.
4. **Query Optimization**: Use `select` instead of `include` when you only need specific fields from a relation. Use `findFirst` instead of `findMany` when you expect one result. Use `count` instead of fetching all records and counting in JavaScript.
5. **Seed Data**: Maintain seed scripts for development and testing. Seed scripts must be idempotent (safe to run multiple times). Use `upsert` for seeding.

---

## Appendix D: Engineering Maturity Model

### Purpose

Provide a self-assessment framework for measuring engineering maturity across the dimensions defined in this constitution.

### Maturity Levels

| Level | Name | Description |
|-------|------|------------|
| 1 | **Reactive** | No standards. Firefighting is the norm. Quality depends on individual talent. |
| 2 | **Defined** | Standards exist but are inconsistently followed. Some automation. Some testing. |
| 3 | **Measured** | Standards are followed and enforced through automation. Metrics are collected. Reviews are rigorous. |
| 4 | **Optimized** | Standards are continuously improved based on data. Proactive risk management. Blameless postmortems drive improvement. |
| 5 | **Elite** | Engineering excellence is a competitive advantage. Systems self-heal. Deployments are non-events. Knowledge is systematically preserved and transferred. |

### Dimension Assessment

| Dimension | L1 Indicator | L3 Indicator | L5 Indicator |
|-----------|-------------|-------------|-------------|
| **Code Quality** | No linting | Automated linting + review | Static analysis catches business logic errors |
| **Testing** | No tests | 80% coverage, CI enforcement | Mutation testing, property-based testing |
| **CI/CD** | Manual deployment | Automated CI, manual deploy | Auto-deploy with progressive rollout |
| **Observability** | `console.log` | Structured logging + metrics | Full distributed tracing + business metrics |
| **Security** | Ad hoc | SAST/DAST in CI | Threat modeling, automated pen testing |
| **Documentation** | None | README + ADRs | Living architecture docs + runbooks |
| **Reliability** | Hope | SLOs defined | Error budgets drive release decisions |
| **AI Engineering** | Raw API calls | Versioned prompts + evals | Continuous evaluation + automated guardrails |

---

### Ratification

This Engineering Constitution is effective immediately. All current and future code in this repository must comply with the principles, rules, and guardrails defined herein.

Amendments to this document require:
1. An RFC documenting the proposed change and the problem it solves
2. Review by at least two senior engineers or domain experts
3. Evaluation against the constitution's own principles (does the amendment increase engineering quality?)
4. Documentation of the reasoning, alternatives considered, and expected impact
5. Update to all affected checklists, decision trees, and guardrails
6. Communication to all engineers and AI agents operating in the repository

**Versioning**: This document follows SemVer. Section additions are MINOR versions. Principle changes are MAJOR versions. Typo fixes and clarifications are PATCH versions.

**Enforcement**: These rules are enforced through:
- Automated checks (linting, type checking, test coverage, security scanning)
- Code review (reviewers are expected to verify compliance with relevant sections)
- Architecture review (significant changes require review against Section 04)
- Postmortem analysis (incidents must reference which constitution principles were violated)

**Exceptions**: Any exception to a rule in this document must be:
1. Documented in an ADR
2. Approved by a senior engineer
3. Time-boxed (not permanent)
4. Tracked for resolution

**This document is the law. Write accordingly.**

---

*Engineering Constitution v1.0.0 — Established July 2026*
*Total Sections: 25 + 4 Appendices*
*Governing Scope: All code, architecture, process, and AI operations in this repository*
