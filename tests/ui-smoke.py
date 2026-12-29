from playwright.sync_api import sync_playwright
import os, json
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('GMB_BROWSER_EXECUTABLE','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process'])
 ctx=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True)
 page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:3131/');page.get_by_role('heading',name='Great reviews. Stronger growth.').wait_for();page.screenshot(path='/tmp/gmb-home.png',full_page=True)
 page.get_by_role('link',name='Get started ↗',exact=True).click();page.get_by_text('Set your Supabase URL and public key').wait_for()
 page.goto('http://127.0.0.1:3131/login');page.get_by_text('Supabase configuration required.').wait_for()
 mp=ctx.new_page();mp.set_viewport_size({'width':390,'height':844});mp.goto('http://127.0.0.1:3131/');mp.screenshot(path='/tmp/gmb-mobile.png',full_page=True);assert mp.evaluate('document.documentElement.scrollWidth<=innerWidth');mp.close()
 print('PASS website homepage, navigation, configuration error, responsive no horizontal scroll',errors)
 # Real DOM and Worker; Chrome storage/downloads are simulated because packaged Chromium is headless shell.
 page=ctx.new_page();page.add_init_script("""(() => {let db={};window.chrome={storage:{local:{get:async k=>({[k]:db[k]}),set:async v=>Object.assign(db,v),remove:async k=>delete db[k]}},downloads:{download:async opt=>{const a=document.createElement('a');a.href=opt.url;a.download=opt.filename;a.click();return 1;},search:async()=>[{state:'complete'}]}};})();""");page.goto('http://127.0.0.1:3132/dashboard.html')
 page.locator('#rights').check();page.locator('#file').set_input_files('tests/generated/test.csv');page.locator('#import').click();page.get_by_text('1001 businesses').wait_for();page.screenshot(path='/tmp/gmb-extension.png',full_page=True)
 page.locator('#filter').fill('Test business 1000');page.get_by_text('1–1 of 1').wait_for();page.locator('#filter').fill('')
 with page.expect_download(timeout=30000) as info:page.locator('#download-xlsx').click()
 d=info.value;d.save_as('/tmp/gmb-ui-export.xlsx');page.get_by_text('Downloaded 1001 records successfully.').wait_for()
 print('PASS browser import/filter/worker/download UI (Chrome APIs mocked)')
 browser.close()
