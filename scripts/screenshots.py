"""Takes the pictures used in README.md. Run `npm run build && npm run preview` first."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = 'http://localhost:4173/'
docs = Path(__file__).resolve().parent.parent / 'docs'

with sync_playwright() as p:
    browser = p.chromium.launch()

    def enter(width, height):
        page = browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1.5, service_workers='block').new_page()
        page.goto(URL)
        page.click('[data-age="1"]')
        page.click('[data-enter]')
        return page

    def shoot(page, name):
        page.wait_for_timeout(700)
        page.screenshot(path=docs / f'{name}.jpg', type='jpeg', quality=86)

    phone = enter(390, 800)
    shoot(phone, 'home')
    phone.goto(f'{URL}#/cat/kurdish')
    shoot(phone, 'kurdish')
    phone.goto(f'{URL}#/play/dama')
    phone.click('[data-start]')
    phone.click('[data-go]')
    for _ in range(3):
        phone.locator('[data-can]').nth(2).click()
        phone.locator('[data-to]').first.click()
        phone.wait_for_timeout(2600)
    phone.locator('[data-can]').first.click()
    shoot(phone, 'dama')
    phone.goto(f'{URL}#/play/joraben')
    phone.click('[data-start]')
    phone.wait_for_selector('[data-call]')
    shoot(phone, 'joraben')
    phone.goto(f'{URL}#/play/missing')
    phone.click('[data-start]')
    shoot(phone, 'missing')
    phone.goto(f'{URL}#/play/kilim')
    phone.click('[data-start]')
    box = phone.locator('[data-kilim]').bounding_box()
    cell = box['width'] / 112 * 100 / 12
    left, top = box['x'] + box['width'] / 112 * 6, box['y'] + box['height'] / 124 * 12
    rows = ['400004', '040031', '004312', '003121', '031210', '312101']
    paint = {'1': '#dc2626', '2': '#facc15', '3': '#38bdf8', '4': '#f97316'}
    for y, row in enumerate(rows):
        for x, d in enumerate(row):
            if d != '0':
                phone.click(f'[data-paint="{paint[d]}"]')
                phone.mouse.click(left + (x + .5) * cell, top + (y + .5) * cell)
    shoot(phone, 'kilim')
    shoot(enter(1280, 800), 'desktop')
    browser.close()
