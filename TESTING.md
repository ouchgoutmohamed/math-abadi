# Testing Strategy

## Stack

- `Vitest` for unit and integration tests
- `React Testing Library` for component and user-flow assertions
- `Playwright` for live end-to-end smoke and regression checks
- `Lighthouse CI` for performance audits on critical public and admin pages

## Folder Structure

- `src/test`
  - shared setup, render helpers, reusable fixtures
- `tests/unit`
  - fast isolated tests for utils and service logic
- `tests/integration`
  - React flows across UI, auth state, routing, and Firestore services
- `tests/e2e`
  - browser-level smoke and regression checks

## Commands

```bash
npm run test
npm run test:unit
npm run test:integration
npm run test:coverage
npm run test:watch
npm run test:e2e
npm run test:perf
```

## Live E2E Notes

Playwright starts a local Vite server by default. To target a deployed preview or production-like environment, set:

```bash
PLAYWRIGHT_BASE_URL=https://your-preview-or-local-url
```

Then run:

```bash
npm run test:e2e
```

## Performance Notes

`npm run test:perf` builds the app, serves `vite preview`, and runs Lighthouse on:

- `/`
- `/resources`
- `/exercises`
- `/exams`
- `/admin/login`

Current thresholds are warning-level guards suitable for pre-production iteration:

- performance >= 0.70
- accessibility >= 0.80
- LCP <= 3000 ms
- CLS <= 0.10
- TTI <= 5000 ms

## Current Gaps

- Public and protected-route E2E checks run locally by default.
- Full admin CRUD E2E flows still require a live seeded Firebase environment and authenticated admin account.
- Firebase Rules deployment itself is still an external prerequisite and is not mocked by Playwright.
- The suite currently prioritizes critical regressions: auth, protected routes, published-only filtering, and delete flows.
