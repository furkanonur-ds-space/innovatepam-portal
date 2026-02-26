# InnovatEPAM Portal Constitution

## Section 1: Testing Philosophy

Strict Test-Driven Development (TDD) is mandatory for all production code.

Every change MUST follow the RED-GREEN-REFACTOR cycle:
1. RED: Write a failing test first.
2. GREEN: Implement the minimal code required to pass the test.
3. REFACTOR: Improve design without changing behavior, while all tests remain green.

No production feature is complete without tests written first.

## Section 2: Coverage Requirements

The project MUST follow the Testing Pyramid distribution:
- ~70% Unit tests
- ~20% Integration tests
- ~10% End-to-End (E2E) tests

Mutation testing is mandatory.

The minimum acceptable Mutation Score is **75%**. Any change below this threshold MUST NOT be merged.

## Section 3: Test Organization

All tests MUST use the Arrange-Act-Assert (AAA) pattern.

Each test case MUST be structured in three explicit phases:
1. Arrange
2. Act
3. Assert

Tests MUST be isolated, deterministic, and independent of execution order.

## Section 4: Test Naming

Tests MUST be organized with `describe` and `it` blocks.

Naming rules:
- `describe` MUST identify the unit/module/behavior under test.
- `it` MUST describe expected behavior in clear, human-readable form.
- Test names MUST be specific and behavior-focused, not implementation-focused.

## Section 5: Test Anatomy

Tests MUST NOT rely on global mutable state.

Shared test setup MUST be initialized with `beforeEach` to guarantee a clean state for every test.

Each test MUST control its own preconditions and assertions.

## Section 6: Mocking Rules

Only external dependencies MAY be mocked (for example: network calls, file system, external services, time sources).

Business logic and core domain behavior MUST NOT be mocked.

Mocking MUST be minimal, explicit, and justified by boundary isolation.

## Section 7: Quality Criteria

The following criteria are CRITICAL and mandatory for all relevant changes:

1. Boundary testing for every condition using `<`, `<=`, `>`, `>=`.
2. Boolean logic truth table coverage for multi-condition logic.
3. Exact assertions using `.toBe()` instead of non-exact checks such as `.toBeTruthy()` when exact values are expected.
4. Exact error message string validation for error paths.

A pull request that violates any CRITICAL criterion MUST be rejected.

## Section 8: Tools

The official testing stack is:
- **Jest** for unit and integration testing.
- **Stryker** for mutation testing.

No alternative testing framework may be introduced without an explicit architecture decision update.