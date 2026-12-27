# Security policy

## Supported versions

The `master` branch is supported. Security fixes are applied to the default branch; there are no long-term support release lines.

## Reporting a vulnerability

Do not disclose security vulnerabilities in public GitHub issues.

Please report privately through GitHub's private security advisory workflow for
this repository when available, or contact the maintainer through the channels
listed on <https://github.com/hieudoanm>.

Include reproduction steps, affected versions or commits, platform details, and
any relevant logs with secrets and personal data removed.

## Security posture

OpenVectors is a local-first vector graphics editor:

- documents are user data — they are only read or written at locations the
  user explicitly chooses;
- SVG parsing and rendering handle untrusted input: adversarial documents must
  never crash the app or execute embedded scripts;
- no telemetry, accounts or unexpected network access.

## Sensitive areas

Extra review is required for changes involving:

- SVG/XML parsing (entity expansion, embedded scripts, external references);
- file import/export paths;
- rendering of untrusted document content;
- dependency updates.
