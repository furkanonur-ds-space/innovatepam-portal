# Specification 003: Evaluation Workflow (MVP Final Phase)

## Purpose

This document defines the MVP final-phase requirements for evaluating submitted ideas.
All requirements are normative, testable, and aligned with the project constitution.

## User Story

As an admin, I want to evaluate submitted ideas by accepting or rejecting them and leaving a comment, so that each idea receives a clear review outcome.

## Scope

In scope:
- Idea status lifecycle for evaluation
- Admin-only evaluation action
- Mandatory evaluation comment by admin
- Persisting evaluation metadata
- Listing/reading evaluated idea state

Out of scope (MVP final phase):
- Multi-step approval chains
- Re-open/re-evaluate workflow after final decision
- Scoring/ranking model
- Notification delivery channels (email/push/in-app)

## Definitions

- Evaluation: Admin decision applied to an idea with final status and comment.
- Reviewer: Authenticated user with `admin` role performing evaluation.
- Evaluation comment: Non-empty textual note left by reviewer while deciding.
- Final statuses: `accepted` and `rejected`.
- Pre-evaluation statuses: `submitted` and `under review`.

## Status Model

Allowed statuses in MVP:
- `submitted`
- `under review`
- `accepted`
- `rejected`

Allowed transitions:
- `submitted` -> `under review`
- `submitted` -> `accepted`
- `submitted` -> `rejected`
- `under review` -> `accepted`
- `under review` -> `rejected`

Disallowed transitions:
- any transition from `accepted` to another status
- any transition from `rejected` to another status
- `accepted` -> `rejected`
- `rejected` -> `accepted`

## Acceptance Criteria

### AC1: Default Evaluation State

#### AC1.1 New Idea Initial Status
GIVEN a valid idea is created
WHEN persistence is completed
THEN the idea status MUST be `submitted` by default.

#### AC1.2 No Initial Evaluation Comment
GIVEN a newly created idea in `submitted`
WHEN it is returned from API/service
THEN evaluation comment MUST be `null` (or absent by contract), and no reviewer metadata is set.

### AC2: Admin-Only Evaluation Action

#### AC2.1 Authorized Role
GIVEN an evaluation request is sent
WHEN requester role is `admin`
THEN the system MUST allow evaluation flow to continue.

#### AC2.2 Unauthorized Role
GIVEN an evaluation request is sent
WHEN requester role is not `admin`
THEN the system MUST reject with authorization error and MUST NOT change idea state.

### AC3: Evaluate Idea (Accept/Reject + Comment)

#### AC3.1 Valid Decisions
GIVEN an admin evaluates an idea currently in `submitted` or `under review`
WHEN decision is `accepted` or `rejected`
AND comment is non-empty after trim
THEN the system MUST persist the decision and comment successfully.

#### AC3.2 Required Comment
GIVEN an admin sends decision `accepted` or `rejected`
WHEN comment is missing, empty, or whitespace-only
THEN the request MUST be rejected with validation error.

#### AC3.3 Under Review Option
GIVEN an admin starts review without final decision
WHEN decision payload requests `under review`
THEN system MUST set status to `under review` and MUST NOT require final-decision comment.

### AC4: Final-State Immutability

#### AC4.1 Accepted Is Final
GIVEN an idea status is `accepted`
WHEN any further evaluation request is sent
THEN request MUST be rejected and status MUST remain `accepted`.

#### AC4.2 Rejected Is Final
GIVEN an idea status is `rejected`
WHEN any further evaluation request is sent
THEN request MUST be rejected and status MUST remain `rejected`.

### AC5: Read Model Fields

#### AC5.1 Evaluation Fields in Idea View
GIVEN an idea exists
WHEN retrieved from listing or detail response
THEN response MUST include at least:
- `status`
- `evaluationComment` (nullable)
- `evaluatedBy` (nullable)
- `evaluatedAt` (nullable)

#### AC5.2 Final Decision Metadata
GIVEN an idea is accepted or rejected
WHEN read after successful evaluation
THEN `evaluatedBy` and `evaluatedAt` MUST be present and non-null.

## Edge Cases

### EC1: Unknown Status Value
GIVEN evaluation payload contains unsupported status value
WHEN validation runs
THEN request MUST be rejected with exact validation error for invalid status.

### EC2: Missing Idea
GIVEN requested idea id does not exist
WHEN evaluation endpoint is called
THEN system MUST return not-found error and MUST NOT create side effects.

### EC3: Idempotent Same-State Request
GIVEN idea already has target status and same comment in final state
WHEN same evaluation request is retried
THEN system MUST respond deterministically (conflict or no-op by contract) and MUST NOT duplicate side effects.

## Error Scenarios

### ES1: Authorization Failure
GIVEN non-admin user calls evaluation endpoint
WHEN authorization is checked
THEN system MUST return authorization error and must not mutate data.

### ES2: Validation Failure
GIVEN payload fails status/comment validation
WHEN endpoint processes request
THEN system MUST return validation error with exact message and must not mutate data.

### ES3: Data Store Failure
GIVEN a persistence failure occurs during evaluation
WHEN API handles request
THEN system MUST return server error and MUST NOT expose internal implementation details.

## Testability Rules

- Each acceptance criterion MUST map to at least one automated test.
- Tests MUST use exact assertions for status values, error strings, and state transitions.
- Boundary and transition tests MUST explicitly cover `<`, `<=`, `>`, `>=` style conditions where applicable.
- Multi-condition authorization + validation logic MUST include truth-table-oriented coverage.
- Tests MUST be deterministic, isolated, and independent.
