"""Run with Python Playwright, Chromium and a freshly seeded local demo."""
import re
import shutil
from playwright.sync_api import expect, sync_playwright


def smoke(browser, width):
    context = browser.new_context(viewport={"width": width, "height": 844},
                                  has_touch=width < 600, is_mobile=width < 600)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(5000)
    find = page.locator
    items = find("#results .item")
    price = find("#price")
    detail = find("#detail")

    def layout(state):
        dimensions = page.evaluate("""() => [document.documentElement.scrollWidth,
                                      document.documentElement.clientWidth, innerWidth]""")
        assert dimensions[0] <= dimensions[1] <= width, (state, dimensions)
        if detail.is_visible():
            assert detail.evaluate("e => e.scrollWidth <= e.clientWidth"), state

    def switch(label):
        find("button:visible").filter(has_text=re.compile(label + r"\s*$")).first.click()

    try:
        response = page.goto("http://127.0.0.1:8080/")
        assert response.ok, response.status
        expect(price).to_have_value("10000")
        expect(items.first).to_be_visible()
        initial = items.count()
        layout("initial")
        items.first.click()
        expect(detail).to_be_visible()
        layout("detail")
        find("article summary").first.click()
        expect(find("article details").first).to_contain_text("87,000,000원")
        find(".investment summary").click()
        expect(find(".investment")).to_contain_text("15년 손익")
        find("#refresh").click()
        expect(find("#refresh")).to_have_text("변경 없음")
        find("#watch").click()
        find("#close").click()
        expect(detail).to_be_hidden()
        find("#only").check()
        expect(items).to_have_count(1)
        find("#only").uncheck()
        expect(items).to_have_count(initial)
        switch("지도")
        expect(find("#map svg").first).to_be_visible()
        layout("map")
        switch("표")
        expect(find("table").first).to_be_visible()
        layout("table")
        switch("카드")
        expect(items.first).to_be_visible()
        layout("cards")
        price.fill("1")
        price.blur()
        expect(items).to_have_count(0)
        layout("empty")
        page.reload(wait_until="networkidle")
        expect(price).to_have_value("1")
        expect(items).to_have_count(0)
        find("#reset").click()
        expect(price).to_have_value("10000")
        expect(items).to_have_count(initial)
        find("#only").check()
        expect(items).to_have_count(1)
        layout("restored watch")
        assert not errors, errors
        print(f"PASS {width}px ({initial} initial results)")
    finally:
        context.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        try:
            for viewport in [390, 1366]:
                smoke(browser, viewport)
        finally:
            browser.close()
