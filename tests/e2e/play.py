"""Plays every game to its result screen in a real browser.

    npm run dev -- --port 5173      (the dev build exposes the answers the script needs)
    python3 tests/e2e/play.py [age 0-2] [game ...]
"""
import random
import re
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = 'http://localhost:5173/'
SOURCE = (Path(__file__).resolve().parents[2] / 'src/data/games.ts').read_text()
GAMES = re.findall(r"^  g\('(\w+)', '(\w+)'", SOURCE, re.M)

def over(p): return p.locator('[data-result]').count() > 0

def until_over(p, act, limit=240):
    end = time.time() + limit
    while not over(p):
        if time.time() > end: raise TimeoutError('no result screen')
        act()

def quiz(p):
    def act():
        nxt = p.locator('[aria-live] .btn')
        if nxt.count(): nxt.first.click(); return
        ok = p.locator('[data-ok]:not(.right)')
        if ok.count(): ok.first.click(timeout=2000)
        p.wait_for_timeout(120)
    until_over(p, act)

def board(p):
    p.click('[data-go]')
    def act():
        to = p.locator('[data-to]')
        if to.count(): to.nth(random.randrange(to.count())).click(force=True)
        else:
            can = p.locator('[data-can]')
            if can.count(): can.nth(random.randrange(can.count())).click(force=True)
        p.wait_for_timeout(60)
    until_over(p, act, 420)

def joraben(p):
    def act():
        root = p.locator('[data-phase]')
        phase = root.get_attribute('data-phase')
        if phase == 'guess':
            spot = int(root.get_attribute('data-spot'))
            p.click('[data-call=puch]'); p.locator('[data-sock]:not([disabled])').nth(0 if spot else 1).click(force=True); p.wait_for_timeout(100)
            p.click('[data-call=gul]'); p.click(f'[data-sock="{spot}"]', force=True)
        elif phase == 'hide': p.click('[data-sock="2"]')
        elif phase == 'shown': p.click('[data-next]')
        p.wait_for_timeout(150)
    until_over(p, act)

def marbles(p):
    b = p.locator('[data-marbles]').bounding_box()
    x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] * 385 / 460
    def act():
        p.mouse.move(x, y); p.mouse.down(); p.mouse.move(x + random.randint(-45, 45), y + 66, steps=4); p.mouse.up(); p.wait_for_timeout(700)
    until_over(p, act)

def memory(p):
    seen = {}
    for i, c in enumerate(p.locator('[data-card]').all()): seen.setdefault(c.get_attribute('data-card'), []).append(i)
    for a, b in seen.values():
        p.locator('[data-card]').nth(a).click(); p.locator('[data-card]').nth(b).click(); p.wait_for_timeout(650)
    until_over(p, lambda: p.wait_for_timeout(200), 10)

def wordguess(p):
    def act():
        word = p.locator('[data-word]').get_attribute('data-word')
        for l in dict.fromkeys(re.findall('وو|.', word)):
            k = p.locator(f'[data-key="{l}"]:not([disabled])')
            if k.count(): k.click()
        p.wait_for_timeout(2100)
    until_over(p, act)

def reflex(p):
    def act():
        k = p.locator('[data-pop=kew]')
        if k.count():
            try: k.first.dispatch_event('pointerdown', timeout=300)
            except Exception: pass
        p.wait_for_timeout(120)
    until_over(p, act)

def difference(p):
    for i in p.locator('[data-diff]').get_attribute('data-diff').split(','): p.click(f'[data-spot-i="{i}"]'); p.wait_for_timeout(60)
    until_over(p, lambda: p.wait_for_timeout(200), 10)

def puzzle(p):
    n = p.locator('[data-tile]').count()
    for i in range(n):
        now = [int(t.get_attribute('data-tile')) for t in p.locator('[data-tile]').all()]
        if now[i] != i: p.locator('[data-tile]').nth(i).click(); p.locator('[data-tile]').nth(now.index(i)).click()
    until_over(p, lambda: p.wait_for_timeout(200), 10)

def sudoku(p):
    def act():
        # The last hint opens the result screen, which then covers the button.
        if 0 in [len(c) for c in p.locator('[data-cell]').all_inner_texts()]: p.click('[data-hint]')
        p.wait_for_timeout(50)
    until_over(p, act)

def letters(p):
    p.click('[data-go]')
    def act():
        p.wait_for_timeout(300)
        c = p.locator('[data-trace]')
        if not c.count(): return
        b = c.bounding_box()
        p.mouse.move(b['x'] + 5, b['y'] + 8); p.mouse.down()
        for k in range(14):
            y = b['y'] + 8 + k * (b['height'] - 16) / 13
            p.mouse.move(b['x'] + (5 if k % 2 else b['width'] - 5), y, steps=3); p.mouse.move(b['x'] + (5 if k % 2 else b['width'] - 5), y + 14)
        p.mouse.up(); p.locator('.btn:not(.btn-plain)').click(timeout=3000)
    until_over(p, act)

def meanings(p):
    def act():
        w = p.locator('[data-w]:not([disabled])')
        if w.count():
            k = w.first.get_attribute('data-w'); w.first.click(); p.click(f'[data-m="{k}"]')
        p.wait_for_timeout(150)
    until_over(p, act)

def arrange(p):
    words = dict(re.findall(r'^\s+([^|\s]+)\|([^|]+)\|', (Path(__file__).resolve().parents[2] / 'src/data/words.ts').read_text(), re.M))
    by_pic = {e: w for w, e in words.items()}
    def act():
        w = by_pic[p.locator('.panel span').first.inner_text()]
        for l in re.findall('وو|.', w): p.locator(f'[data-l="{l}"]:not([disabled])').first.click()
        p.wait_for_timeout(1350)
    until_over(p, act)

def numbers(p):
    def act():
        g = p.locator('[data-good]:not([disabled])')
        if g.count(): g.first.click(force=True)
        p.wait_for_timeout(120)
    until_over(p, act)

def coloring(p):
    for i in range(6): p.locator('[data-paint]').nth(i).click(); p.locator('[data-area]').nth(i).dispatch_event('click')
    p.click('[data-done]')

def draw(p):
    b = p.locator('[data-draw]').bounding_box()
    for i in range(4): p.mouse.move(b['x'] + 30, b['y'] + 30 + i * 40); p.mouse.down(); p.mouse.move(b['x'] + 200, b['y'] + 60 + i * 40, steps=8); p.mouse.up()
    p.click('[data-done]')

def mirror(p):
    for pen in p.locator('[data-pen]').all():
        pen.click()
        for c in p.locator(f'[data-goal="{pen.get_attribute("data-pen")}"]').all(): c.click()
    until_over(p, lambda: p.wait_for_timeout(200), 10)

def kilim(p):
    b = p.locator('[data-kilim]').bounding_box()
    for i in range(4): p.locator('[data-paint]').nth(i).click(); p.mouse.move(b['x'] + 30, b['y'] + 45 + i * 28); p.mouse.down(); p.mouse.move(b['x'] + b['width'] / 2, b['y'] + 45 + i * 28, steps=12); p.mouse.up()
    p.click('[data-done]')

def character(p):
    for i in range(5):
        p.locator('[role=tab]').nth(i).click()
        for x in p.locator('[data-look]').all(): x.click()
    p.click('[data-done]')

def guide(p):
    while p.locator('[data-forward]').count(): p.click('[data-forward]')
    p.click('[data-quiz]'); quiz(p)

def surah(p):
    p.locator('[data-surah]:not([disabled])').last.click(); p.click('[data-tab=test]'); p.click('[data-tiles]')
    def act():
        # Tiles are numbered in reading order; equal words may be swapped, so any refusal is simply skipped.
        t = p.locator('[data-tile-no]:not([disabled])')
        nos = [int(x.get_attribute('data-tile-no')) for x in t.all()]
        if nos: p.locator(f'[data-tile-no="{min(nos)}"]').click(timeout=1500)
        else: p.wait_for_timeout(150)
    until_over(p, act)

def adhkar(p):
    p.click('[data-lesson=tashahhud]'); p.click('[data-totest]')
    until_over(p, tiles(p))

def tiles(p):
    def act():
        nos = [int(x.get_attribute('data-tile-no')) for x in p.locator('[data-tile-no]:not([disabled])').all()]
        if nos: p.locator(f'[data-tile-no="{min(nos)}"]').click(timeout=1500)
        else: p.wait_for_timeout(150)
    return act

def story(p): p.click('[data-read]'); quiz(p)

PLAY = {**globals(), 'wudu': guide, 'salah': guide, 'seerah': guide, 'quran': surah, 'dama': board, 'kmemory': memory}

def main():
    age = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    chosen = sys.argv[2:] or [g for g, _ in GAMES]
    failed = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        page.goto(URL); page.click(f'[data-age="{age}"]'); page.click('[data-enter]')
        for game in chosen:
            errors.clear(); t0 = time.time()
            try:
                page.goto(f'{URL}#/play/{game}'); page.click('[data-start]'); page.wait_for_timeout(500)
                fn = PLAY.get(game)
                (fn if callable(fn) else quiz)(page)
                page.wait_for_selector('[data-result]', timeout=5000)
                stars = page.locator('[data-result]').get_attribute('data-result')
                if errors: raise RuntimeError(errors[0])
                print(f'ok   age {age} {game:11} {stars} stars {time.time() - t0:5.1f}s', flush=True)
            except Exception as e:
                failed.append(game); print(f'FAIL age {age} {game}: {str(e)[:300]}', flush=True)
                page.screenshot(path=f'/tmp/fail_{age}_{game}.png'); page.goto('about:blank'); page.goto(URL)
        browser.close()
    sys.exit(1 if failed else 0)

if __name__ == '__main__':
    main()
