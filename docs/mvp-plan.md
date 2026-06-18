# Repro Pack CLI MVP Plan

## Goal

Build a local CLI that helps contributors prepare a maintainer-readable reproduction pack before posting a weak bug report.

## MVP Commands

```text
npm test
npm run demo
npm run demo:security
node bin/repro-pack.js --input examples/incomplete-bug.json --output repro-pack.md
```

## MVP Behavior

- Reads contributor-provided JSON.
- Normalizes title, environment, steps, expected behavior, actual behavior, logs, and notes.
- Detects missing reproduction evidence.
- Flags secret-looking content with local pattern checks.
- Generates a local Markdown file for contributor review.
- Avoids echoing risky logs when secret-looking text is found.

## No-Cost Boundary

- No dependencies.
- No paid APIs.
- No uploads.
- No telemetry.
- No file crawling.
- No contributor code execution.

## Release Criteria

- Tests pass.
- Demo command works.
- Security demo works.
- README explains the use case.
- No-cost policy exists.
- Security policy exists.
- Release `v0.1.0` is public.
- OSS Intake Doctor links to the project.
