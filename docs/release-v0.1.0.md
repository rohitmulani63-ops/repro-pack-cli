# Release Draft - v0.1.0

## Title

Repro Pack CLI v0.1.0 - local reproduction checklist generator for maintainers

## Summary

This first release introduces Repro Pack CLI as a no-cost, local-first companion tool for open-source maintainers who need clearer reproduction details before they can review a bug report.

## Highlights

- Local JSON input to Markdown repro pack output.
- Missing evidence detection for title, version, environment, steps, expected behavior, actual behavior, and logs.
- Secret-looking content warnings.
- Risky logs are not echoed into generated Markdown by default.
- Interactive prompt mode.
- `--stdout` and `--output` modes.
- Fictional examples for weak bug reports and security-risk logs.
- No dependencies.
- No external APIs.
- No uploads.
- No contributor code execution.

## Commands

```text
npm test
npm run demo
npm run demo:security
node bin/repro-pack.js --input examples/incomplete-bug.json --output repro-pack.md
```

## Maintainer Note

Use Repro Pack CLI when an issue has the right problem but not enough reproduction evidence yet.

The generated Markdown is meant for contributor review before public posting.
