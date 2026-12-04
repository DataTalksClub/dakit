"""Regression fixture for rendered Dakit form geometry."""

from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright


root = Path(__file__).resolve().parents[1]
measure_form = runpy.run_path(str(root / "scripts" / "check-form-spacing.py"))["measure_form"]

markup = """
<form id="piled">
    <div class="dk-field"><label class="dk-label">First column</label><input class="dk-input"></div>
    <div class="dk-field"><label class="dk-label">Second column</label><input class="dk-input"></div>
    <button class="dk-button">Save</button>
</form>
<form id="spaced" class="dk-stack">
    <div class="dk-field"><label class="dk-label">First column</label><input class="dk-input"></div>
    <input type="hidden" name="scope" value="workspace">
    <div class="dk-field"><label class="dk-label">Second column</label><input class="dk-input"></div>
    <div class="dk-cluster"><button class="dk-button" type="submit">Save</button></div>
</form>
"""

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    for width in (360, 768, 1280):
        for theme in ("light", "dark"):
            page = browser.new_page(viewport={"width": width, "height": 800}, color_scheme=theme)
            page.set_content(markup)
            page.add_style_tag(path=root / "dist" / "dakit.css")
            page.evaluate("(theme) => {document.documentElement.dataset.theme = theme}", theme)
            for form, correct in (("piled", False), ("spaced", True)):
                measurement = measure_form(
                    page.locator(f"#{form}"), ":scope > .dk-field",
                    "button[type=submit], button:not([type])", "--dk-gap-block",
                )
                assert measurement["required"] > 0
                expected = measurement["required"] if correct else 0
                assert [row["pixels"] for row in measurement["gaps"]] == [expected, expected], (
                    width, theme, form, measurement
                )
            page.close()
    browser.close()

print("ok: rendered geometry rejects piled fields and accepts a Dakit stack at all widths and themes")
