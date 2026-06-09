# Security Policy

## Supported Version

Security updates are applied to the latest version on the `main` branch.

## Reporting a Vulnerability

Please report suspected vulnerabilities privately through GitHub's private
vulnerability reporting feature. Do not include secrets, private registry
credentials, or sensitive scan reports in a public issue.

## Deployment Notes

Cyber Shield is configured for local development. Before deploying it to a
shared environment:

- Run Flask behind a production WSGI server and reverse proxy.
- Add authentication and authorization.
- Restrict which registries and image references may be scanned.
- Protect the SQLite database and raw Trivy reports.
- Apply request rate limits and scan concurrency limits.
- Review Trivy and application dependency updates regularly.
