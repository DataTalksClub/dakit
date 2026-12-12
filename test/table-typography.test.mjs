import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "css/components.css"), "utf8");

// Collect every rule block whose selector mentions .dk-table.
const blocks = [];
const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
let m;
while ((m = ruleRe.exec(css)) !== null) {
  const selector = m[1].replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\s+/g, " ").trim();
  if (selector.includes(".dk-table")) blocks.push({ selector, body: m[2] });
}

assert.ok(blocks.length > 0, "expected .dk-table rules in css/components.css");

const needsRegular = [".dk-table th", "tbody th", "tfoot"];
for (const needle of needsRegular) {
  const hit = blocks.filter((b) => b.selector.includes(needle));
  assert.ok(hit.length > 0, `expected a .dk-table rule covering "${needle}"`);
  for (const b of hit) {
    assert.match(
      b.body,
      /font-weight\s*:\s*var\(--dk-weight-regular\)/,
      `"${b.selector}" must set font-weight: var(--dk-weight-regular)`,
    );
  }
}

// No bold may sneak back into a default table rule. Deliberate emphasis
// (a <strong> in a cell) keeps working via the base strong rule, which
// lives outside any .dk-table selector.
for (const b of blocks) {
  assert.ok(
    !/var\(--dk-weight-bold\)/.test(b.body),
    `"${b.selector}" must not use var(--dk-weight-bold)`,
  );
  assert.ok(
    !/font-weight\s*:\s*(700|bold)/.test(b.body),
    `"${b.selector}" must not use font-weight 700/bold`,
  );
}

console.log("ok: table typography stays calm (regular weight, no bold defaults).");
