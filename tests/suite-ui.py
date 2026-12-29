"""Browser smoke with mocked Supabase HTTP responses. Never calls the real database."""
from playwright.sync_api import sync_playwright
import json, os, time, base64
owner='00000000-0000-4000-8000-000000000001'
cid='00000000-0000-4000-8000-000000000002'
def b64(x): return base64.urlsafe_b64encode(json.dumps(x).encode()).decode().rstrip('=')
token=b64({'alg':'HS256','typ':'JWT'})+'.'+b64({'sub':owner,'exp':int(time.time())+3600,'role':'authenticated'})+'.test'
user={'id':owner,'email':'agency@example.test','aud':'authenticated','role':'authenticated','app_metadata':{},'user_metadata':{},'created_at':'2026-01-01T00:00:00Z'}
session={'access_token':token,'token_type':'bearer','refresh_token':'test-refresh','expires_at':int(time.time())+3600,'expires_in':3600,'user':user}
client={'id':cid,'owner_id':owner,'name':'Example Beauty Studio','slug':'example-beauty','category':'Beauty studio','city':'Ludhiana','description':'','logo_url':'','phone':'','whatsapp':'','website_url':'','review_url':'https://example.com/review','profile_url':'https://example.com/profile','instagram_url':'','facebook_url':'','directions_url':'','public_enabled':True,'created_at':'2026-01-01T00:00:00Z','source_lead_id':None}
profile={k:v for k,v in client.items() if k not in ['id','owner_id','created_at','public_enabled','source_lead_id']}
profile['staff']=[{'id':'00000000-0000-4000-8000-000000000003','name':'Test employee'}]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('GMB_BROWSER_EXECUTABLE','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process'])
 ctx=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True)
 def mock(route):
  req=route.request; url=req.url; path=url.split('?')[0]; headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,PATCH,DELETE,HEAD,OPTIONS','Content-Range':'0-0/1','Access-Control-Expose-Headers':'Content-Range'}
  if req.method=='OPTIONS': return route.fulfill(status=200,headers=headers,body='')
  data=[]
  if '/auth/v1/user' in url: data=user
  elif '/rpc/gr_public_profile' in url: data=profile
  elif '/rpc/gr_submit_feedback' in url: data=True
  elif '/rest/v1/gr_clients' in url: data=client if req.method=='POST' or 'application/vnd.pgrst.object' in req.headers.get('accept','') else [client]
  if req.method=='HEAD': return route.fulfill(status=200,headers=headers,body='')
  route.fulfill(status=200,headers=headers,content_type='application/json',body=json.dumps(data))
 ctx.route('https://example.supabase.co/**',mock)
 ctx.add_init_script('localStorage.setItem("sb-example-auth-token",'+json.dumps(json.dumps(session))+')')
 page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:3131/');page.get_by_role('heading',name='Great reviews. Stronger growth.').wait_for();page.screenshot(path='/tmp/grow-suite-home.png',full_page=True)
 page.goto('http://127.0.0.1:3131/dashboard');page.get_by_role('heading',name='Your growth workspace').wait_for()
 page.goto('http://127.0.0.1:3131/admin');page.get_by_role('heading',name='Example Beauty Studio · public profile').wait_for();page.get_by_role('button',name='Generate QR code').click();page.get_by_role('link',name='Download QR PNG').wait_for();page.screenshot(path='/tmp/grow-suite-crm.png',full_page=True)
 page.goto('http://127.0.0.1:3131/growreview/studio');page.get_by_role('heading',name='Google Business studio').wait_for();page.get_by_role('button',name='Services',exact=True).click();page.get_by_role('heading',name='Create services').wait_for()
 page.goto('http://127.0.0.1:3131/r/example-beauty');page.get_by_role('heading',name='Example Beauty Studio').wait_for();page.get_by_label('2 stars',exact=True).check();page.get_by_label('What was your experience?').fill('Service was okay but wait time was long.');page.get_by_role('button',name='Prepare my review draft').click();assert page.get_by_label('Your editable draft').input_value()=='Service was okay but wait time was long.'
 page.get_by_role('button',name='Send private feedback').click();page.get_by_text('Your private feedback was received.',exact=False).wait_for();page.screenshot(path='/tmp/grow-suite-public.png',full_page=True)
 page.set_viewport_size({'width':390,'height':844});page.goto('http://127.0.0.1:3131/');assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');page.goto('http://127.0.0.1:3131/r/example-beauty');page.get_by_role('heading',name='Example Beauty Studio').wait_for();assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert not errors,errors
 print('PASS: landing, dashboard, client profile, QR generation, studio tools, private feedback, mobile layout (mocked Supabase)')
 browser.close()
