"""Exercise real page surfaces, scroll recovery, interaction and accessibility."""
import os,threading,json
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
server=ThreadingHTTPServer(('127.0.0.1',8061),partial(SimpleHTTPRequestHandler,directory='out'))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox'])
 actions=set()
 for width,height,motion in [(1440,900,'no-preference'),(375,812,'no-preference'),(320,720,'reduce')]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion=motion)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://*.supabase.co/**',lambda r:r.fulfill(json=[]))
  p.goto('http://127.0.0.1:8061/',wait_until='networkidle')
  m=p.locator('[data-mascot]');expect(m).to_have_count(1)
  positions=[]
  for section in ['top','about','work']:
   p.locator('#'+section).evaluate("el=>el.scrollIntoView({block:'start'})")
   p.wait_for_timeout(400)
   for i in range(32 if motion!='reduce' else 1):
    p.wait_for_timeout(150)
    if m.is_visible():
     r=m.bounding_box();positions.append((round(r['x']),round(r['y'])))
     actions.add(m.get_attribute('data-action'))
     assert r['x']>=0 and r['x']+r['width']<=width+1
     assert r['y']>=0 and r['y']+r['height']<=height+1
     assert m.evaluate("el=>getComputedStyle(el).pointerEvents==='none'")
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if width==1440:
   p.evaluate("document.querySelector('main').innerHTML='<h2 style=\"position:fixed;left:300px;top:350px;width:300px;height:200px;margin:0;background:tan\">Test platform</h2>'")
   p.evaluate('window.scrollTo(0,0)')
   for _ in range(65):
    p.wait_for_timeout(150);actions.add(m.get_attribute('data-action'))
   p.reload(wait_until='networkidle')
  if motion!='reduce': assert len(set(positions))>8,positions
  else: assert not m.is_visible()
  p.get_by_role('button',name='Hide mascot',exact=True).click()
  assert m.locator('svg').count()==0
  p.reload(wait_until='networkidle')
  p.get_by_role('button',name='Show mascot',exact=True).click()
  p.locator('#contact').evaluate("el=>el.scrollIntoView({block:'center'})")
  p.get_by_role('button',name='Send a message',exact=True).click()
  expect(p.locator('dialog[open]')).to_be_visible();assert not m.is_visible()
  p.keyboard.press('Escape')
  assert not errors,errors
  print('PASS',width,motion,'positions',len(set(positions)),flush=True)
  p.close()
 print('OBSERVED',sorted(actions),flush=True)
 assert {'walk','jump','climb'}.issubset(actions),actions
 b.close()
