# Specification 001: User Authentication and Role Basics (MVP)

## Purpose

This document is the single source of truth for MVP user authentication and role behavior.
All requirements are normative and testable. Any implementation or test that conflicts with this document is incorrect.

## User Story

As a user, I want to register, login, and logout so that I can securely submit or evaluate ideas.

## Scope

In scope:
- User registration
- User login
- User logout
- Default role assignment for new users
- Distinction between submitter and admin permissions at role level

Out of scope (for this MVP spec):
- Password reset
- Email verification flow
- Social login
- Multi-factor authentication

## Definitions

- User: Any person with an account in the system.
- Submitter: Default role assigned to all newly registered users.
- Admin: Privileged role with management permissions not available to submitter.
- Valid email format: A syntactically valid email string with one @ symbol and a valid domain part.
- Authenticated session: A server-recognized login state tied to the user identity.

## Acceptance Criteria

### AC1: User Registration

#### AC1.1 Required Fields
GIVEN a user is on the registration endpoint
WHEN the user submits registration data
THEN the request MUST be rejected unless all of the following fields are present and non-empty:
- email
- password
- name

#### AC1.2 Successful Registration
GIVEN a user provides a unique email, a non-empty name, and a non-empty password
WHEN the registration request is submitted
THEN the system MUST create a new user account and return a success response.

#### AC1.3 Password Handling
GIVEN a valid registration request
WHEN the account is created
THEN the system MUST store the password in a non-plain-text form (hashed) and MUST NOT store raw password text.

#### AC1.4 Default Role Assignment
GIVEN a new user is successfully registered
WHEN the user record is created
THEN the role MUST be set to submitter by default.

### AC2: User Login

#### AC2.1 Successful Login
GIVEN an existing user with valid credentials
WHEN the user submits the correct email and password
THEN the system MUST authenticate the user and create an authenticated session.

#### AC2.2 Wrong Password
GIVEN an existing user account
WHEN the user submits a correct email and an incorrect password
THEN the system MUST reject authentication and MUST NOT create an authenticated session.

#### AC2.3 Unknown Email
GIVEN no account exists for the provided email
WHEN login is attempted
THEN the system MUST reject authentication and MUST NOT create an authenticated session.

### AC3: Role Distinction

#### AC3.1 Submitter Default
GIVEN a user account created via standard registration
WHEN role is checked after creation
THEN the role MUST be submitter.

#### AC3.2 Admin Distinction
GIVEN an account with admin role
WHEN role-based authorization is evaluated
THEN admin-only permissions MUST be available to admin and MUST be unavailable to submitter.

#### AC3.3 Non-Escalation
GIVEN a submitter account
WHEN the user performs normal authentication actions (register/login/logout)
THEN the user role MUST remain submitter and MUST NOT be elevated implicitly.

## Edge Cases

### EC1: Empty Fields (Registration)
GIVEN the registration request contains empty or whitespace-only values for email, password, or name
WHEN validation runs
THEN the request MUST be rejected with a validation error.

### EC2: Invalid Email Format (Registration)
GIVEN the registration request contains an invalid email format
WHEN validation runs
THEN the request MUST be rejected with a validation error.

### EC3: Empty Fields (Login)
GIVEN the login request contains empty or whitespace-only values for email or password
WHEN validation runs
THEN the request MUST be rejected with a validation error.

### EC4: Case Handling for Email
GIVEN a user registers with an email in mixed case
WHEN the same logical email is later used in another case variant
THEN the system MUST treat it as the same email identity for uniqueness and authentication matching.

## Error Scenarios

### ES1: Duplicate Email Registration
GIVEN an account already exists for an email
WHEN a new registration request is submitted with the same email
THEN the system MUST reject the request with a duplicate-email error and MUST NOT create another account.

### ES2: Login Failure Response
GIVEN login fails due to unknown email or wrong password
WHEN the system returns an error
THEN the response MUST indicate authentication failure and MUST NOT expose sensitive details (such as whether the email exists).

### ES3: Unauthorized Access Attempt
GIVEN a non-authenticated user attempts to access an authenticated-only endpoint
WHEN authorization is checked
THEN access MUST be denied.

### ES4: Submitter Accessing Admin-Only Action
GIVEN an authenticated submitter user
WHEN the user attempts an admin-only action
THEN access MUST be denied with an authorization error.

## Logout Requirements

### LR1: Successful Logout
GIVEN an authenticated session exists
WHEN the user invokes logout
THEN the authenticated session MUST be invalidated.

### LR2: Post-Logout Access
GIVEN a user has logged out
WHEN the user tries to access an authenticated-only endpoint without re-login
THEN access MUST be denied.

## Testability Rules

- Every criterion in this document MUST map to at least one automated test.
- Tests MUST assert exact outcomes (status, state change, role state, and error category).
- If implementation behavior is not described here, it MUST NOT be assumed as accepted behavior.
