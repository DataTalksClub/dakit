// --ignore: explicit, visible exemptions shared by the four checkers.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkBorders, parseIgnoreArgs } from "../scripts/check-borders.mjs";
import { checkColors } from "../scripts/check-colors.mjs";
import { checkScale, scaleViolations } from "../scripts/check-scale.mjs";
import { checkSlop } from "../scripts/check-slop.mjs";

const scripts = join(dirname(fileURLToPath(import.meta.url)), "../scripts");

// A site with one clean app file and an exempt renderer that breaks every rule.
const site = mkdtempSync(join(tmpdir(), "check-ignore-"));
mkdirSync(join(site, "src/app"), { recursive: true });
mkdirSync(join(site, "src/render"), { recursive: true });
writeFileSync(join(site, "src/app/app.css"), ".a { color: var(--dk-text-default); padding: 8px; }\n");
const exempt = '.r { border-left: 4px solid #ff6b00; color: #ff6b00; padding: 3px; font-size: 13px; content: "a — b"; }\n';
writeFileSync(join(site, "src/render/slide.css"), exempt);
writeFileSync(join(site, "src/render/inline.js"), `export const css = \`${exempt}\`;\n`);
writeFileSync(join(site, "src/sibling.css"), exempt);

const render = join(site, "src/render");
const sibling = join(site, "src/sibling.css");

// Without the exemption every checker fails on the renderer.
assert.ok(checkBorders([site]).length > 0);
assert.ok(checkColors([site]).length > 0);
assert.ok(scaleViolations([site]).length > 0);
assert.ok(checkSlop([site]).length > 0);

// A directory exemption skips the whole subtree, and only it: the sibling
// file next to it is still checked.
const onlySibling = (violations) => [...new Set(violations.map((v) => v.file))];
assert.deepEqual(onlySibling(checkBorders([site], { ignore: [render] })), [sibling]);
assert.deepEqual(onlySibling(checkColors([site], { ignore: [render] })), [sibling]);
assert.deepEqual(onlySibling(scaleViolations([site], { ignore: [render] })), [sibling]);
assert.deepEqual(onlySibling(checkSlop([site], { ignore: [render] })), [sibling]);

// File exemptions work too; with both, the site passes.
const both = { ignore: [render, sibling] };
assert.deepEqual(checkBorders([site], both), []);
assert.deepEqual(checkColors([site], both), []);
assert.deepEqual(checkScale([site], both).failures, []);
assert.deepEqual(checkSlop([site], both), []);

// A stale exemption (typo, moved directory) fails instead of hiding nothing.
const typo = join(site, "src/rendr");
for (const violations of [checkBorders([site], { ignore: [typo, render, sibling] }), checkColors([site], { ignore: [typo, render, sibling] }), checkSlop([site], { ignore: [typo, render, sibling] })]) {
  assert.equal(violations.length, 1);
  assert.equal(violations[0].file, typo);
  assert.match(violations[0].reason, /matched nothing/);
}
const scaleStale = checkScale([site], { ignore: [typo, render, sibling] }).failures;
assert.equal(scaleStale.length, 1);
assert.match(scaleStale[0], /src\/rendr:0: --ignore path matched nothing/);

// Argument parsing: repeatable, and a missing value is an error.
assert.deepEqual(parseIgnoreArgs(["--ignore", "a", "x", "--ignore", "b/c", "--baseline", "f"]), {
  ignore: ["a", "b/c"],
  rest: ["x", "--baseline", "f"],
});
assert.throws(() => parseIgnoreArgs(["x", "--ignore"]), /needs a path/);

// CLI: paths resolve against the working directory, and every exemption is
// printed so nothing is skipped silently.
const run = (script, args) =>
  execFileSync(process.execPath, [join(scripts, script), ...args], { cwd: site, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
for (const script of ["check-borders.mjs", "check-colors.mjs", "check-scale.mjs", "check-slop.mjs"]) {
  const out = run(script, ["--ignore", "src/render", "--ignore", "src/sibling.css", "."]);
  assert.match(out, /^ignored: src\/render$/m, script);
  assert.match(out, /^ignored: src\/sibling\.css$/m, script);
  assert.match(out, /PASS/, script);
  assert.throws(() => run(script, ["--ignore", "src/render", "."]), (err) => err.status === 1, script);
}

console.log("ok: all --ignore tests passed.");
