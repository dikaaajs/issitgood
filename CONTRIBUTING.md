# Contributing

Thanks for considering a contribution to issitgood.

## Getting started

1. Fork the repository and create a feature branch.
2. Install dependencies with `npm install`.
3. Run `npm test` and `npm run typecheck` before making changes.
4. Add or update focused tests for behavior changes.
5. Open a pull request with a clear description of the problem and solution.

## Adding a rule

- Give the rule a stable ID.
- Keep the check focused and explain why it matters.
- Include a useful suggestion in the finding.
- Add tests for both a failing and a passing example where possible.
- Document known limitations and potential false positives.

## Scope

The project currently analyzes JSX/TSX source. Avoid claiming that a source-level check can reliably evaluate rendered contrast, layout, or responsive behavior.
