"""Check rendered Dakit field and form-action spacing at phone and desktop sizes."""

import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright


MEASURE_FORM = """(form, {fields, actions, token}) => {
    const visible = node => node.getClientRects().length > 0;
    const groups = [...form.querySelectorAll(fields)].filter(visible);
    const action = [...form.querySelectorAll(actions)].find(visible);
    const probe = document.createElement('span');
    const role = getComputedStyle(form).getPropertyValue(token).trim();
    if (!role) throw new Error('Undefined spacing token ' + token);
    Object.assign(probe.style, {
        position: 'absolute', visibility: 'hidden', pointerEvents: 'none', width: role
    });
    form.append(probe);
    const required = probe.getBoundingClientRect().width;
    probe.remove();
    if (!required) throw new Error('Spacing token must resolve to a positive length');
    if (!groups.length || !action) throw new Error('No visible field groups or submit action');

    const bounds = groups.map(group => group.getBoundingClientRect());
    const gaps = bounds.slice(1).map((current, i) => ({
        between: 'fields ' + (i + 1) + ' and ' + (i + 2),
        pixels: current.top - bounds[i].bottom
    }));
    gaps.push({
        between: 'last field and submit action',
        pixels: action.getBoundingClientRect().top - bounds.at(-1).bottom
    });
    return {required, gaps};
}"""


def measure_form(form, fields, actions, token):
    return form.evaluate(MEASURE_FORM, {"fields": fields, "actions": actions, "token": token})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("form", help="CSS selector for the form to check")
    parser.add_argument("--fields", default=":scope > .dk-field")
    parser.add_argument("--actions", default="button[type=submit], button:not([type]), input[type=submit]")
    parser.add_argument("--token", default="--dk-gap-block", help="Minimum vertical spacing role")
    parser.add_argument("--storage-state", type=Path, help="Local Playwright authentication state for a private page")
    args = parser.parse_args()
    passed = True

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        for width in (360, 768, 1280):
            for theme in ("light", "dark"):
                page = browser.new_page(
                    viewport={"width": width, "height": 800},
                    color_scheme=theme,
                    storage_state=args.storage_state,
                )
                response = page.goto(args.url, wait_until="load")
                if not response or not response.ok:
                    raise RuntimeError(f"Unable to render form page ({response.status if response else 'no response'})")
                form = page.locator(args.form)
                form.wait_for()
                measurement = measure_form(form, args.fields, args.actions, args.token)
                minimum = measurement["required"]
                for gap in measurement["gaps"]:
                    pixels = gap["pixels"]
                    success = pixels + 0.5 >= minimum
                    passed = passed and success
                    state = "PASS" if success else "FAIL"
                    print(f"{state} {width}px {theme}: {gap['between']} = {pixels:g}px (minimum {minimum:g}px)")
                page.close()
        browser.close()
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
