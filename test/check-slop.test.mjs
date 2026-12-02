import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkSlop } from "../scripts/check-slop.mjs";

const dir = mkdtempSync(join(tmpdir(), "check-slop-"));

// Good files: allowed tokens, comments with em dashes/old token names are ignored.
const goodCss = join(dir, "good.css");
writeFileSync(
  goodCss,
  `/* Migrated from --dk-text-md — comments are ignored */
.card { font-size: var(--dk-text-body); font-weight: var(--dk-weight-bold); }
.meta { font-size: var(--dk-text-sm); font-weight: var(--dk-weight-regular); }
`,
);
assert.deepEqual(checkSlop([goodCss]), [], "good.css should pass");

const goodHtml = join(dir, "good.html");
writeFileSync(
  goodHtml,
  `<!doctype html>
<!-- HTML comment — ignored, --dk-text-xs ignored -->
<title>App: dashboard</title>
<style>
  /* CSS comment — ignored */
  h1 { font-size: var(--dk-text-xl); font-weight: var(--dk-weight-bold); }
</style>
<p>Plain UI copy: no em dashes here.</p>
<script>
  // JS comment — ignored, --dk-weight-semibold ignored
  const msg = "Saved: 4 items";
</script>
`,
);
assert.deepEqual(checkSlop([goodHtml]), [], "good.html should pass");

// Bad CSS: removed tokens + em dash in content string.
const badCss = join(dir, "bad.css");
writeFileSync(
  badCss,
  `.a { font-size: var(--dk-text-xs); }
.b { font-size: var(--dk-text-md); font-weight: var(--dk-weight-medium); }
.c { font-size: var(--dk-text-page); font-weight: var(--dk-weight-semibold); }
.d::after { content: " — "; }
`,
);
const cssFound = checkSlop([badCss]).map((v) => [v.line, v.kind]);
assert.deepEqual(cssFound, [
  [1, "removed-token"],
  [2, "removed-token"],
  [2, "removed-token"],
  [3, "removed-token"],
  [3, "removed-token"],
  [4, "em-dash"],
]);

// Bad HTML: em dash in title, entity in paragraph, removed token in <style> and inline style, em dash in <script> string.
const badHtml = join(dir, "bad.html");
writeFileSync(
  badHtml,
  `<!doctype html>
<title>App — settings</title>
<style>.x { font-size: var(--dk-text-md); }</style>
<p style="font-weight: var(--dk-weight-semibold)">Hello &mdash; world</p>
<script>
  const label = "Status — active";
</script>
`,
);
const htmlFound = checkSlop([badHtml]).map((v) => [v.line, v.kind]);
assert.deepEqual(htmlFound, [
  [2, "em-dash"],
  [3, "removed-token"],
  [4, "removed-token"],
  [4, "em-dash"],
  [6, "em-dash"],
]);

// Bad TSX: em dash in JSX text and string literal, removed token in inline style.
const badTsx = join(dir, "bad.tsx");
writeFileSync(
  badTsx,
  `// comment — allowed
export function Banner() {
  const title = "Queue — open";
  return <div style={{ fontSize: "var(--dk-text-xs)" }}>Items — ready</div>;
}
`,
);
const tsxFound = checkSlop([badTsx]).map((v) => [v.line, v.kind]);
assert.deepEqual(tsxFound, [
  [3, "em-dash"],
  [4, "removed-token"],
  [4, "em-dash"],
]);

// Redundant Semantics / Methodology / Calculation definitions headings in HTML and TSX.
const slopHeadingHtml = join(dir, "slop-heading.html");
writeFileSync(
  slopHeadingHtml,
  `<!doctype html>
<!-- <h2>Semantics</h2> in comment is ignored -->
<h2>Semantics</h2>
<h3>Methodology</h3>
<h4>Calculation definitions</h4>
<h2>PF Spending (Mar 2026)</h2>
`,
);
assert.deepEqual(
  checkSlop([slopHeadingHtml]).map((v) => [v.line, v.kind]),
  [
    [3, "slop-section"],
    [4, "slop-section"],
    [5, "slop-section"],
  ],
);

const slopHeadingTsx = join(dir, "slop-heading.tsx");
writeFileSync(
  slopHeadingTsx,
  `export function SpendingPage() {
  return <section><h3>Semantics</h3></section>;
}
`,
);
assert.deepEqual(
  checkSlop([slopHeadingTsx]).map((v) => [v.line, v.kind]),
  [[2, "slop-section"]],
);

console.log("ok: all check-slop tests passed.");
