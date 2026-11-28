import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { STEPS, checkScale, scaleReasons, scaleViolations, writeBaseline } from "../scripts/check-scale.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const good = join(root, "fixtures/scale-good.css");
const bad = join(root, "fixtures/scale-bad.css");
const raw = join(root, "fixtures/scale-raw.css");

// The steps the hints name are the steps the tokens define.
const space = JSON.parse(readFileSync(join(root, "../tokens/primitives.json"), "utf8")).space;
assert.deepEqual(
  [...STEPS].map(([px, step]) => [`--dk-space-${step}`, `${px}px`]),
  Object.entries(space).filter(([key]) => !key.startsWith("$")).map(([step, { $value }]) => [`--dk-space-${step}`, $value]),
  "STEPS must mirror tokens/primitives.json space",
);

// Token-based spacing, and the two raw values it may keep, pass in both grades.
assert.deepEqual(scaleViolations([good], { strict: true }), [], "scale-good.css should pass");
assert.deepEqual(scaleReasons("padding", "0 1px"), [], "0 and the 1px hairline are allowed");
assert.deepEqual(scaleReasons("padding", "1px var(--dk-space-2)"), [], "the hairline next to a token is allowed");
assert.deepEqual(scaleReasons("border", "2px solid red"), [], "a border width is not spacing");
assert.deepEqual(scaleReasons("width", "13px"), [], "a size is not spacing");

// Off-scale spacing fails whatever the grade.
assert.deepEqual(scaleReasons("padding", "1px 5px"), ["5px off the 4px grid: use a --dk-space-* step"]);
assert.deepEqual(scaleReasons("gap", "2px"), ["2px off the 4px grid: use a --dk-space-* step"]);
const kind = (reason) => reason.match(/raw px font-size|negative margin|off the 4px grid|raw /)[0];
const strict = { strict: true };
const expected = [
  [1, "off the 4px grid"],
  [2, "raw px font-size"],
  [3, "negative margin"],
  [3, "off the 4px grid"],
  [4, "off the 4px grid"],
  [5, "negative margin"],
  [6, "off the 4px grid"],
  [7, "off the 4px grid"],
  [8, "off the 4px grid"],
  [9, "off the 4px grid"],
];
const shape = (violations) => violations.map((v) => [v.line, kind(v.reason)]);
assert.deepEqual(shape(scaleViolations([bad])), expected, "scale-bad.css fails in the default grade");
assert.deepEqual(shape(scaleViolations([bad], strict)), expected, "scale-bad.css fails in --strict");
assert.ok(scaleViolations([bad]).every((v) => v.severity === "error"), "each is an error");

// On-grid px is not a token: a warning by default, a failure with --strict,
// and the message names the token to write. (The fixture opens with a
// two-line comment, so its first rule is on line 3.)
const notTokens = [
  [3, "raw "],
  [4, "raw "],
  [4, "raw "],
  [5, "raw "],
  [6, "raw "],
  [7, "off the 4px grid"],
];
assert.deepEqual(shape(scaleViolations([raw])), notTokens);
assert.deepEqual(shape(scaleViolations([raw], strict)), notTokens);
assert.deepEqual(
  scaleViolations([raw]).map((v) => v.severity),
  ["warning", "warning", "warning", "warning", "warning", "error"],
);
assert.deepEqual(checkScale([raw]).failures.map((f) => f.match(/:\s*(\d+):/)[1]), ["7"], "default grade: only the off-grid line fails");
assert.equal(checkScale([raw], strict).failures.length, 6, "--strict: every raw px fails");
assert.deepEqual(scaleReasons("padding", "8px 12px"), ["raw 8px, 12px: write var(--dk-space-2) var(--dk-space-3)"]);
assert.deepEqual(scaleReasons("padding", "calc(var(--dk-space-2) + 4px)"), ["raw 4px: write calc(var(--dk-space-2) + var(--dk-space-1))"]);
assert.deepEqual(scaleReasons("margin-top", "28px"), ["raw 28px: on the 4px grid but not a scale step; use the nearest --dk-space-* step"]);
assert.deepEqual(scaleReasons("padding", "0 8px"), ["raw 8px: write 0 var(--dk-space-2)"]);
// A negative inset is legitimate (a hit area wider than its box), so it is
// graded, not banned the way a negative margin is.
assert.deepEqual(scaleReasons("inset", "0 -8px"), ["raw -8px: write 0 calc(-1 * var(--dk-space-2))"]);

// Baseline ratchet, in a scratch directory.
const dir = mkdtempSync(join(tmpdir(), "check-scale-"));
const css = join(dir, "app.css");
const baseline = join(dir, "baseline.json");
cpSync(bad, css);

assert.equal(checkScale([css]).failures.length, 10, "no baseline: every error fails");

writeBaseline([css], baseline);
assert.deepEqual(checkScale([css], { baseline }).failures, [], "baselined debt passes");

// A new violation, or a second copy of a baselined one, fails.
writeFileSync(css, `${readFileSync(bad, "utf8")}.x { padding: 3px; }\n.y { gap: 6px; }\n`);
const grown = checkScale([css], { baseline }).failures;
assert.equal(grown.length, 2);
assert.match(grown[0], /padding: 3px/);
assert.throws(() => writeBaseline([css], baseline), /refusing to grow the baseline/);

// Migrating a rule without trimming the baseline fails, so the list shrinks.
writeFileSync(css, readFileSync(bad, "utf8").replace(".d { gap: 6px; }\n", ".d { gap: 8px; }\n"));
const stale = checkScale([css], { baseline }).failures;
assert.equal(stale.length, 1);
assert.match(stale[0], /lists "gap: 6px" x1 but only 0 remain/);
writeBaseline([css], baseline);
const migrated = checkScale([css], { baseline });
assert.deepEqual(migrated.failures, [], "the trimmed baseline passes");
assert.deepEqual(migrated.warnings.map((v) => v.reason), ["gap: 8px: raw 8px: write var(--dk-space-2)"], "the on-grid px left behind warns");
assert.equal(checkScale([css], { baseline, strict }).failures.length, 1, "--strict with a baseline: the on-grid px fails until it is a token");
assert.ok(!readFileSync(baseline, "utf8").includes("gap: 6px"));

// A baseline written before the rule allowed 1px lists hairlines as debt.
// Those entries are obsolete, not stale: they are skipped, so upgrading the
// script never fails a baseline, and the next --write-baseline drops them.
const carried = JSON.parse(readFileSync(baseline, "utf8"));
carried["app.css"]["gap: 1px"] = 1;
carried["app.css"]["padding: 1px 8px"] = 1;
writeFileSync(baseline, JSON.stringify(carried));
const upgraded = checkScale([css], { baseline });
assert.deepEqual(upgraded.failures, [], "entries the rule now allows do not fail");
assert.deepEqual(upgraded.obsolete, ['app.css "gap: 1px"', 'app.css "padding: 1px 8px"']);
writeBaseline([css], baseline);
const dropped = readFileSync(baseline, "utf8");
assert.ok(!dropped.includes('"gap: 1px"') && !dropped.includes('"padding: 1px 8px"'), "--write-baseline drops them");
assert.ok(dropped.includes('"padding: 1px 5px"'), "and keeps the hairline that hides an off-grid px");

// The CLI, the way an app's CI runs it.
const cli = join(root, "../scripts/check-scale.mjs");
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
assert.equal(run(good).status, 0, "token-based spacing passes");
assert.equal(run("--strict", good).status, 0, "token-based spacing passes with --strict");
const failed = run(bad);
assert.equal(failed.status, 1, "off-scale spacing fails");
assert.match(failed.stderr, /FAIL: 10 scale problem\(s\)\./);
const mixed = run(raw);
assert.equal(mixed.status, 1, "an off-grid px fails in the default grade too");
assert.match(mixed.stderr, /warn .*scale-raw\.css:3: padding: 8px 12px: raw 8px, 12px: write var\(--dk-space-2\) var\(--dk-space-3\)/);
const onGrid = join(dir, "on-grid.css");
writeFileSync(onGrid, readFileSync(raw, "utf8").replace(".e { gap: 2px; }\n", ""));
assert.equal(run(onGrid).status, 0, "on-grid px warns in the default grade");
assert.match(run(onGrid).stdout, /PASS with 5 warning\(s\)/);
assert.equal(run("--strict", onGrid).status, 1, "on-grid px fails with --strict");
assert.equal(run("--baseline").status, 1, "a flag without its value is a usage error");

// dakit's own sources pass its own script.
const pkg = JSON.parse(readFileSync(join(root, "../package.json"), "utf8"));
assert.match(pkg.scripts["check-scale"] ?? "", /^node scripts\/check-scale\.mjs --strict /, "npm run check-scale runs the strict grade");
const own = spawnSync("npm", ["run", "check-scale", "--silent"], { cwd: join(root, ".."), encoding: "utf8" });
assert.equal(own.status, 0, `npm run check-scale fails on dakit itself:\n${own.stdout}${own.stderr}`);
assert.match(own.stdout, /PASS: CSS is on the type and space scales\./);

console.log("ok: all check-scale tests passed.");
