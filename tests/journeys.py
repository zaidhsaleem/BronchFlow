"""Run against a local production build with CONTACT_DIR set to an empty test directory."""
import sys, os
from playwright.sync_api import sync_playwright
port=sys.argv[1]
url=f'http://localhost:{int(port)}/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--disable-webgl'])
    page=browser.new_page(reduced_motion='reduce')
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda msg:errors.append(msg.text[:150]) if msg.type in ('error','warning') else None)
    L=page.locator
    page.goto(url)
    L('video').wait_for()
    assert not L('.intro').count()
    assert L('video').evaluate('v=>v.paused')
    for width in (1280,320):
        page.set_viewport_size({'width':width,'height':740})
        if width==320:
            L('.drawer').click()
            page.keyboard.press('Escape')
            assert not L('nav').is_visible()
        for link in L('a[href^="#"]').all():
            if not link.is_visible():L('.drawer').click()
            target=link.get_attribute('href')
            assert L(target).count()==1
            link.click()
            page.wait_for_function('s=>Math.abs(document.querySelector(s).getBoundingClientRect().top-78)<15',arg=target)
            if link.evaluate('a=>!!a.closest("nav,footer") && !a.classList.contains("brand")'):
                page.wait_for_function('s=>document.querySelector("nav a[aria-current]")?.hash===s',arg=target)
        print('anchors',width)
        for section in ('#how-it-works','#technology'):
            pills=L(section+' .flex-wrap:not(.stepControls) button')
            assert pills.count()==6
            for i in range(6):
                pills.nth(i).click()
                assert pills.nth(i).get_attribute('aria-pressed')=='true'
                if section=='#technology':
                    assert pills.nth(i).inner_text()==L('#technology [aria-live] h3').inner_text()
                    if i==4:
                        L('.caption button').click()
                        assert L('.caption button').inner_text()=='View top'
                    for btn in L('.views button').all():
                        btn.click()
                        assert btn.get_attribute('aria-pressed')=='true'
                assert page.evaluate('document.body.scrollWidth===innerWidth')
            controls=L(section+' .stepControls button')
            controls.nth(1).click()
            assert pills.first.get_attribute('aria-pressed')=='true'
            controls.first.click()
            assert pills.last.get_attribute('aria-pressed')=='true'
        controls.last.click()
        L('button.stage').click()
        assert pills.first.get_attribute('aria-pressed')=='true'
        print('steps',width)
    page.set_viewport_size({'width':1280,'height':850})
    for i,btn in enumerate(L('.scenarios button').all()):
        btn.click()
        page.wait_for_function('i=>document.querySelector(".console").dataset.zone===String(i)',arg=i)
    L('.console .primary').focus()
    page.keyboard.down('Space')
    page.get_by_text("Play again",exact=True).wait_for(timeout=11500)
    page.keyboard.up('Space')
    L('.console .primary').click()
    assert L('time').inner_text()=='0.0'
    L('.reset').click()
    print('game')
    L('form button').click()
    assert not L('form').evaluate('f=>f.checkValidity()')
    for key,val in [('name','Audit'),('email','audit@example.org'),('message','Synthetic browser test')]:
        L('[name='+key+']').fill(val)
    with page.expect_response('**/api/contact') as res:L('form button').click()
    assert res.value.status==201
    page.get_by_text('Thank you.',exact=False).wait_for()
    assert not L('textarea').input_value()
    print('form')
    assert not errors,errors
    assert not page.evaluate('[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)')
    print('PASS')
