# Tasks 003: Evaluation Workflow (MVP Final Phase)

This task list follows strict constitution rules and TDD: RED -> GREEN -> REFACTOR.
Each task is atomic and should be completed in order.

## Phase A: Test Foundation and Regression Safety

- [ ] Add/prepare `describe('ideaService evaluation workflow', ...)` with isolated `beforeEach` setup in unit tests.
- [ ] Add regression RED test: existing create idea flow sets `status` to `submitted` by default.
- [ ] Add GREEN update in create logic for default status while keeping existing behavior.
- [ ] REFACTOR shared idea factory/setup to avoid duplication.

## Phase B: Unit Tests for Evaluation Validation (RED first)

- [ ] Add RED unit test: non-admin actor cannot evaluate; assert exact authorization error message.
- [ ] Implement minimal GREEN authorization guard in service.
- [ ] REFACTOR auth check helper.

- [ ] Add RED unit test: invalid status value is rejected with exact validation message.
- [ ] Implement minimal GREEN allowed-status validator.
- [ ] REFACTOR status constants into single source.

- [ ] Add RED unit tests for comment rules:
  - `accepted` with missing comment fails
  - `accepted` with whitespace comment fails
  - `accepted` with non-empty trimmed comment passes
  - same 3 cases for `rejected`
- [ ] Implement minimal GREEN comment requirement logic.
- [ ] REFACTOR trim/empty check utility.

- [ ] Add RED unit test: `under review` transition allows empty comment.
- [ ] Implement GREEN handling for optional comment in `under review`.
- [ ] REFACTOR branch readability.

## Phase C: Unit Tests for Transition Matrix

- [ ] Add RED unit tests for allowed transitions:
  - `submitted` -> `under review`
  - `submitted` -> `accepted`
  - `submitted` -> `rejected`
  - `under review` -> `accepted`
  - `under review` -> `rejected`
- [ ] Implement minimal GREEN transition checker.
- [ ] REFACTOR transition rules to table-driven structure.

- [ ] Add RED unit tests for disallowed transitions:
  - `accepted` -> any
  - `rejected` -> any
  - `accepted` -> `rejected`
  - `rejected` -> `accepted`
- [ ] Implement GREEN conflict error path for invalid transitions.
- [ ] REFACTOR exact error mapping consistency.

## Phase D: Service Persistence + Read Model

- [ ] Add RED unit/integration test: successful evaluation persists `status`, `evaluationComment`, `evaluatedBy`, `evaluatedAt`.
- [ ] Implement GREEN persistence update in `ideaService`.
- [ ] REFACTOR DB mapping helpers.

- [ ] Add RED test: evaluating non-existing idea id returns exact not-found error.
- [ ] Implement GREEN not-found branch.
- [ ] REFACTOR lookup + guard flow.

- [ ] Add RED regression test: list/read responses include new evaluation fields.
- [ ] Implement GREEN response projection update.
- [ ] REFACTOR response mapper for backward-compatible shape.

## Phase E: API Route Implementation (PUT /api/ideas/:id/evaluate)

- [ ] Add RED integration test: admin can call `PUT /api/ideas/:id/evaluate` and gets `200` with updated payload.
- [ ] Implement minimal GREEN route/controller wiring.
- [ ] REFACTOR request parsing and handler composition.

- [ ] Add RED integration tests for HTTP error mapping:
  - `403` non-admin
  - `400` invalid payload/comment/status
  - `404` idea not found
  - `409` invalid transition/final-state mutation
- [ ] Implement GREEN error-to-status mapping.
- [ ] REFACTOR shared API error response utility.

## Phase F: Constitution Compliance Gate

- [ ] Ensure all tests explicitly follow AAA structure.
- [ ] Ensure `describe` and `it` names are behavior-focused and specific.
- [ ] Replace non-exact assertions with exact assertions where expected values are known.
- [ ] Add truth-table style coverage for combined role/status/comment conditions.
- [ ] Add boundary-focused checks for empty vs whitespace-trimmed comment logic.
- [ ] Verify no core business logic is mocked; mock only external boundaries.
- [ ] Run unit/integration tests and keep all green.
- [ ] Run mutation testing (Stryker) and verify mutation score >= 75%.
- [ ] REFACTOR only with green tests after each change.
