"""Check scroll-driven walking, reversal, resize and accessibility without external writes."""
import os, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright, expect
server=ThreadingHTTPServer(('127.0.0.1',8061),partial(SimpleHTTPRequestHandler,directory='out'))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH','/tmp/chromium'),args=['--no-sandbox'])
 for width,height,motion in [(1440,900,'no-preference'),(375,812,'no-preference'),(320,720,'reduce')]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion=motion)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://*.supabase.co/**',lambda r:r.fulfill(json=[]))
  p.goto('http://127.0.0.1:8061/',wait_until='networkidle')
  m=p.locator('[data-mascot]')
  expect(m).to_have_count(1)
  x0=m.bounding_box()['x']
  p.evaluate('window.scrollTo(0,document.documentElement.scrollHeight)')
  if motion!='reduce':
   expect(m).to_have_attribute('data-walking','true')
   expect(m).to_have_attribute('data-direction','right')
   p.wait_for_timeout(2500)
   x1=m.bounding_box()['x']; assert x1>x0+30,(x0,x1)
   p.evaluate('window.scrollTo(0,0)')
   expect(m).to_have_attribute('data-direction','left')
   p.wait_for_timeout(2500)
   assert m.bounding_box()['x']<x1
  else:
   p.wait_for_timeout(300)
   assert abs(m.bounding_box()['x']-x0)<2
   assert m.locator('*').evaluate_all("els=>els.every(el=>getComputedStyle(el).animationName==='none')")
  p.set_viewport_size({'width':320,'height':700})
  p.wait_for_timeout(1000)
  box=m.bounding_box(); assert box['x']>=0 and box['x']+box['width']<=320
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.get_by_role('button',name='Say hello to the mascot',exact=True).click()
  p.get_by_role('button',name='Hide mascot',exact=True).click()
  expect(p.get_by_role('button',name='Say hello to the mascot',exact=True)).to_have_count(0)
  p.reload(wait_until='networkidle')
  p.get_by_role('button',name='Show mascot',exact=True).click()
  p.get_by_role('button',name='Say hello to the mascot',exact=True).focus()
  p.keyboard.press('Enter')
  for theme in ['sand','emerald','navy','pearl','olive','dark']:
   p.evaluate("t=>{document.documentElement.dataset.palette=t;document.documentElement.dataset.theme=t==='dark'?'dark':'light'}",theme)
   expect(p.get_by_role('button',name='Say hello to the mascot',exact=True)).to_be_visible()
  assert not errors,errors
  print('PASS',width,motion,'walk/reverse/resize/hide/keyboard/themes')
  p.close()
 b.close()
