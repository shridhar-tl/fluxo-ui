import { ssrSuites } from './cases';
import { runSsrSuites } from './ssr-harness';

const filter = process.env.SSR_FILTER?.toLowerCase();
const suites = filter ? ssrSuites.filter((suite) => suite.component.toLowerCase().includes(filter)) : ssrSuites;
const results = runSsrSuites(suites);
const failed = results.filter((result) => result.errors.length > 0);

results.forEach((result) => {
    const mark = result.errors.length ? '\u001b[31m  ✗\u001b[0m' : '\u001b[32m  ✓\u001b[0m';
    console.log(`${mark} ${result.component} — ${result.name}\u001b[90m  (${result.bytes} bytes)\u001b[0m`);
    result.errors.forEach((error) => console.log(`\u001b[31m      ${error}\u001b[0m`));
});

console.log('');
console.log(
    failed.length
        ? `\u001b[31m  FAIL — ${failed.length} of ${results.length} SSR case(s) failed across ${suites.length} component(s).\u001b[0m`
        : `\u001b[32m  ✓ PASS — all ${results.length} SSR case(s) across ${suites.length} component(s) render on the server and are hydration-stable.\u001b[0m`,
);
process.exitCode = failed.length ? 1 : 0;
