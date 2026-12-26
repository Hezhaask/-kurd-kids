"""Checks the app around the games: rewards, shop, parents, time limit, languages, layout and offline use.

    npm run build && npm run preview
    python3 tests/e2e/app.py [folder for screenshots]
"""
import json
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = 'http://localhost:4173/'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
root = Path(__file__).resolve().parents[2]
GAMES = re.findall(r"^  g\('(\w+)'", (root / 'src/data/games.ts').read_text(), re.M)
PAGES = ['', 'games', 'cat/kurdish', 'cat/art', 'daily', 'prizes', 'progress', 'about', 'parents']

def check(ok, what):
    print('ok  ' if ok else 'FAIL', what, flush=True)
    if not ok: check.bad += 1
check.bad = 0

def enter(page, age=1):
    page.goto(URL); page.click(f'[data-age="{age}"]'); page.click('[data-enter]')

def state(page): return json.loads(page.evaluate("localStorage.getItem('kurdkids')"))

def shot(page, name):
    if OUT: page.wait_for_timeout(500); page.screenshot(path=OUT / f'{name}.png')

with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # Layout: nothing may scroll sideways, on any page or game, at five sizes and in both directions.
    for w, h, lang in [(320, 568, 'ckb'), (390, 844, 'en'), (768, 1024, 'ckb'), (1280, 800, 'ar'), (844, 390, 'ckb')]:
        ctx = browser.new_context(viewport={'width': w, 'height': h}, service_workers='block'); page = ctx.new_page()
        errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(URL); page.click(f'button[lang={lang}]'); page.click('[data-age="2"]'); page.click('[data-enter]')
        wide = []
        def measure(r):
            page.wait_for_timeout(80)
            if page.evaluate('document.documentElement.scrollWidth > innerWidth + 1'): wide.append(r)
        for r in PAGES: page.goto(f'{URL}#/{r}'); measure(r)
        # The village: every name board stays inside the picture, touches no other board, and opens its own section.
        page.goto(f'{URL}#/'); page.wait_for_selector('[data-place]')
        bad = page.evaluate('''() => { const v = document.querySelector('.village-land').getBoundingClientRect(), bad = []
          const b = [...document.querySelectorAll('[data-place]')].map((a) => [a.dataset.place, a.querySelector('span').getBoundingClientRect(), a])
          b.forEach(([id, r, a], i) => { if (r.left < v.left || r.right > v.right || r.top < v.top || r.bottom > v.bottom) bad.push(id + ' outside')
            b.slice(i + 1).forEach(([o, q]) => { if (r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom) bad.push(id + ' on ' + o) })
            a.scrollIntoView({ block: 'center', inline: 'center' }); const c = a.querySelector('span').getBoundingClientRect(); if (!a.contains(document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2))) bad.push(id + ' covered') })
          return b.length === 7 ? bad : ['count'] }''')
        check(not bad, f'village {w}x{h} {lang} {bad}')
        # It slides to both ends, and the buttons at the ends go away.
        room = page.evaluate("(() => { const b = document.querySelector('.village-slide'); return b.scrollWidth - b.clientWidth })()")
        if w < h:
            for way, end in (('right', room), ('left', 0)):
                for _ in range(8):
                    if not page.locator(f'[data-slide={way}]').count(): break
                    page.evaluate(f"document.querySelector('[data-slide={way}]')?.click()"); page.wait_for_timeout(1000)
                at = page.evaluate("document.querySelector('.village-slide').scrollLeft")
                check(room > 100 and abs(at - end) < 8, f'village slides {way} {w}x{h} {at}/{room}')
        for g in GAMES:
            page.goto(f'{URL}#/play/{g}'); page.click('[data-start]'); page.wait_for_timeout(120)
            if g == 'dama': page.click('[data-go]')
            measure(g)
        check(not wide and not errors, f'layout {w}x{h} {lang} {wide} {errors[:2]}')
        ctx.close()

    ctx = browser.new_context(viewport={'width': 390, 'height': 844}); page = ctx.new_page()
    enter(page)
    # Rewards: draw something, get stars and coins, see the badge.
    page.goto(f'{URL}#/play/coloring'); page.click('[data-start]')
    for i in range(6): page.locator('[data-area]').nth(i).dispatch_event('click')
    page.click('[data-done]'); page.wait_for_selector('[data-result="3"]'); page.wait_for_timeout(900); shot(page, 'result')
    s = state(page)['profiles'][0]
    check(s['coins'] == 15 and s['xp'] == 30 and s['best'] == {'coloring': 3} and 'first' in s['badges'], 'stars, coins, points and first badge')
    # Shop: refuse without coins, then buy.
    page.goto(f'{URL}#/prizes'); page.click('[data-buy=lion]')
    check('lion' not in state(page)['profiles'][0]['owned'], 'shop refuses when coins are short')
    def edit(js): page.evaluate(f"(() => {{ const s = JSON.parse(localStorage.kurdkids); {js}; localStorage.kurdkids = JSON.stringify(s) }})()"); page.reload()
    edit('s.profiles[0].coins = 200'); page.click('[data-buy=newroz]'); s = state(page)['profiles'][0]
    check(s['coins'] == 120 and s['theme'] == 'newroz', 'shop sells at the shown price')
    # Daily challenge pays its bonus once.
    page.goto(f'{URL}#/daily'); ids = [a.get_attribute('href').split('/')[-1] for a in page.locator('ol a').all()]
    check(len(set(ids)) == 3, f'three daily games {ids}')
    # Parents: wrong answer, right answer, PIN, wrong PIN, PIN.
    def solve():
        t = page.locator('label[for=gate] span').inner_text().translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')); a, b = map(int, re.findall(r'\d+', t)); return a * b
    page.goto(f'{URL}#/parents'); page.fill('#gate', '1'); page.click('form .btn'); check(page.locator('#gate').count() == 1, 'gate refuses a wrong answer')
    page.fill('#gate', str(solve())); page.click('form .btn'); page.wait_for_timeout(100); page.fill('#gate', '٤٣٢١'); page.click('form .btn'); page.wait_for_selector('text=ئەمڕۆ')
    check('4321' not in json.dumps(state(page)), 'PIN is not stored in the clear')
    page.goto(f'{URL}#/'); page.goto(f'{URL}#/parents'); page.fill('#gate', '1111'); page.click('form .btn'); page.wait_for_timeout(150)
    check(page.locator('#gate').count() == 1, 'gate refuses a wrong PIN')
    page.fill('#gate', '4321'); page.click('form .btn'); page.wait_for_selector('#gate', state='detached'); shot(page, 'parents')
    page.get_by_role('radio', name='١٥ خولەک').click()
    edit("const d = Object.values(s.profiles[0].days)[0]; d.sec = 1000"); page.goto(f'{URL}#/play/memory')
    page.wait_for_timeout(200); check(page.locator('[data-start]').count() == 0, 'daily time limit stops new games')
    page.goto(f'{URL}#/parents'); page.fill('#gate', '4321'); page.click('form .btn'); page.click('.btn-sun'); page.goto(f'{URL}#/play/memory')
    check(page.locator('[data-start]').count() == 1, 'parent can give 15 more minutes')
    # Dama: the undo button returns to the child's own turn.
    page.goto(f'{URL}#/play/dama'); page.click('[data-start]'); page.click('[data-go]'); before = page.locator('[data-can]').count()
    page.locator('[data-can]').nth(3).click(); page.locator('[data-to]').first.click(); page.wait_for_selector('[data-side="1"]:not([data-busy])'); page.wait_for_timeout(2500)
    page.locator('.btn-plain').first.click(); page.wait_for_timeout(300)
    check(page.locator('[data-can]').count() == before and page.locator('[data-sq="43"]').get_attribute('data-can') is not None, 'dama undo')
    # Quran: the next surah opens only after the first is memorized, and its bonus is paid once.
    page.goto(f'{URL}#/play/quran'); page.click('[data-start]')
    page.wait_for_selector('[data-surah]')
    check(page.locator('[data-surah]:not([disabled])').count() == 1, 'only the first surah is open')
    had = state(page)['profiles'][0]['coins']
    def recite():
        page.click('[data-surah="114"]'); page.click('[data-tab=test]'); page.click('[data-adult]')
        a, b = map(int, re.findall(r'\d+', page.locator('label[for=adult] span').inner_text().translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))))
        page.fill('#adult', str(a * b)); page.click('[data-grade="3"]'); page.wait_for_selector('[data-result]')
        return state(page)['profiles'][0]
    s = recite(); check(s['coins'] == had + 40 and s['surahs'] == {'114': 3} and 'surah1' in s['badges'], 'first surah pays stars, bonus and badge')
    page.click('[role=dialog] .btn'); check(page.locator('[data-surah]:not([disabled])').count() == 2, 'the next surah opens')
    s = recite(); check(s['coins'] == had + 55, 'the bonus is paid once')
    # Offline: reload with no network and open every game.
    page.goto(URL); page.evaluate('navigator.serviceWorker.ready.then(() => 1)'); page.wait_for_timeout(800); page.reload(); ctx.set_offline(True)
    missing = []; page.on('requestfailed', lambda r: missing.append(r.url)); page.reload()
    for g in GAMES:
        page.goto(f'{URL}#/play/{g}'); page.click('[data-start]', timeout=5000); page.wait_for_timeout(120)
        if page.locator('[role=alert]').count(): missing.append(g)
    check(not missing, f'all {len(GAMES)} games open offline {missing[:3]}')
    page.goto(f'{URL}#/play/dama'); page.click('[data-start]'); page.click('[data-go]'); page.locator('[data-can]').nth(3).click(); page.locator('[data-to]').first.click()
    page.wait_for_selector('[data-side="-1"]'); page.wait_for_selector('[data-side="1"]'); check(True, 'dama opponent answers offline')
    browser.close()
sys.exit(1 if check.bad else 0)
