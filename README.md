# Repro Pack CLI

Repro Pack CLI helps open-source maintainers ask for better bug reproduction details without using paid APIs, uploads, or bots.

It turns a weak bug report into a local Markdown checklist that a contributor can review before posting publicly.

## Why It Exists

Maintainers often receive bug reports that say something like "it crashes" but do not include the environment, version, reproduction steps, expected behavior, actual behavior, or safe logs.

Repro Pack CLI gives maintainers a small local helper:

- Identify missing reproduction evidence.
- Flag secret-looking text before it is shared.
- Generate a clean Markdown repro pack.
- Keep contributors in control of what gets posted.

## Quick Start

Requirements:

- Node.js 20 or newer.
- Git.

Run from a local clone:

```text
npm test
npm run demo
npm run demo:security
```

Generate a repro pack from JSON:

```text
node bin/repro-pack.js --input examples/incomplete-bug.json --output repro-pack.md
```

Print to the terminal instead:

```text
node bin/repro-pack.js --input examples/incomplete-bug.json --stdout
```

Run interactively:

```text
node bin/repro-pack.js
```

## Project Status

Public MVP, released as `v0.1.0`.

Current proof:

- 7 local tests.
- Local demo for incomplete bug reports.
- Local security demo for secret-looking logs.
- No installed dependencies.
- Public launch results in [docs/public-launch-results-2026-06-18.md](docs/public-launch-results-2026-06-18.md).

## Input Shape

```json
{
  "title": "CSV export crashes on Windows",
  "body": "The app closes when I export a CSV.",
  "projectVersion": "0.4.2",
  "environment": {
    "os": "Windows 11",
    "runtime": "Node.js 24"
  },
  "steps": [
    "Open the app",
    "Import a small CSV",
    "Click Export"
  ],
  "expected": "CSV file downloads",
  "actual": "The app closes",
  "logs": "TypeError: cannot read properties of undefined"
}
```

## Output

The CLI writes a local Markdown file with:

- Maintainer summary.
- Missing evidence checklist.
- Environment section.
- Reproduction steps.
- Expected and actual behavior.
- Logs or error section.
- Safety review checklist.

If secret-looking content is detected, the generated Markdown warns the contributor and avoids echoing the risky text.

## No-Cost Boundary

Repro Pack CLI:

- Uses no external APIs.
- Requires no paid services.
- Uploads nothing.
- Runs no contributor code.
- Reads only the input provided by the contributor.
- Writes local Markdown for review.

## Relationship To OSS Intake Doctor

Repro Pack CLI is a companion project to [OSS Intake Doctor](https://github.com/rohitmulani63-ops/oss-intake-doctor).

OSS Intake Doctor helps maintainers inspect issue intake quality.

Repro Pack CLI helps contributors prepare the missing reproduction evidence maintainers need.

Together, they form a local-first maintainer tooling set for cleaner issue triage.

## Roadmap

Near-term:

- More sample inputs.
- Better framework-specific reproduction prompts.
- Markdown templates for common project types.
- Public maintainer pilot feedback.

Later:

- Optional integration points for maintainers who want stronger automation.
- More precise duplicate-context prompts.
- Contributor-reviewed attachment guidance.

## License

MIT. See [LICENSE](LICENSE).
