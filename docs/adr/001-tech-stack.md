# ADR 001: Technology Stack for InnovatEPAM Portal

- Status: Accepted
- Date: 2026-02-24

## Context

The InnovatEPAM Portal is being built as an employee innovation management platform. The first target is a fast and maintainable MVP with low operational overhead, simple local development, and clear testing standards.

## Decision

### Backend
We will use **Node.js** with **Express.js** to accelerate MVP development and keep API/service structure simple and well-known.

### Database
We will use **SQLite** because it requires no separate server setup and fits MVP scope and local-first development.

### Frontend
We will use **Vanilla HTML/CSS/JavaScript** to reduce complexity. If server-side rendering is needed, a simple templating engine such as **EJS** may be used.

### Testing
We will use:
- **Jest** for Unit and Integration testing
- **Stryker** for Mutation Testing

## Consequences

### Positive
- Faster onboarding and implementation for MVP
- Minimal infrastructure requirements
- Lower setup friction in local/dev environments
- Strong quality baseline through unit, integration, and mutation testing

### Trade-offs
- SQLite may require migration to a server database for high concurrency and scaling
- Vanilla frontend may require future migration if UI complexity grows

## Notes

This ADR is the baseline stack decision for MVP. Any future change to these choices must be recorded in a new ADR.