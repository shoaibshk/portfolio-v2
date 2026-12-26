"""Run after npm run build with a local server serving out/ at port 8033."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = os.getenv('BASE_URL', 'http://127.0.0.1:8033/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for width, height in [(1440, 900), (375, 812)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(url, wait_until='networkidle')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        expect(page.locator('.card')).to_have_count(4)
        if os.getenv('CAPTURE'):
            page.screenshot(path=f'../journal/06-home-{width}.png')
        page.get_by_role('button', name='Dark mode').click()
        page.reload(wait_until='networkidle')
        expect(page.locator('html')).to_have_attribute('data-theme','dark')
        page.get_by_role('button', name='Recruiter view').click()
        expect(page.locator('.quick')).to_be_visible()
        with page.expect_download() as download:
            page.get_by_text('Résumé ↓').click()
        assert Path(download.value.path()).read_bytes().startswith(b'%PDF')
        page.get_by_role('button', name='Engineering').click()
        expect(page.locator('.card')).to_have_count(1)
        page.locator('.card').click()
        expect(page.locator('h1')).to_have_text('ISOCEL')
        if os.getenv('CAPTURE') and width == 1440:
            page.screenshot(path='../journal/07-isocel.png')
        page.go_back(wait_until='networkidle')
        expect(page.locator('.card')).to_have_count(1)
        for slug in ('squeegy','quickplate','print','isocel'):
            assert page.goto(url+'projects/'+slug+'/').ok
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
        print(width, 'passed')
    browser.close()
