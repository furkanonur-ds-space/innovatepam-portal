# Specification 002: Idea Submission System (MVP Phase 1)

## Purpose

This document defines the MVP Phase 1 requirements for the Idea Submission System.
All requirements are normative, testable, and aligned with the project constitution.

## User Story

As an authenticated submitter, I want to submit an idea with title, description, category, and a single file attachment so that my idea can be reviewed later, and I want to see submitted ideas in a listing view.

## Scope

In scope:
- Submit a new idea with required text fields
- Attach exactly one file per idea
- Persist idea data
- List submitted ideas in a simple listing view

Out of scope (MVP Phase 1):
- Edit/update idea
- Delete idea
- Multi-file upload
- File preview/download authorization rules
- Advanced filtering, sorting, pagination

## Definitions

- Idea: A single submission containing title, description, category, and optional single attachment metadata.
- Category: A predefined or validated text category label for classification.
- Attachment: One uploaded file associated with one idea record.
- Listing view: A read view that returns created ideas for display.

## Acceptance Criteria

### AC1: Create Idea

#### AC1.1 Required Fields
GIVEN a submitter sends a create idea request
WHEN validation runs
THEN the request MUST be rejected unless all required fields are present and non-empty:
- title
- description
- category

#### AC1.2 Successful Creation Without Attachment
GIVEN valid title, description, and category
WHEN no file is attached
THEN the system MUST create the idea and return success.

#### AC1.3 Successful Creation With Single Attachment
GIVEN valid title, description, and category
AND exactly one valid file is attached
WHEN the request is submitted
THEN the system MUST create the idea, store attachment metadata, and return success.

#### AC1.4 Single Attachment Limit
GIVEN a create idea request
WHEN more than one file is attached
THEN the system MUST reject the request with a validation error indicating only one file is allowed.

### AC2: Data Validation

#### AC2.1 Whitespace Rejection
GIVEN title, description, or category is empty or whitespace-only
WHEN validation runs
THEN the request MUST be rejected with a validation error.

#### AC2.2 Boundary Length Validation
GIVEN title, description, and category
WHEN field lengths are below minimum or above maximum boundaries
THEN the request MUST be rejected with exact field-level validation errors.

### AC3: Idea Listing View

#### AC3.1 List Retrieval
GIVEN one or more ideas exist
WHEN the listing endpoint is requested
THEN the system MUST return all existing ideas in the response payload.

#### AC3.2 Empty State
GIVEN no ideas exist
WHEN the listing endpoint is requested
THEN the system MUST return an empty list with success status.

#### AC3.3 Listing Fields
GIVEN ideas exist
WHEN the listing endpoint returns results
THEN each item MUST include at least:
- id
- title
- description
- category
- attachmentName (nullable)
- createdAt

## Edge Cases

### EC1: Multiple Attachments
GIVEN a request includes two or more files
WHEN validation runs
THEN the request MUST fail with exact error message: "Only one attachment is allowed."

### EC2: Missing Required Field
GIVEN at least one required field is missing
WHEN validation runs
THEN the request MUST fail and MUST NOT persist any idea.

### EC3: Empty Listing
GIVEN the data source has zero ideas
WHEN listing is requested
THEN response MUST be `[]` and status MUST indicate success.

## Error Scenarios

### ES1: Invalid Payload
GIVEN malformed or invalid create payload
WHEN create endpoint is called
THEN system MUST return validation error and MUST NOT create data.

### ES2: Data Store Failure
GIVEN a persistence error occurs during create or list operation
WHEN API handles the request
THEN system MUST return a server error and MUST NOT expose internal implementation details.

## Testability Rules

- Each acceptance criterion MUST map to at least one automated test.
- Tests MUST use exact assertions for status, payload fields, and error messages.
- Tests MUST be deterministic and independent.
