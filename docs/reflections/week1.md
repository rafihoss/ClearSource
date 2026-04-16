# Week 1 Reflection

## Learning
- Established a full App Router + Prisma + service-layer structure quickly.
- Clarified how to enforce admin-only final verdicts while still automating inquiry delivery.

## Challenges
- Balancing immediate automation with safe manual review controls.
- Designing status transitions that remain simple but auditable.

## Victories
- End-to-end mocked vertical slice implemented (submit -> automate -> review -> verdict).
- Documentation scaffolding added early (ADRs + reflections).

## Additional notes
- Next milestone should replace process-local async execution with durable background jobs.
