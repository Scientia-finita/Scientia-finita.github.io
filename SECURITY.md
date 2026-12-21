# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.2.x` (`main`) | Yes |
| `< 1.2.0` | No |

## Browser & Deployment Security Model

- **Content-Security-Policy (CSP):** Both `index.html` and `de/index.html` enforce `default-src 'self'`, forbid `'unsafe-inline'` in `script-src`, and pin the exact SHA-256 digest of the schema.org JSON-LD metadata block (verified in CI by `src/data/claims.test.ts`).
- **Zero third-party network requests:** All fonts (`Source Serif 4`, `IBM Plex Mono`), icons, JSON benchmark artifacts, and PDFs are served from the same static origin with zero analytics or tracking scripts.
- **Least-privilege CI/CD:** `.github/workflows/deploy.yml` runs verification jobs with read-only `contents: read` permissions, isolates `pages: write` and `id-token: write` strictly to the `deploy` job on `main`, pins actions by full commit SHA, and audits workflows with `zizmor`.

## Reporting a Vulnerability

Please report CSP, XSS, dependency, or workflow vulnerabilities privately:

1. Use **GitHub Private Vulnerability Reporting** (`Security -> Report a vulnerability`) on `Scientia-finita/Scientia-finita.github.io`, or
2. Email **`sicimzuhal@gmail.com`** with reproduction steps and impact details.

Reports receive an acknowledgment within 72 hours.
