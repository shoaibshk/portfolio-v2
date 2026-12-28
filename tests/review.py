"""Browser review with isolated API fixtures. Never sends messages or verification emails."""
from playwright.sync_api import sync_playwright,expect
import os
base=os.getenv('BASE_URL','http://127.0.0.1:8059/')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
 for w,h in [(1440,960),(375,812),(320,720)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
  p.set_default_timeout(5500)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  state={'draft':{},'published':{}}
  def mock(route):
   req=route.request
   if req.method=='OPTIONS':return route.fulfill(status=204)
   if '/auth/v1/token' in req.url:return route.fulfill(json={'access_token':'test-token','refresh_token':'test-refresh','expires_in':3600,'token_type':'bearer','user':{'id':'sample'}})
   if 'portfolio_access' in req.url:return route.fulfill(json=True)
   if 'portfolio_messages' in req.url and req.method=='POST':
    assert req.post_data_json['message']=='Testing inbox'
    return route.fulfill(status=201,body='')
   if 'portfolio_content' in req.url:
    if req.method=='POST':
     for row in req.post_data_json:state[row['stage']]=row['content']
     return route.fulfill(status=201,body='')
    return route.fulfill(json=[dict(stage=k,content=v) for k,v in state.items()])
   route.fulfill(json=[])
  p.route('https://*.supabase.co/**',mock)
  p.goto(base+'#certifications',wait_until='networkidle')
  expect(p.locator('.badge li')).to_have_count(18)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  for link in ('LinkedIn','GitHub'):expect(p.locator('header').get_by_role('link',name=link)).to_be_visible()
  p.locator('#certifications').evaluate('el=>el.scrollIntoView()')
  p.wait_for_function("Array.from(document.querySelectorAll('.badge img')).slice(0,2).every(i=>i.naturalWidth>0)")
  p.screenshot(path=f'../journal/v12/training-{w}.png')
  p.get_by_text('Send a message',exact=True).click()
  p.screenshot(path=f'../journal/v12/form-{w}.png')
  p.get_by_text('Send message',exact=True).click()
  expect(p.locator('dialog[open]')).to_be_visible()
  for key,value in [('first_name','QA'),('last_name','Check'),('email','test@example.invalid'),('subject','Hello'),('message','Testing inbox')]:
   p.locator('[name="'+key+'"]').fill(value)
  p.get_by_text('Send message',exact=True).click()
  expect(p.locator('dialog[open]')).to_contain_text('portfolio inbox.')
  p.goto(base+'admin/',wait_until='networkidle')
  p.screenshot(path=f'../journal/v12/login-{w}.png')
  p.get_by_label('Email address').fill('iamshoaibshk@gmail.com')
  p.get_by_label('Password').fill('mock-password-only')
  p.get_by_role('button',name='Sign in').click()
  expect(p.locator('h1')).to_have_text('Portfolio studio')
  p.screenshot(path=f'../journal/v12/editor-{w}.png')
  p.locator('textarea').first.fill('Draft example')
  p.get_by_text('Save draft',exact=True).click()
  expect(p.locator('[role=status]')).to_have_text('Private draft saved.')
  assert state['published']=={}
  p.get_by_role('button',name='Preview').click()
  expect(p.frame_locator('iframe').locator('.hero strong')).to_have_text('Draft example')
  p.get_by_text('Publish changes').click()
  p.get_by_text('Confirm publication to portfolio').click()
  expect(p.locator('[role=status]')).to_contain_text('Published.')
  assert state['published']['headline']=='Draft example'
  p.get_by_role('button',name='Inbox').click()
  expect(p.get_by_text('No messages yet.')).to_be_visible()
  assert not errors,errors
  print(w,'passed',flush=True)
  p.close()
