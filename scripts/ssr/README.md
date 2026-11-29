# SSR suite

`npm run test:ssr` checks that components render on the server (Next.js, Remix and other SSR frameworks) and hydrate without mismatches. It is part of `npm test`.

Every case is rendered with `react-dom/server` `renderToString` in Node, with no DOM. A case fails when:

- rendering throws. While a case renders, `window`, `document`, `navigator`, `localStorage`, `sessionStorage`, `matchMedia`, `ResizeObserver` and `IntersectionObserver` are hidden, so an unguarded browser API access throws, while a `typeof window !== 'undefined'` guard still works;
- two renders of the same element produce different markup (random ids, `Date.now()`, `Math.random()` or locale-dependent output), which would break hydration;
- React or the component logs a `console.error` or `console.warn`;
- the markup contains `NaN`, `undefined`, `Infinity` or `[object Object]`;
- the markup is empty, or a `contains`, `notContains` or `assert` expectation of the case fails.

## Run

```bash
npm run test:ssr
node scripts/ssr/verify-ssr.mjs --component=barchart
```

`--component` runs only the suites whose component name contains the given text.

## Add a component

1. Create `scripts/ssr/cases/<component>.ssr.tsx` and export an `SsrSuite`:

```tsx
import React from 'react';

import { Rating } from '../../../src/components/rating';
import type { SsrSuite } from '../ssr-harness';

export const ratingSsr: SsrSuite = {
    component: 'Rating',
    cases: [
        {
            name: 'renders the stars',
            render: () => <Rating value={3} />,
            contains: ['role="radiogroup"'],
        },
    ],
};
```

2. Add the suite to the `ssrSuites` array in `scripts/ssr/cases/index.ts`.

Write one case per render path: default props, every visual mode, loading, empty and error states, and controlled versus uncontrolled state. Import the component from its own module, not from the top-level barrel.

## Case options

| Option | Purpose |
| --- | --- |
| `name` | Shown in the report. |
| `render` | Returns the element to render. Called twice per case. |
| `contains` | Strings or regular expressions the markup must contain. |
| `notContains` | Strings or regular expressions the markup must not contain. |
| `assert` | Functions that receive the markup and return an error message, or `null` when the check passes. `countMatches(html, pattern)` helps count elements. |
| `allowEmpty` | Accepts empty markup, for components that render nothing on the server. |
| `allowConsole` | Accepts console output during render. |

`checkSsr(component, case)` and `runSsrSuites(suites)` in `ssr-harness.tsx` can also be called directly from other scripts.
