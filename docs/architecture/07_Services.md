# AdoreU Technical Architecture: Services

This document catalogs the domain services that encapsulate AdoreU's business logic. Services are the primary consumers of Repositories and the primary actors for Server Actions.

## Scheduling Domain
- `appointment.service.ts`: Core booking logic.
- `availability.service.ts`: Calculates free slots based on staff hours and resource availability.
- `scheduling-optimizer.service.ts` & `rebook-prediction.service.ts`: AI-assisted scheduling.
- `calendar-engine.service.ts`: Feeds the drag-and-drop calendar UI.

## Today Domain
- `today-floor.service.ts`, `today-pulse.service.ts`: Feeds live operational metrics.
- `today-mission.service.ts`: Generates and manages daily tasks for staff.
- `today-orchestrator.service.ts`: Aggregates the entire "Today" view.

## Intelligence Domain (Highly Complex)
- **Core Pipelines**: `decision-tracker.service.ts`, `intelligence-pipeline.service.ts`, `decision-engine.service.ts`.
- **Agents**: `llm-gateway.service.ts` (OpenAI proxy), `concierge.service.ts`, `nl-command.service.ts`.
- **Engines**: `revenue-intelligence.service.ts`, `capacity-intelligence.service.ts`, `retention-intelligence.service.ts`.
- **Forecasting**: `demand-forecasting.service.ts`, `forecast.service.ts`, `risk.service.ts`.
- **Purpose**: Analyzes workspace data to proactively generate insights (e.g., "You have 3 staff idle tomorrow, run a promotion").

## Catalog & Inventory Domain
- `inventory.service.ts`, `purchase-order.service.ts`: Core stock control.
- `service.service.ts`, `product.service.ts`, `membership.service.ts`: Catalog management.

## Guest / CRM Domain
- `customer.service.ts`, `health.service.ts`, `health-scoring.service.ts`: Manages customer LTV, churn risk, and profiles.
- `timeline.service.ts`, `timeline-stream.service.ts`: Aggregates all customer history (visits, purchases, emails) into a unified feed.

## Revenue Domain
- `checkout.service.ts`, `payment.service.ts`, `invoice.service.ts`: Core POS transaction handling.
- `settlement.service.ts`, `ledger.service.ts`: Daily till tracking and accounting.

## Team Domain
- `team.service.ts`: General staff management.
- `staff-intelligence.service.ts`: Analyzes staff performance metrics.

## Communication & Automation Domain
- `automation-orchestrator.service.ts`: Event-driven trigger evaluations (e.g., "Send SMS 2 hours before appointment").
- `communication.service.ts`, `campaign.service.ts`: Messaging dispatch.

## Platform Services
- `workspace.service.ts`: Core tenant management.
- `semantic-search.service.ts`: AI-driven search capabilities.
- `gdpr.service.ts`, `audit.service.ts`: Compliance logging.

## Architectural Notes
- Services often orchestrate multiple repositories.
- Heavily relies on Dependency Injection patterns or singletons for instantiating complex intelligence engines.
- **Risk**: Circular dependencies between `intelligence` and operational domains (`scheduling`/`revenue`) must be carefully monitored.
