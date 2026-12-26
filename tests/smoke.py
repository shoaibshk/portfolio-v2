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
        expect(page.locator('.card')).to_have_count(6)
        assert page.locator('#about img').evaluate('img=>img.naturalWidth') > 0
        picker = page.get_by_label('Colour theme')
        expect(picker).to_have_value('sand')
        assert page.locator('img').evaluate_all('imgs=>imgs.every(img=>img.naturalWidth>0)')
        for i in (0,4,1):
            page.locator('.road li').nth(i).evaluate('el=>el.scrollIntoView({block:"center"})')
            expect(page.locator('.road li').nth(i)).to_have_class('current')
        for value in ['navy', 'sand', 'pearl', 'olive', 'dark', 'emerald']:
            picker.select_option(value)
            expect(picker).to_have_value(value)
        picker.select_option('navy')
        page.reload(wait_until='networkidle')
        expect(picker).to_have_value('navy')
        picker.select_option('sand')
        page.emulate_media(reduced_motion='no-preference')
        page.add_style_tag(content='html{scroll-behavior:auto!important}')
        for stop in page.locator('.road button').all():
            stop.evaluate("el=>el.scrollIntoView({block:'center'})")
            page.wait_for_timeout(550)
            stop.click()
            expect(page.locator('dialog')).to_be_visible()
            if 'CarDekho' in stop.inner_text():
                expect(page.locator('dialog')).to_contain_text('Jun 2019')
                if os.getenv('CAPTURE'):
                    page.screenshot(path=f'../journal/review/09-internship-{width}.png')
            page.keyboard.press('Escape')
        if os.getenv('CAPTURE'):
            page.add_style_tag(content="header{visibility:hidden}")
            for section in ['certifications','interests']:
                page.locator('#'+section).screenshot(path=f'../journal/review/{section}-{width}.png')
            page.mouse.move(0,0)
            page.evaluate('document.activeElement.blur()')
            page.locator('.road li').nth(3).evaluate('el=>el.scrollIntoView({block:"center"})')
            page.wait_for_timeout(550)
            page.locator('#experience').screenshot(path=f'../journal/review/10-road-{width}.png')
            page.locator('#about').screenshot(path=f'../journal/review/11-about-{width}.png')
            page.add_style_tag(content="header{visibility:visible}")
        page.evaluate('scrollTo(0,0)')
        if os.getenv('CAPTURE'):
            page.screenshot(path=f'../journal/review/12-home-{width}.png')
        page.get_by_role('button', name='Dark mode').click()
        page.reload(wait_until='networkidle')
        expect(page.locator('html')).to_have_attribute('data-theme','dark')
        page.get_by_role('button', name='Recruiter view').click()
        expect(page.locator('.quick')).to_be_visible()
        with page.expect_download() as download:
            page.get_by_text('Résumé ↓').click()
        assert Path(download.value.path()).read_bytes().startswith(b'%PDF')
        page.get_by_role('button', name='Engineering', exact=True).click()
        expect(page.locator('.card')).to_have_count(1)
        page.locator('.card').click()
        expect(page.locator('h1')).to_have_text('ISOCEL')
        if os.getenv('CAPTURE') and width == 1440:
            page.screenshot(path='../journal/review/13-isocel.png')
        page.go_back(wait_until='networkidle')
        expect(page.locator('.card')).to_have_count(1)
        for slug in ('squeegy','quickplate','print','isocel','koda','lifestyle'):
            assert page.goto(url+'projects/'+slug+'/').ok
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
        print(width, 'passed')
    browser.close()
