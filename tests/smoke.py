"""Run after npm run build with a local server serving out/ at port 8033."""
import os, re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = os.getenv('BASE_URL', 'http://127.0.0.1:8033/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for width, height in [(1440, 900), (375, 812)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://*.supabase.co/**',lambda r:r.fulfill(status=200,json=[]))
        page.goto(url, wait_until='networkidle')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        expect(page.locator('.card')).to_have_count(0)
        expect(page.locator('.road')).to_have_count(0)
        expect(page.locator('.badge')).to_have_count(0)
        assert page.locator('#about .profile img').count() == 1
        interests = page.locator('#interests')
        projects = page.locator('#work')
        assert page.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('/interests/')).length") == 0
        interests.evaluate("el=>el.scrollIntoView({block:'center'})")
        page.wait_for_function("document.querySelector('#interests .front img')?.naturalWidth > 0")
        assert page.locator('#interests img').count() <= 3
        assert page.locator('#interests .front img').evaluate('el=>getComputedStyle(el).animationName')=='none'
        for _ in range(7):
            interests.get_by_role('button',name='Next interest').click()
            page.wait_for_function("document.querySelector('#interests .front img')?.naturalWidth > 0")
        expect(interests.locator('img')).to_have_count(7)
        expect(interests.locator('.front')).to_contain_text('Football')
        for name, link in [('Hiking','trails'),('Reading','recommendations'),('Music','playlist')]:
            interests.get_by_role('button',name='Next interest').click()
            expect(interests.locator('.front')).to_contain_text(name)
            interests.locator('.front button').click()
            expect(interests.locator('dialog')).to_be_visible()
            if name=='Reading':
                expect(interests.locator('li')).to_have_count(3)
                if os.getenv('CAPTURE'): page.screenshot(path=f'../journal/v12/books-{width}.png')
            page.keyboard.press('Escape')
        interests.get_by_role('button',name='Previous interest').click()
        page.locator('nav a[href="#work"]').click()
        expect(page.locator('.card')).to_have_count(6)
        for region in (projects, interests):
            region.locator('.deck').evaluate("el=>el.scrollIntoView({block:'center'})")
            box=region.locator('.front').bounding_box()
            x=box['x']+box['width']/2
            y=box['y']+90
            page.mouse.move(x,y)
            page.mouse.down()
            page.mouse.move(x-94,y,steps=10)
            page.mouse.up()
        expect(projects.locator('.front')).to_contain_text('QuickPlate')
        expect(interests.locator('.front')).to_contain_text('Music')
        projects.get_by_role('button',name='Previous project').click()
        expect(projects.locator('.front')).to_contain_text('Squeegy')
        for label,count in [('Automation',1),('Product',2),('Engineering',1),('Operations',2),('All',6)]:
            projects.get_by_role('button',name=label,exact=True).click()
            expect(projects.locator('.card')).to_have_count(count)
        if os.getenv('CAPTURE'):
            page.add_style_tag(content='header{visibility:hidden}')
            projects.screenshot(path=f'../journal/v12/projects-{width}.png')
            page.add_style_tag(content='header{visibility:visible}')
        picker = page.get_by_label('Colour theme')
        expect(picker).to_have_value('sand')
        page.locator('#certifications').evaluate("el=>el.scrollIntoView()")
        expect(page.locator('.badge')).to_have_count(6)
        page.locator('nav a[href="#experience"]').click()
        expect(page.locator('.road button')).to_have_count(7)
        for el in page.locator('img:not(.scene img)').all():
            el.scroll_into_view_if_needed()
            el.evaluate('img=>img.decode()')
        for i in (0,4,1):
            page.locator('.road > li').nth(i).evaluate('el=>el.scrollIntoView({block:"center"})')
            expect(page.locator('.road > li').nth(i)).to_have_class(re.compile('current'))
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
            expect(stop).to_have_attribute('aria-expanded','true')
            detail=page.locator('.bio:visible')
            expect(detail).to_be_visible()
            assert detail.locator('li').count()>=4
            if 'Sopra Steria' in stop.inner_text() and os.getenv('CAPTURE'):
                page.wait_for_timeout(750)
                page.locator('.expanded').screenshot(path=f'../journal/v12/sopra-{width}.png')
            if 'CarDekho' in stop.inner_text():
                expect(stop).to_contain_text('Jun 2019')
            page.keyboard.press('Escape')
            expect(stop).to_have_attribute('aria-expanded','false')
        expect(page.locator('h1')).to_contain_text('Shaikh, PMP, CSPO')
        expect(page.locator('.rangeBar')).to_have_count(7)
        assert '4 yrs' in page.locator('.rangeBar').last.get_attribute('aria-label')
        page.locator('.rangeBar').last.click()
        expect(page.locator('#bio-6')).to_be_visible()
        page.keyboard.press('Escape')
        page.wait_for_timeout(800)
        if os.getenv('CAPTURE'):
            page.add_style_tag(content="header{visibility:hidden}")
            for section in ['certifications','interests']:
                page.locator('#'+section).screenshot(path=f'../journal/v12/{section}-{width}.png')
            page.mouse.move(0,0)
            page.evaluate('document.activeElement.blur()')
            page.locator('.road > li').nth(3).evaluate('el=>el.scrollIntoView({block:"center"})')
            page.wait_for_timeout(550)

            page.screenshot(path=f'../journal/v12/10-road-{width}.png')
            page.locator('#about').screenshot(path=f'../journal/v12/11-about-{width}.png')
            page.add_style_tag(content="header{visibility:visible}")
        page.evaluate('scrollTo(0,0)')
        if os.getenv('CAPTURE'):
            page.screenshot(path=f'../journal/v12/12-home-{width}.png')
        picker.select_option('dark')
        page.reload(wait_until='networkidle')
        expect(page.locator('html')).to_have_attribute('data-theme','dark')
        page.get_by_role('button', name='Recruiter view').click()
        expect(page.locator('.quick')).to_be_visible()
        with page.expect_download() as download:
            page.get_by_text('Résumé ↓').click()
        assert Path(download.value.path()).read_bytes().startswith(b'%PDF')
        page.locator('nav a[href="#work"]').click()
        page.get_by_role('button', name='Engineering', exact=True).click()
        expect(page.locator('.card')).to_have_count(1)
        page.locator('.card').click()
        expect(page.locator('h1')).to_have_text('ISOCEL')
        if os.getenv('CAPTURE') and width == 1440:
            page.screenshot(path='../journal/v12/13-isocel.png')
        page.go_back(wait_until='networkidle')
        expect(page.locator('.card')).to_have_count(1)
        for slug in ('squeegy','quickplate','print','isocel','koda','lifestyle'):
            assert page.goto(url+'projects/'+slug+'/').ok
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
        print(width, 'passed')
    browser.close()
