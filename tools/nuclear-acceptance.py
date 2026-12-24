"""Run from any directory with Python, Playwright and its installed Chromium.
Launch a local server at the repository root and pass --base if needed.
Screenshots overwrite only review423/acceptance for the selected browser profile.
"""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
lab = 'laboratories/nuclear/virtual/'
parser = argparse.ArgumentParser()
parser.add_argument('--base', default='http://127.0.0.1:4284/')
parser.add_argument('--mobile', action='store_true')
mode=parser.add_mutually_exclusive_group()
mode.add_argument('--guided',action='store_true',help='Check practice steps using keyboard and form controls')
mode.add_argument('--watch', action='store_true', help='Test every automatic demonstration with shorter reading pauses')
parser.add_argument('--only', nargs='+', type=int, default=range(1,7))
args = parser.parse_args()
assert args.base.startswith(('http://localhost:', 'http://127.0.0.1:'))
out = root/lab/'review423/acceptance'
out.mkdir(exist_ok=True)
phone = args.mobile
profile = 'mobile' if phone else 'desktop'
keys = ['', 'hist', 'gain', 'deposit', 'shape', 'events', 'efficiency']
counts = [0, 6, 6, 9, 6, 6, 8]

def review(browser, i):
    errors=[]
    page=browser.new_page(viewport={'width':390 if phone else 1350,'height':930},
                          has_touch=phone, reduced_motion='reduce', device_scale_factor=1)
    page.set_default_timeout(30000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    page.goto(args.base+lab+'#'+str(i))
    page.wait_for_selector('#run' if phone else '#overhead')
    def click(selector):
        obj=page.locator(selector)
        obj.tap() if phone else obj.click()

    def check():
        assert not errors, errors
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
        duplicates=page.evaluate("()=>[...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,j,a)=>x&&a.indexOf(x)!==j)")
        assert not duplicates,duplicates

    def shot(label):
        page.evaluate("apparatus.scrollIntoView({block:'start'})")
        page.wait_for_timeout(450)
        check()
        rig=page.locator('#apparatus')
        assert 'NaN' not in rig.inner_text() and 'undefined' not in rig.inner_text()
        rig.screenshot(path=out/f'{profile}-{i}-{label}.png')
        print(profile,i,label,'captured',flush=True)

    def seek(selector,n=6400):
        page.locator(selector).evaluate('(el,n)=>{el.value=n; el.dispatchEvent(new Event("input",{bubbles:true}))}',n)
    if args.guided:
        steps=page.evaluate("async i=>(await import('./training.js')).protocol(i)",i)
        click('#guide')
        click('#tryProcedure')
        for step in steps:
            k=step['id']
            assert step['title']==page.inner_text('#coachTitle')
            if page.is_visible('#coachAlt'):
                assert page.evaluate('document.activeElement.tagName')=='CANVAS'
                page.keyboard.press('Enter')
            elif 'tab' in step:
                page.locator('#'+k).evaluate('e=>e.click()')
            elif k=='plotPick':
                page.select_option('#plotPick',value='1')
            elif k in ['primary','compare','scale','time','ca','cb']:
                page.locator('#'+k).evaluate('''(e,v)=>{
                    e.value=e.tagName==='SELECT' ? [...e.options].find(o=>o.text.includes(v)).value : v
                    for(const type of ['input','change']) e.dispatchEvent(new Event(type,{bubbles:true}))
                }''',step['value'])
            else:
                raise AssertionError(k)
            page.wait_for_function("!document.getElementById('coachNext').disabled")
            check()
            page.locator('#coachNext').evaluate('e=>e.click()')
        print('PASS guided',profile,i,len(steps),flush=True)
        page.close()
        return
    if args.watch:
        # Monitor actual validated transitions, even if a render completes between polls.
        # Only shorten between-step narration delays, leaving gate clocks untouched.
        page.evaluate('''async () => {
          const {protocol}=await import('./training.js')
          window.planned=protocol(Number(location.hash.slice(1))).map(s=>s.title)
          window.verified=[]
          const delay=window.setTimeout
          window.setTimeout=(f,t,...a)=>delay(f,[1700,2750,1950,6100].includes(t)?250:t,...a)
          new MutationObserver(()=>{
            const status=document.getElementById('coachStatus')?.textContent
            if(status?.includes('Correct')||status==='Complete'){
              const n=Number(document.getElementById('coachCount').textContent.match(/[0-9]+/)[0])
              if(n===verified.length+1)verified.push(document.getElementById('coachTitle').textContent)
            }
          }).observe(document.getElementById('coach'),{subtree:true,childList:true,characterData:true})
        }''')
        click('#guide')
        click('#watchProcedure')
        page.wait_for_function("document.getElementById('coachStatus')?.textContent==='Complete'", timeout=150000)
        planned, verified=page.evaluate('[planned,verified]')
        assert planned==verified,(planned,verified)
        check()
        print('PASS demo',profile,i,len(verified),flush=True)
        page.close()
        return
    if phone and i==4:
        # The source selector sits below the rack. Its center must receive taps.
        assert page.evaluate('''()=>{const c=document.querySelector('#stage canvas')
         const b=c.getBoundingClientRect()
         return document.elementFromPoint(b.left+154*b.width/960,b.top+350*b.height/420)===c}''')
    shot('bench')
    click('#views2')
    page.wait_for_selector('#signalPlot svg' if i==4 else '#eventCanvas')
    seek('#motionControls input')
    assert page.locator('#motionLabel').inner_text()
    if phone and i==4:
        assert page.evaluate("document.querySelector('#screen .line').getBoundingClientRect().bottom <= document.querySelector('.sceneFoot').getBoundingClientRect().top")
    shot('signal')
    click('#views0')
    click('#followPhysics')
    stages=page.locator('#processSteps button').evaluate_all('a=>a.map(x=>x.dataset.process)')
    assert len(stages)==counts[i],stages
    for k in stages:
        click('[data-process="'+k+'"]')
        assert page.locator('#physicsDock').get_attribute('data-stage')==k
        for t in [0,4800,10000]:
            seek('#physicsTransport input',t)
            assert page.locator('#processData').inner_text() and not errors,errors
        assert 'NaN' not in page.locator('#physicsDock').text_content()
    click('[data-process="'+keys[i]+'"]')
    if i==3:
        page.select_option('#interaction','90')
    seek('#physicsTransport input',5600 if i==3 else 8000)
    shot('physics')
    click('#exitPhysics')
    if i==4:
        click('#views1')
        assert 'bypass' in page.locator('#motionLabel').inner_text()
        click('#views0')
        click('#detectorLink')
    click('#views1')
    seek('#motionControls input',4700 if i in [1,5,6] else 7100)
    assert 'Slow motion' in page.locator('#motionLabel').inner_text()
    shot('cutaway')
    click('#views0')
    check()
    page.close()
    print('PASS',profile,i,len(stages),flush=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('LAB_CHROMIUM'),
      args=['--disable-webgl' if phone else '--enable-unsafe-swiftshader'])
    print(browser.version)
    for station in args.only:
        review(browser,station)
    browser.close()
