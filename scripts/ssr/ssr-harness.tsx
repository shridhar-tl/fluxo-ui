import type React from 'react';

import { renderToString } from 'react-dom/server';

export type SsrAssertion = (html: string) => string | null;

export interface SsrCase {
    name: string;
    render: () => React.ReactElement;
    contains?: (string | RegExp)[];
    notContains?: (string | RegExp)[];
    assert?: SsrAssertion[];
    allowEmpty?: boolean;
    allowConsole?: boolean;
}

export interface SsrSuite {
    component: string;
    cases: SsrCase[];
}

export interface SsrCaseResult {
    component: string;
    name: string;
    errors: string[];
    bytes: number;
}

const browserGlobals = ['window', 'document', 'navigator', 'localStorage', 'sessionStorage', 'matchMedia', 'ResizeObserver', 'IntersectionObserver'] as const;

const brokenValuePatterns: { label: string; pattern: RegExp }[] = [
    { label: 'NaN', pattern: /="[^"]*\bNaN\b[^"]*"|>[^<]*\bNaN\b[^<]*</ },
    { label: 'undefined', pattern: /="[^"]*\bundefined\b[^"]*"|>\s*undefined\s*</ },
    { label: 'Infinity', pattern: /="[^"]*\bInfinity\b[^"]*"/ },
    { label: '[object Object]', pattern: /\[object Object\]/ },
];

const describe = (matcher: string | RegExp) => (typeof matcher === 'string' ? JSON.stringify(matcher) : matcher.toString());

const matches = (html: string, matcher: string | RegExp) => (typeof matcher === 'string' ? html.includes(matcher) : matcher.test(html));

const firstDifference = (a: string, b: string) => {
    const limit = Math.min(a.length, b.length);
    let index = 0;
    while (index < limit && a[index] === b[index]) index++;
    return `at ${index}: ${JSON.stringify(a.slice(Math.max(0, index - 40), index + 40))} vs ${JSON.stringify(b.slice(Math.max(0, index - 40), index + 40))}`;
};

const withoutBrowserGlobals = <T,>(run: () => T): T => {
    const saved = browserGlobals.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
    browserGlobals.forEach((name) => Object.defineProperty(globalThis, name, { value: undefined, configurable: true, writable: true }));
    try {
        return run();
    } finally {
        saved.forEach(([name, descriptor]) => {
            if (descriptor) Object.defineProperty(globalThis, name, descriptor);
            else delete (globalThis as Record<string, unknown>)[name];
        });
    }
};

const captureConsole = <T,>(run: () => T): { value: T; messages: string[] } => {
    const messages: string[] = [];
    const originalError = console.error;
    const originalWarn = console.warn;
    console.error = (...args: unknown[]) => messages.push(`console.error: ${args.map(String).join(' ')}`);
    console.warn = (...args: unknown[]) => messages.push(`console.warn: ${args.map(String).join(' ')}`);
    try {
        return { value: run(), messages };
    } finally {
        console.error = originalError;
        console.warn = originalWarn;
    }
};

export const checkSsr = (component: string, testCase: SsrCase): SsrCaseResult => {
    const errors: string[] = [];
    let renders: string[];
    try {
        const run = captureConsole(() => withoutBrowserGlobals(() => [renderToString(testCase.render()), renderToString(testCase.render())]));
        renders = run.value;
        if (!testCase.allowConsole) errors.push(...run.messages);
    } catch (error) {
        errors.push(`renderToString threw: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`);
        return { component, name: testCase.name, errors, bytes: 0 };
    }
    const [first, second] = renders;

    if (!testCase.allowEmpty && first.trim().length === 0) errors.push('rendered empty markup');
    if (first !== second) errors.push(`markup differs between two renders, so hydration would mismatch (${firstDifference(first, second)})`);
    brokenValuePatterns.forEach(({ label, pattern }) => {
        if (pattern.test(first)) errors.push(`markup contains ${label}`);
    });
    testCase.contains?.forEach((matcher) => {
        if (!matches(first, matcher)) errors.push(`expected markup to contain ${describe(matcher)}`);
    });
    testCase.notContains?.forEach((matcher) => {
        if (matches(first, matcher)) errors.push(`expected markup not to contain ${describe(matcher)}`);
    });
    testCase.assert?.forEach((assertion) => {
        const message = assertion(first);
        if (message) errors.push(message);
    });
    return { component, name: testCase.name, errors, bytes: first.length };
};

export const runSsrSuites = (suites: SsrSuite[]): SsrCaseResult[] => suites.flatMap((suite) => suite.cases.map((testCase) => checkSsr(suite.component, testCase)));

export const countMatches = (html: string, pattern: RegExp): number => (html.match(new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`)) ?? []).length;
