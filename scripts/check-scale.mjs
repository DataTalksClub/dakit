#!/usr/bin/env node
// scripts/check-scale.mjs — Zero-dependency Node CLI that keeps app CSS on dakit's type and space scales.
//
// Rule: spacing comes from tokens. A margin, padding or gap takes
// --dk-space-*, --dk-gap-* or --dk-pad-* (or a calc() of them). The only raw
// values it may keep are 0 and the 1px hairline that seats a border inside a
// grid-sized box (a chip's `padding: 1px var(--dk-space-2)`). Any other raw
// px is non-token spacing, in two grades:
//   - off the 4px grid (6px, 10px, 14px): fails. The scale has no such step,
//     so no token can ever match it.
//   - on the grid but written as px (8px, `calc(x + 4px)`): a warning, and a
//     failure with --strict. It bypasses the scale: the token name is what
//     says which role the space plays, and it is the one place to change it.
// Type is strict by default: a raw px font-size fails (use a --dk-text-*
// step). A negative margin fails: it is a layout trick (a hit area faked by
// `margin: -6px`) the grid cannot express; restructure the box instead.
//
// Existing debt is listed in a baseline file (--baseline <file>) that may only
// shrink: a failure not in the baseline fails, and so does a baseline entry
// that no longer occurs, so the list ratchets down as files are migrated.
// `--write-baseline <file>` creates the file, or rewrites it with entries
// removed; it refuses to add or raise an entry. An entry the rule has learned
// to allow is skipped rather than failed, and --write-baseline drops it. An
// app that adopts --strict with debt on the grid deletes its baseline and
// writes it again.
//
// Same file discovery as check-borders.mjs (vendored dakit assets are
// skipped): node check-scale.mjs [--strict] [--baseline <file>] <paths...>

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { collectFiles, extractDeclarations } from "./check-borders.mjs";

const TEMPLATE_PROPS = /(padding|margin|gap|inset|font-size)[a-z-]*\s*:/i;
const SPACING = /^(?:padding|margin|gap|row-gap|column-gap|inset)(?:-(?:top|right|bottom|left|block|inline|block-start|block-end|inline-start|inline-end))?$/;
const PX = /(-?\d*\.?\d+)px\b/g;
// The --dk-space-* steps, in px. tokens/primitives.json is the source;
// test/check-scale.test.mjs fails if the two drift apart.
export const STEPS = new Map([[4, 1], [8, 2], [12, 3], [16, 4], [20, 5], [24, 6], [32, 7], [40, 8]]);

function withoutUrls(value) {
  return value.replace(/url\((?:[^()]|\([^()]*\))*\)/gi, "url()");
}

function pxValues(value) {
  return [...withoutUrls(value).matchAll(PX)].map((m) => parseFloat(m[1]));
}

// What a raw px is: null when spacing may keep it (0, the 1px hairline),
// "off" when the grid has no room for it, "raw" when it sits on the grid.
function grade(n) {
  if (n === 0 || n === 1) return null;
  return Math.abs(n) % 4 !== 0 ? "off" : "raw";
}

// The value with every on-grid px spelled as the step it equals, so the
// message says what to write, not only what is wrong.
function asTokens(value) {
  return withoutUrls(value).replace(PX, (px, n) => {
    const step = STEPS.get(Math.abs(parseFloat(n)));
    if (!step) return px;
    const token = `var(--dk-space-${step})`;
    return n.startsWith("-") ? `calc(-1 * ${token})` : token;
  });
}

export function scaleFindings(property, value, { strict = false } = {}) {
  const findings = [];
  if (property === "font-size") {
    if (pxValues(value).length) findings.push({ reason: "raw px font-size: use a --dk-text-* step", severity: "error" });
    return findings;
  }
  if (!SPACING.test(property)) return findings;
  // A negative margin is restructured, so it is not also graded as raw px.
  const negative = property.startsWith("margin") && /(?:^|[\s(,*/+])-\s*[\d.]/.test(withoutUrls(value));
  if (negative) findings.push({ reason: "negative margin: restructure the box instead", severity: "error" });
  const off = [];
  const raw = [];
  for (const n of pxValues(value)) {
    const g = grade(n);
    if (g === "off") off.push(`${n}px`);
    else if (g === "raw" && !negative) raw.push(`${n}px`);
  }
  // A value with an off-grid px reports that alone; its on-grid parts are
  // fixed with it.
  if (off.length) findings.push({ reason: `${off.join(", ")} off the 4px grid: use a --dk-space-* step`, severity: "error" });
  else if (raw.length) {
    const tokens = asTokens(value);
    const named = raw.every((px) => STEPS.has(Math.abs(parseFloat(px))));
    findings.push({
      reason: named ? `raw ${raw.join(", ")}: write ${tokens}` : `raw ${raw.join(", ")}: on the 4px grid but not a scale step; use the nearest --dk-space-* step`,
      severity: strict ? "error" : "warning",
    });
  }
  return findings;
}

// Reasons only, for callers that just want the messages.
export function scaleReasons(property, value, options) {
  return scaleFindings(property, value, options).map((f) => f.reason);
}

export function scaleViolations(paths = [], { strict = false } = {}) {
  const files = [];
  for (const p of paths) collectFiles(p, files);

  const violations = [];
  for (const file of files) {
    let decls;
    try {
      decls = extractDeclarations(file, TEMPLATE_PROPS);
    } catch (err) {
      console.warn(`warning: failed to read/parse ${file}: ${err.message}`);
      continue;
    }
    for (const { property, value, line } of decls) {
      const cleaned = value.replace(/\s*!important\s*$/i, "").replace(/\s+/g, " ");
      for (const { reason, severity } of scaleFindings(property, cleaned, { strict })) {
        violations.push({ file, line, reason: `${property}: ${cleaned}: ${reason}`, key: `${property}: ${cleaned}`, severity });
      }
    }
  }
  return violations;
}

const failuresOf = (violations) => violations.filter((v) => v.severity === "error").map((v) => `${v.file}:${v.line}: ${v.reason}`);

// Baseline: { "<file relative to the baseline>": { "<property>: <value>": count } }
function tally(violations, base) {
  const counts = {};
  for (const v of violations) {
    const file = relative(base, v.file).split(sep).join("/");
    counts[file] ??= {};
    counts[file][v.key] = (counts[file][v.key] || 0) + 1;
  }
  return counts;
}

function readBaseline(file) {
  if (!existsSync(file)) return {};
  return JSON.parse(readFileSync(file, "utf8"));
}

export function checkScale(paths = [], { baseline, strict = false } = {}) {
  const violations = scaleViolations(paths, { strict });
  const errors = violations.filter((v) => v.severity === "error");
  const warnings = violations.filter((v) => v.severity !== "error");
  if (!baseline) return { failures: failuresOf(errors), violations, warnings, obsolete: [], counts: {} };

  const base = dirname(resolve(baseline));
  const allowed = readBaseline(baseline);
  const counts = tally(errors, base);
  const failures = [];
  const obsolete = [];
  const seen = new Map();
  for (const v of errors) {
    const file = relative(base, v.file).split(sep).join("/");
    const id = `${file}\0${v.key}`;
    const n = (seen.get(id) || 0) + 1;
    seen.set(id, n);
    if (n > (allowed[file]?.[v.key] || 0)) failures.push(`${v.file}:${v.line}: ${v.reason}`);
  }
  for (const [file, entries] of Object.entries(allowed)) {
    for (const [key, n] of Object.entries(entries)) {
      if ((counts[file]?.[key] || 0) >= n) continue;
      // An entry the rule has learned to allow (a 1px hairline) is obsolete,
      // not stale: there is nothing left to trim by hand.
      const colon = key.indexOf(":");
      if (!scaleFindings(key.slice(0, colon), key.slice(colon + 1), { strict }).some((f) => f.severity === "error")) {
        obsolete.push(`${file} "${key}"`);
        continue;
      }
      failures.push(`${baseline}: ${file} lists "${key}" x${n} but only ${counts[file]?.[key] || 0} remain: lower or delete the entry`);
    }
  }
  return { failures, violations, warnings, obsolete, counts };
}

export function writeBaseline(paths, file, { strict = false } = {}) {
  const base = dirname(resolve(file));
  const counts = tally(scaleViolations(paths, { strict }).filter((v) => v.severity === "error"), base);
  if (existsSync(file)) {
    const old = readBaseline(file);
    for (const [path, entries] of Object.entries(counts)) {
      for (const [key, n] of Object.entries(entries)) {
        if (n > (old[path]?.[key] || 0)) {
          throw new Error(`refusing to grow the baseline: ${path} "${key}" x${n} (listed ${old[path]?.[key] || 0}); fix the CSS`);
        }
      }
    }
  }
  const sorted = Object.fromEntries(
    Object.keys(counts).sort().map((f) => [f, Object.fromEntries(Object.entries(counts[f]).sort(([a], [b]) => a.localeCompare(b)))]),
  );
  writeFileSync(file, `${JSON.stringify(sorted, null, 2)}\n`);
  return sorted;
}

function runCli() {
  const args = process.argv.slice(2);
  let baseline;
  let write;
  let strict = false;
  const paths = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--baseline") baseline = args[++i];
    else if (args[i] === "--write-baseline") write = args[++i];
    else if (args[i] === "--strict") strict = true;
    else paths.push(args[i]);
  }
  if (paths.length === 0 || (args.includes("--baseline") && !baseline) || (args.includes("--write-baseline") && !write)) {
    console.error("Usage: node check-scale.mjs [--strict] [--baseline <file> | --write-baseline <file>] <paths...>");
    process.exit(1);
  }

  if (write) {
    try {
      const out = writeBaseline(paths, write, { strict });
      const total = Object.values(out).reduce((a, e) => a + Object.values(e).reduce((x, y) => x + y, 0), 0);
      console.log(`Wrote ${write}: ${total} baselined violation(s) in ${Object.keys(out).length} file(s).`);
    } catch (err) {
      console.error(`FAIL: ${err.message}`);
      process.exit(1);
    }
    return;
  }

  const { failures, violations, warnings, obsolete } = checkScale(paths, { baseline, strict });
  for (const w of warnings) console.warn(`warn ${w.file}:${w.line}: ${w.reason}`);
  for (const o of obsolete) console.warn(`note ${baseline}: ${o} is no longer a violation; --write-baseline drops it`);
  if (failures.length > 0) {
    for (const f of failures) console.error(f);
    console.error(`\nFAIL: ${failures.length} scale problem(s).`);
    process.exit(1);
  }
  if (warnings.length > 0) {
    console.log(`PASS with ${warnings.length} warning(s): raw px on the grid is not a token; --strict fails it${baseline ? ` (${violations.length - warnings.length} baselined)` : ""}.`);
    return;
  }
  console.log(baseline ? `PASS: no new scale violations (${violations.length} baselined).` : "PASS: CSS is on the type and space scales.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
