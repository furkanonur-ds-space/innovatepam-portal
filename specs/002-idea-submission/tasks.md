# Tasks 002: Idea Submission System (MVP Phase 1)

This task list follows strict TDD from the constitution: RED -> GREEN -> REFACTOR.
Each task is atomic and should be completed in order.

## Phase A: Test Foundation

- [ ] Create `tests/unit/ideaService.test.js` with `describe('ideaService', ...)` skeleton and isolated `beforeEach` setup.
- [ ] Add RED test: create fails when `title` is missing; assert exact error message.
- [ ] Add minimal GREEN code in idea service to satisfy missing-title behavior.
- [ ] Refactor validation helper without changing behavior; keep tests green.

- [ ] Add RED test: create fails when `description` is missing/empty/whitespace.
- [ ] Add GREEN code for description-required validation.
- [ ] Refactor shared trim/required checks.

- [ ] Add RED test: create fails when `category` is missing/empty/whitespace.
- [ ] Add GREEN code for category-required validation.
- [ ] Refactor duplicated required-field logic.

## Phase B: Boundary Validation (Critical)

- [ ] Add RED tests for `title` boundaries: below min, at min, at max, above max.
- [ ] Implement minimal GREEN boundary logic for `title`.
- [ ] Refactor constants for length limits.

- [ ] Add RED tests for `description` boundaries: below min, at min, at max, above max.
- [ ] Implement GREEN boundary logic for `description`.
- [ ] Refactor boundary validator reuse.

- [ ] Add RED tests for `category` boundaries: below min, at min, at max, above max.
- [ ] Implement GREEN boundary logic for `category`.
- [ ] Refactor to keep validation table-driven and readable.

## Phase C: Attachment Rules

- [ ] Add RED test: create succeeds with zero attachment.
- [ ] Add GREEN code for no-attachment path.
- [ ] Refactor create input model for clarity.

- [ ] Add RED test: create succeeds with exactly one attachment and stores `attachmentName`.
- [ ] Add GREEN code for single attachment persistence metadata.
- [ ] Refactor mapping from upload object to storage model.

- [ ] Add RED test: create fails with more than one attachment using exact error "Only one attachment is allowed.".
- [ ] Add GREEN code enforcing single-attachment rule.
- [ ] Refactor attachment validation branch.

## Phase D: Persistence and API (POST)

- [ ] Add RED integration test for `POST /api/ideas` returning `201` and created payload.
- [ ] Implement minimal route/controller + service wiring to pass test.
- [ ] Refactor request parsing and error mapping.

- [ ] Add RED integration test: invalid payload returns `400` with exact validation message.
- [ ] Implement GREEN error handling branch.
- [ ] Refactor shared API error responder.

## Phase E: Listing View API (GET)

- [ ] Add RED integration test: `GET /api/ideas` returns `[]` when no data.
- [ ] Implement minimal GREEN list endpoint behavior.
- [ ] Refactor query function naming and response mapper.

- [ ] Add RED integration test: `GET /api/ideas` returns created ideas with required fields.
- [ ] Implement GREEN retrieval and field mapping (`id`, `title`, `description`, `category`, `attachmentName`, `createdAt`).
- [ ] Refactor ordering logic to ensure stable descending by `createdAt`.

## Phase F: Constitution Compliance Checks

- [ ] Review all tests for explicit AAA sections (Arrange/Act/Assert).
- [ ] Ensure no core business logic is mocked; mock only external boundaries.
- [ ] Replace non-exact assertions with exact assertions where expected values are known.
- [ ] Add truth-table style tests for any multi-condition validation branches.
- [ ] Run unit + integration tests and ensure green.
- [ ] Run mutation testing with Stryker and ensure mutation score >= 75%.
- [ ] Refactor production code only with all tests green after every change.
