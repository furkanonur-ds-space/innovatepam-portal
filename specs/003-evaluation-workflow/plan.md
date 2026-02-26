# Plan 003: Evaluation Workflow (MVP Final Phase)

## Objective

Integrate evaluation workflow into existing idea domain so admins can move ideas through review states and finalize with accept/reject decisions plus comments.

Primary API target:
- `PUT /api/ideas/:id/evaluate`

Secondary alignment updates:
- `POST /api/ideas` must initialize `status = submitted`
- `GET /api/ideas` (and any idea detail endpoint if present) should return evaluation fields

## Integration with Existing `ideaService`

### Service Extension Strategy

Current `ideaService` should be extended rather than replaced:
- Keep existing create/list behavior stable.
- Add evaluation-specific domain methods in same service module for MVP cohesion.

Proposed service methods:
- `evaluateIdea({ ideaId, decisionStatus, comment, actor })`
- `validateEvaluationInput({ currentStatus, decisionStatus, comment, actorRole })`
- `mapEvaluationFields(ideaRecord)` for response consistency

### Domain Rules to Enforce in Service

- Allowed statuses: `submitted`, `under review`, `accepted`, `rejected`
- Allowed evaluation transitions:
  - `submitted` -> `under review|accepted|rejected`
  - `under review` -> `accepted|rejected`
- Final states immutable: `accepted`, `rejected`
- Only `admin` role can evaluate.
- `comment` required for `accepted` and `rejected`.
- `comment` optional for `under review`.

## Data Model / Persistence Plan

## Existing `ideas` table updates

Add columns if missing:
- `status` TEXT NOT NULL DEFAULT 'submitted'
- `evaluation_comment` TEXT NULL
- `evaluated_by` TEXT NULL
- `evaluated_at` TEXT NULL

Suggested constraints:
- CHECK `status IN ('submitted','under review','accepted','rejected')`

Migration strategy:
- Backfill existing rows to `status = 'submitted'` where null/absent.
- Keep old rows compatible (nullable evaluation fields).

## API Route Plan

### PUT `/api/ideas/:id/evaluate`

Purpose:
- Apply evaluation decision to one idea.

AuthZ:
- Must require authenticated `admin` role.

Request payload:
- `status` (required) one of `under review | accepted | rejected`
- `comment` (required for `accepted`/`rejected`, optional for `under review`)

Success responses:
- `200 OK` with updated idea payload including evaluation fields

Error responses:
- `400 Bad Request` for invalid status/comment rules
- `403 Forbidden` for non-admin
- `404 Not Found` when idea id missing
- `409 Conflict` for invalid transition/final-state mutation
- `500 Internal Server Error` for persistence failures

### POST `/api/ideas` (alignment)

- Ensure response includes `status: 'submitted'`.
- Ensure evaluation fields are null at creation.

### GET `/api/ideas` (alignment)

- Include: `status`, `evaluationComment`, `evaluatedBy`, `evaluatedAt`.

## Implementation Components

- `src/services/ideaService.js`
  - Add evaluation validation + transition logic.
  - Persist evaluation fields atomically.
- Route/controller layer (existing Express routing)
  - Add `PUT /api/ideas/:id/evaluate` handler.
  - Map service errors to HTTP codes.
- Data access layer (if separated)
  - Add update query for evaluation and select projection updates.

## TDD and Constitution Alignment

Development order must follow RED -> GREEN -> REFACTOR for each atomic behavior:
1. RED: write failing unit test for transition/authorization/comment rule.
2. GREEN: minimal service logic to pass.
3. REFACTOR: clean helpers and keep tests green.

Additional constitution checks:
- AAA structure in all tests.
- `describe`/`it` naming with behavior focus.
- Exact assertions (`toBe`) for statuses and exact error message strings.
- Truth-table style tests for role + status + comment combinations.
- Boundary tests for comment trimming/empty checks.

## Risks and Mitigations

- Risk: breaking existing create/list behavior.
  - Mitigation: keep legacy tests unchanged and add regression tests for current endpoints.
- Risk: inconsistent transition handling between service and route.
  - Mitigation: centralize transition rules only in service.
- Risk: mutation score drops below 75%.
  - Mitigation: add focused negative tests for every branch in transition/validation logic.
