"""Focused companion checks; no external messages or content writes."""
import os
import threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
server = ThreadingHTTPServer(("127.0.0.1", 8061), partial(SimpleHTTPRequestHandler, directory="out"))
threading.Thread(target=server.serve_forever, daemon=True).start()
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROME_PATH','/tmp/chromium'), args=['--no-sandbox'])
    for width, height, motion in [(1440,900,'no-preference'),(375,812,'no-preference'),(320,720,'reduce')]:
        p=b.new_page(viewport={'width':width,'height':height},reduced_motion=motion)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.route('https://*.supabase.co/**',lambda r:r.fulfill(json=[]))
        p.goto(os.getenv('BASE_URL','http://127.0.0.1:8061/'),wait_until='networkidle')
        expect(p.locator('[data-mascot]')).to_have_count(1)
        for slot in ['mascot-welcome','mascot-about','mascot-contact']:
            p.evaluate('document.activeElement.blur()')
            p.locator('#'+slot).evaluate("el=>el.scrollIntoView({block:'center'})")
            expect(p.locator('#'+slot+' [data-mascot]')).to_have_count(1)
            p.get_by_role('button',name='Say hello to the mascot',exact=True).click()
            expect(p.locator('[data-mascot] button').first).to_have_class(__import__('re').compile('greeting'))
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        p.get_by_role('button',name='Hide mascot',exact=True).click()
        expect(p.get_by_role('button',name='Say hello to the mascot',exact=True)).to_have_count(0)
        p.reload(wait_until='networkidle')
        expect(p.get_by_role('button',name='Show mascot',exact=True)).to_have_count(1)
        p.get_by_role('button',name='Show mascot',exact=True).click()
        p.evaluate('document.activeElement.blur()')
        p.locator('#mascot-welcome').evaluate("el=>el.scrollIntoView({block:'center'})")
        for theme in ['sand','emerald','navy','pearl','olive','dark']:
            p.evaluate("theme=>{document.documentElement.dataset.palette=theme;document.documentElement.dataset.theme=theme==='dark'?'dark':'light'}",theme)
            expect(p.get_by_role('button',name='Say hello to the mascot',exact=True)).to_be_visible()
        p.get_by_role('button',name='Say hello to the mascot',exact=True).focus()
        p.keyboard.press('Enter')
        if motion=='reduce':
            assert p.locator('[data-mascot] svg g').evaluate_all("els=>els.every(el=>getComputedStyle(el).animationName==='none')")
        p.screenshot(path=f'/workspace/scratch/d60c84b0f544/journal/mascot-{width}.png')
        assert not errors,errors
        print('PASS',width,motion,'three spots, click/keyboard, hide persistence, themes, overflow')
        p.close()
    b.close()
