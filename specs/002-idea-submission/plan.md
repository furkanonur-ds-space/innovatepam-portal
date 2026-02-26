# Plan 002: Idea Submission System (MVP Phase 1)

## Objective

Implement backend support for idea creation and listing using SQLite and Express.js APIs:
- `POST /api/ideas`
- `GET /api/ideas`

## Architecture Notes

- Runtime: Node.js + Express.js
- Persistence: SQLite
- Test stack alignment: Jest (+ existing project patterns), Stryker for mutation checks

## SQLite Schema Plan

### Table: `ideas`

Proposed schema:

- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `title` TEXT NOT NULL
- `description` TEXT NOT NULL
- `category` TEXT NOT NULL
- `attachment_name` TEXT NULL
- `attachment_path` TEXT NULL
- `created_at` TEXT NOT NULL DEFAULT (datetime('now'))

### Constraints and Validation Boundaries

Application-level validation (enforced before insert):
- `title`: required, trimmed, min 3, max 120 chars
- `description`: required, trimmed, min 10, max 2000 chars
- `category`: required, trimmed, min 2, max 50 chars
- attachment count: max 1 file

Database-level constraints:
- NOT NULL on `title`, `description`, `category`, `created_at`
- primary key and auto increment on `id`

## API Plan

### POST `/api/ideas`

Purpose:
- Create a new idea record, optionally with one attachment.

Request:
- Content types:
  - `application/json` (without file)
  - `multipart/form-data` (with single file)
- Body fields:
  - `title` (string)
  - `description` (string)
  - `category` (string)
- File field:
  - `attachment` (0..1)

Validation behavior:
- Reject missing/empty required fields
- Reject boundary violations
- Reject multiple files

Success response:
- `201 Created`
- Payload includes created idea object with: `id`, `title`, `description`, `category`, `attachmentName`, `createdAt`

Error response examples:
- `400 Bad Request` for validation errors
- `500 Internal Server Error` for persistence or unexpected failures

### GET `/api/ideas`

Purpose:
- Return all submitted ideas for listing view.

Request:
- No body

Success response:
- `200 OK`
- Payload: array of idea objects sorted by `created_at` descending

Error response:
- `500 Internal Server Error` on data access failures

## Implementation Components

- Service layer updates in `src/services/` for:
  - idea validation
  - idea creation
  - idea retrieval
- Route/controller layer in Express app for:
  - `POST /api/ideas`
  - `GET /api/ideas`
- Upload middleware integration (single file mode)

## Test Strategy Alignment (Constitution)

- Follow RED-GREEN-REFACTOR for each behavior.
- Use AAA structure in all tests.
- Use `describe` / `it` naming with behavior focus.
- Use exact assertions (`toBe`) for exact values and exact error strings.
- Cover boundary values for `<`, `<=`, `>`, `>=` around field length rules.
- Keep tests isolated with fresh setup in `beforeEach`.
