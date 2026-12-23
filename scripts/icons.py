"""Renders public/icon.svg into the PNG sizes the web manifest needs. Needs: pip install playwright"""
from pathlib import Path
from playwright.sync_api import sync_playwright

public = Path(__file__).resolve().parent.parent / 'public'
svg = (public / 'icon.svg').read_text()
square = svg.replace('rx="112" ', '')
# Maskable icons are cropped to a circle by Android, so the drawing sits in the safe zone.
safe = square.replace('translate(56 40) scale(4)', 'translate(116 106) scale(2.8)')

with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, size, source in [('icon-192', 192, svg), ('icon-512', 512, svg), ('icon-maskable', 512, safe), ('apple-touch-icon', 180, square)]:
        page = browser.new_page(viewport={'width': size, 'height': size})
        page.set_content(f'<style>body{{margin:0;background:transparent}}svg{{display:block;width:{size}px}}</style>{source}')
        page.screenshot(path=public / f'{name}.png', omit_background=True)
    browser.close()
