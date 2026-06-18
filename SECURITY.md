# Security Policy

Please do not post secrets, tokens, private keys, credentials, customer data, or exploit details in public issues.

For security-sensitive concerns, open a minimal public issue that says a private report is needed, or contact the maintainer through the repository security policy once available.

## Current Security Boundary

Repro Pack CLI:

- Does not upload files.
- Does not call external APIs.
- Does not read `.env` files.
- Does not run install, build, test, or reproduction commands.
- Does not execute contributor code.
- Flags secret-looking text before writing maintainer-facing output.

The CLI can still receive sensitive text if a contributor pastes it into input. Review the generated Markdown before sharing it publicly.
