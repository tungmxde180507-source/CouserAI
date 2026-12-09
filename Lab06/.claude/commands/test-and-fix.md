---
description: Run the Vitest suite, fix failures strictly in source code (never in tests/ or e2e/), repeat up to 3 times
argument-hint: [optional test file or pattern]
---
Run `npm test -- $ARGUMENTS`.

If all tests pass, reply with a one-line summary of test counts and duration, then stop.

If tests fail:
1. Summarise each failure in one line (`test name → root cause`).
2. Fix the **SOURCE** code under `server/src/` or `client/src/` (excluding `__tests__`).
   **STRICT RULE:** Do NOT edit, weaken, or skip any file under `server/tests/`, `client/src/__tests__/`, or `e2e/`.
   If you believe an assertion in a test contradicts `docs/PRD.md`, STOP immediately and explain the mismatch.
3. Re-run `npm test -- $ARGUMENTS`. Repeat at most 3 iterations.

Finish with:
- A markdown table of `Failure | Root Cause | File Changed | Verification`.
- Output of `git status --short` confirming zero test files were modified.
