# Testing guide — Wayfare (AI Travel Planner)

This project uses **Jest** with the **jest-expo** preset and **React Native Testing Library (RNTL)** for automated unit and component tests.

## Quick commands

From the project root:

```bash
npm test
npm run test:watch
npm run test:coverage
```

Before merging larger changes, also run:

```bash
npx tsc --noEmit
npx expo lint
```

## What is configured

| File | Purpose |
|------|---------|
| `jest.config.js` | jest-expo preset, `@/` path alias, CSS stub, transform rules |
| `jest.setup.js` | Global mocks (Expo Router, Reanimated, `expo/fetch`, AI SDK) |
| `__mocks__/` | Manual mocks for native modules and server-only packages |
| `__tests__/` | Test suites |

Tests live in `__tests__/` and match `*.test.ts` / `*.test.tsx`.

## Test suites (overview)

1. **`itinerarySchema.test.ts`** — Zod schema and client-side `parseItinerary` guards.
2. **`aiChat.test.tsx`** — Streaming client, server prompt validation, `StreamingChat`, error UI, home chat flow.
3. **`ItineraryCard.test.tsx`** — Itinerary card UI, loading skeleton, home itinerary tab interactions.

## Writing new tests

- Use `renderWithProviders` from `__tests__/test-utils.tsx` so font context is loaded (async `render` in RNTL v14).
- **Always `await render(...)`** — RNTL 14’s `render` is async.
- Wait for the prompt field to update before pressing **Generate** (`waitFor` + `getByDisplayValue`).
- Mock network calls on `@/services/travelClient` instead of calling OpenAI in tests.
- Server AI code (`aiService`) is covered via pure functions and global SDK mocks in `jest.setup.js`.

## Troubleshooting

- **Reanimated / NativeWind errors** — Mocks are in `__mocks__/`; extend there instead of importing real native code in setup.
- **CSS import errors** — `global.css` is mapped to `__mocks__/styleMock.js` in `jest.config.js`.
- **`screen` says render was not called** — You forgot `await` on `render` / `renderWithProviders`.

## Coverage

```bash
npm run test:coverage
```

Open `coverage/lcov-report/index.html` in a browser for a detailed report (folder is gitignored by default).