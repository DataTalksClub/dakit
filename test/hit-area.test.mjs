import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { extractDeclarations } from "../scripts/check-borders.mjs";

// "44px touch targets" is about the target, not the shape (docs/guidelines.md,
// Touch). The hit area carries the target; no kit rule may grow a link into
// a 44px box, and typed text is 16px on touch.
const declarations = ["css/base.css", "css/components.css", "css/shell.css"].flatMap((file) =>
  extractDeclarations(fileURLToPath(new URL(`../${file}`, import.meta.url))).map((decl) => ({ ...decl, file })));
const rules = (pattern) => declarations.filter((decl) => pattern.test(decl.rule));
const value = (list, property) => list.find((decl) => decl.property === property)?.value;

test("the hit area is an invisible, centred pseudo-element of at least 44px", () => {
  const area = rules(/\.dk-hit::after/);
  assert.equal(value(area, "content"), '""');
  assert.equal(value(area, "position"), "absolute");
  assert.match(value(area, "width"), /max\(100%, var\(--dk-size-touch\)\)/);
  assert.match(value(area, "height"), /max\(100%, var\(--dk-size-touch\)\)/);
  // It can be shifted off a neighbouring target.
  assert.match(value(area, "transform"), /--dk-hit-x/);
  assert.match(value(area, "transform"), /--dk-hit-y/);
  // Nothing visible: no fill, no border.
  for (const property of ["background", "background-color", "border", "outline"]) {
    assert.equal(value(area, property), undefined, `the hit area must not set ${property}`);
  }
});

test("a region gives its classless links the area and leaves designed links alone", () => {
  const scoped = rules(/\.dk-hit-links a:not\(\[class\]\)::after/);
  assert.ok(scoped.length > 0, "expected .dk-hit-links to reach classless links");
  // A link with a class is a designed control; a blanket rule would stack a
  // second area on one its surface already sized.
  assert.equal(rules(/\.dk-hit-links a(::after|,|$| \{)/).length, 0);
});

test("no kit rule grows a link's box to reach the touch size", () => {
  // The area itself is a pseudo-element; the rule is about the link's own box.
  const offenders = declarations.filter((decl) =>
    !decl.rule.includes("::") &&
    /(^|[\s,>+~(])a([\s,.:\[]|$)/.test(decl.rule) &&
    (decl.property === "min-height" || decl.property === "height") &&
    /--dk-size-touch|44px/.test(decl.value));
  assert.deepEqual(offenders.map((decl) => `${decl.file}:${decl.line} ${decl.rule}`), []);
});

test("typed text is 16px on touch", () => {
  const fields = rules(/^\.dk-input, \.dk-select, \.dk-textarea$/).filter((decl) => decl.property === "font-size");
  assert.ok(fields.some((decl) => decl.value === "var(--dk-text-lg)"), "fields take --dk-text-lg on touch");
  const search = rules(/^\.dk-search input$/).filter((decl) => decl.property === "font-size");
  assert.ok(search.some((decl) => decl.value === "var(--dk-text-lg)"), "the shell search takes --dk-text-lg on touch");
});

test("an inline code chip may break on a phone so it cannot widen the page", () => {
  const chip = rules(/^:not\(pre\) > code$/);
  assert.ok(chip.some((decl) => decl.property === "white-space" && decl.value === "nowrap"));
  assert.ok(chip.some((decl) => decl.property === "overflow-wrap" && decl.value === "anywhere"));
});

// A tap on a touch screen leaves :hover on the element until the next tap
// elsewhere, so a tapped row or button would keep its hover fill. Hover
// styles apply only where the pointer can hover.
test("every hover style sits inside @media (hover: hover)", () => {
  const offenders = [];
  for (const file of ["css/base.css", "css/components.css", "css/shell.css"]) {
    const css = readFileSync(fileURLToPath(new URL(`../${file}`, import.meta.url)), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    let depth = 0;
    let hoverDepth = 0;
    let prelude = "";
    for (const char of css) {
      if (char === "{") {
        depth += 1;
        const selector = prelude.trim();
        if (/^@media[^{]*\(hover: hover\)/.test(selector)) hoverDepth = depth;
        // A selector that also names a keyboard state (:is(:hover, :focus-within)) stays as it is.
        else if (/:hover/.test(selector) && !/\([^()]*:hover/.test(selector) && !hoverDepth) offenders.push(`${file}: ${selector}`);
        prelude = "";
      } else if (char === "}") {
        if (depth === hoverDepth) hoverDepth = 0;
        depth -= 1;
        prelude = "";
      } else if (char === ";") prelude = "";
      else prelude += char;
    }
  }
  assert.deepEqual(offenders, []);
});
