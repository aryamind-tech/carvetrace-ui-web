# carvetrace-ui-web

CarveTrace Web UI — the operator + compliance-officer frontend served by
the embedded Spring Boot server in `carvetrace-cli` (`carvetrace serve`).

## Overview

Vite + React 18 + TypeScript + TanStack Query + Tailwind. Renders the
AI Act compliance hub at `/ai-compliance`, the Article 12 audit
workflow at `/ai-compliance/audit`, the report history at
`/reports/history`, the event detail at `/events/<hash>`, and the
legacy chain / TSA / verify pages.

## Quick start

```bash
npm ci
npm run dev          # vite dev server on :5173 (proxied to backend /api/v1)
npm test             # vitest unit + journey tests
npm run build        # produces dist/ committed for the embedded Spring server
```

## Architecture

Every UI claim on this surface is attributable to a signed event on
the chain or a signed report — see
[`docs/ui-architecture.md`](https://github.com/aryamind-tech/carvetrace/blob/main/docs/ui-architecture.md)
for the permanent rule.

## Documentation

- [Compliance officer workflow](https://github.com/aryamind-tech/carvetrace/blob/main/docs/compliance-officer-workflow.md)
  — 3-moment journey the UI optimises for
- [Feature : Event detail crypto-visible](https://github.com/aryamind-tech/carvetrace/blob/main/docs/feature-event-detail.md)
- [Feature : Report search & history](https://github.com/aryamind-tech/carvetrace/blob/main/docs/feature-report-history.md)
- [Feature : Article 12 audit on-demand](https://github.com/aryamind-tech/carvetrace/blob/main/docs/feature-article-12-audit.md)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).

## License

Apache License 2.0 — see [LICENSE](LICENSE).
