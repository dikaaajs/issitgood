# issitgood

**Is your UI good enough?**

A UI quality checker for React projects. issitgood scans JSX and TSX source files for a first set of accessibility issues and reports where they occur.

> **Early development:** this is an initial foundation, not a mature accessibility audit tool. Current checks are source-based and intentionally limited. It does not inspect rendered pages, color contrast, or responsive behavior.

## Quick start

Requires Node.js 20 or later.

```bash
npx issitgood scan .
```

Print JSON output:

```bash
npx issitgood scan . --json
```

## Initial checks

| Rule | Severity | Description |
| --- | --- | --- |
| IG001 | Error | Image missing alt text |
| IG002 | Error | Input missing an obvious accessible label |
| IG003 | Error | Button missing an accessible name |
| IG004 | Error | Link missing an accessible name |
| IG005 | Warning | Positive tabIndex |
| IG007 | Warning | autoFocus usage |

Static analysis cannot understand every custom component pattern. An input with an ID may have a label elsewhere, and a custom icon component may provide its own accessible name. Review findings in context.

## Development

```bash
npm install
npm run dev -- scan .
npm run typecheck
npm test
npm run build
```

## Roadmap

- [x] TypeScript CLI foundation
- [x] JSX/TSX file discovery
- [x] Initial accessibility rules
- [x] Terminal and JSON output
- [ ] Rule configuration and overrides
- [ ] CSS token and spacing consistency checks
- [ ] HTML report
- [ ] More fixtures and false-positive coverage
- [ ] Optional browser-based checks

## Contributing

Issues and pull requests are welcome. Please include a focused test when adding or changing a rule.

## License

MIT
