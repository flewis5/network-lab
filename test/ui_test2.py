"""Browser tests for editing: Layer 3 routing, static routes, WAN outages, firewall rules, VLANs and SSIDs,
switch ports, cabling, zoom, kit and bill of materials, import and export, saved designs, challenges and undo.
Run after `npm run build`: python3 test/ui_test2.py  (needs Playwright for Python and Chrome or Chromium)."""
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
import os
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist' / 'index.html').as_uri()
OUT = ROOT / 'test' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH', '/usr/bin/google-chrome')
LAUNCH = {'args': ['--no-sandbox'], **({'executable_path': CHROME} if os.path.exists(CHROME) else {})}
errors = []
async def state(page):
    return await page.evaluate("window.__netlab.state()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**LAUNCH)
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900})
        page = await ctx.new_page()
        page.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
        page.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' and 'fonts.g' not in m.text and 'ERR_' not in m.text else None)
        await page.goto(URL + '#topology'); await page.wait_for_timeout(700)
        # load accountants model answer
        await page.click('#tab-brief'); await page.wait_for_timeout(200)
        await page.locator('[data-a="modelAnswer"][data-id="accountants"]').first.click(); await page.click('[data-a="modalOk"]'); await page.wait_for_timeout(500)
        print('score after model answer:', await page.inner_text('#scoreNum'))
        await page.screenshot(path=str(OUT / 'acc_topology.png'))
        # routing: switch to L3 mode, check audit, add return routes, add ACL
        await page.click('#tab-routing'); await page.wait_for_timeout(300)
        await page.check('#rm2'); await page.wait_for_timeout(400)
        print('L3 mode score:', await page.inner_text('#scoreNum'))
        await page.click('[data-a="returnRoutes"]'); await page.wait_for_timeout(300)
        print('after return routes:', await page.inner_text('#scoreNum'))
        await page.click('[data-a="addAcl"]'); await page.wait_for_timeout(300)
        s = await state(page); vl = [v['id'] for v in s['vlans']]
        await page.select_option('#as0', 'vlan:40'); await page.wait_for_timeout(200)
        await page.select_option('#ad0', 'any'); await page.wait_for_timeout(200)
        print('after ACL:', await page.inner_text('#scoreNum'))
        await page.screenshot(path=str(OUT / 'routing_l3.png'), full_page=True)
        # route lookup
        await page.fill('#lkIp', '10.2.3.4'); await page.wait_for_timeout(200)
        print('lookup:', await page.inner_text('#lkOut'))
        # add a static route
        await page.fill('#stDest', '172.16.0.0/12'); await page.select_option('#stVia', 'null'); await page.fill('#stDesc', 'Sink'); await page.click('[data-a="addStatic"]'); await page.wait_for_timeout(300)
        print('routes rows:', await page.locator('.rtab tbody tr').count())
        # back to gateway mode
        await page.check('#rm1'); await page.wait_for_timeout(300)
        # WAN outage toggle
        a = await page.evaluate("[window.__netlab.audit().score, window.__netlab.state().routing.mode, window.__netlab.audit().findings.map(f=>f.title)]"); print('gateway mode audit:', a)
        wo = page.locator('[data-c="wanDown"]').first
        await wo.check(); await page.wait_for_timeout(300)
        print('with WAN down score:', await page.inner_text('#scoreNum'), await page.evaluate("[window.__netlab.state().routing.wanDown, window.__netlab.audit().findings.map(f=>f.title)]"))
        await wo.uncheck(); await page.wait_for_timeout(300)
        # firewall: matrix quick rule + edit modal
        await page.click('#tab-firewall'); await page.wait_for_timeout(300)
        cells = page.locator('.mc.block')
        await cells.nth(2).click(); await page.wait_for_timeout(200)
        await page.click('[data-a="mxRule"][data-v="allowSvc"]'); await page.wait_for_timeout(300)
        n = await page.locator('.rules tbody tr').count(); print('rules after matrix allow:', n)
        await page.locator('[data-a="ruleEdit"]').first.click(); await page.wait_for_timeout(200)
        await page.select_option('#rSvc', 'custom'); await page.wait_for_timeout(100)
        await page.fill('#rPorts', '8080-8090'); await page.click('[data-a="ruleSave"]'); await page.wait_for_timeout(300)
        print('first rule service:', await page.locator('.rules tbody tr').first.locator('td').nth(6).inner_text())
        await page.locator('[data-a="ruleMove"][data-v="1"]').first.click(); await page.wait_for_timeout(200)
        await page.select_option('#ips', 'detect'); await page.wait_for_timeout(200)
        await page.uncheck('#mf10') if await page.locator('#mf10').count() else None
        await page.wait_for_timeout(200)
        # vlans: change VLAN id, delete vlan, add SSID, toggle AP ssid
        await page.click('#tab-vlans'); await page.wait_for_timeout(300)
        await page.fill('#vi50', '55'); await page.locator('#vi50').dispatch_event('change'); await page.wait_for_timeout(300)
        s = await state(page); print('vlan ids:', [v['id'] for v in s['vlans']])
        await page.click('[data-a="addSsid"]'); await page.wait_for_timeout(300)
        s = await state(page); print('ssids:', [x['name'] for x in s['ssids']])
        # port manager: click a used port and move it
        await page.locator('.pt.acc').first.click(); await page.wait_for_timeout(200)
        mv = page.locator('#ppMove')
        if await mv.count():
            opts = await page.eval_on_selector_all('#ppMove option', 'e => e.map(x => x.value)')
            if len(opts) > 1:
                await page.select_option('#ppMove', opts[-1]); await page.wait_for_timeout(300); print('moved port to', opts[-1])
        await page.screenshot(path=str(OUT / 'vlans2.png'), full_page=True)
        # topology: change model of a switch to a small one (should refuse), qty change
        await page.click('#tab-topology'); await page.wait_for_timeout(300)
        sw = page.locator('#topo [data-node]').filter(has_text='SW-1').first
        await sw.click(); await page.wait_for_timeout(200)
        await page.select_option('#insModel', 'usw-lite-8-poe'); await page.wait_for_timeout(300)
        print('toast after small model:', await page.inner_text('#toast'))
        await page.select_option('#insModel', 'ms130-48p'); await page.wait_for_timeout(300)
        s = await state(page); print('sw model now:', [d['model'] for d in s['devices'] if d['type'] == 'switch'])
        ph = page.locator('#topo [data-node]').filter(has_text='Desk phones').first
        await ph.click(); await page.wait_for_timeout(200)
        await page.fill('#insQty', '30'); await page.locator('#insQty').dispatch_event('change'); await page.wait_for_timeout(300)
        s = await state(page); print('phone qty:', [d['qty'] for d in s['devices'] if d['type'] == 'phone'])
        # connect via inspector select
        await page.click('[data-pal="printer"]'); await page.wait_for_timeout(300)
        opts = await page.eval_on_selector_all('#insConn option', 'e => e.map(x => [x.value, x.textContent])')
        target = [o for o in opts if o[1] == 'SW-1']
        if target:
            await page.select_option('#insConn', target[0][0]); await page.click('[data-a="connectTo"]'); await page.wait_for_timeout(300)
            print('connect toast:', await page.inner_text('#toast'))
        # cable tool
        await page.click('[data-a="tool"][data-v="cable"]'); await page.wait_for_timeout(100)
        await page.locator('#topo [data-node]').filter(has_text='Internet').first.click(); await page.wait_for_timeout(100)
        await page.locator('#topo [data-node]').filter(has_text='SW-1').first.click(); await page.wait_for_timeout(300)
        print('cable tool toast:', await page.inner_text('#toast'))
        await page.keyboard.press('Escape')
        # link select + profile edit
        await page.locator('#topo .hit').first.click(force=True); await page.wait_for_timeout(200)
        print('inspector link:', (await page.inner_text('#inspector'))[:80].replace('\n', ' | '))
        # zoom, fit, tidy, labels
        await page.click('[data-a="zoom"][data-v="1.25"]'); await page.click('[data-a="fit"]'); await page.click('[data-a="tidy"]'); await page.check('#lblT'); await page.wait_for_timeout(300)
        await page.screenshot(path=str(OUT / 'acc_labels.png'))
        # wheel zoom
        await page.mouse.move(700, 500); await page.mouse.wheel(0, -300); await page.wait_for_timeout(200)
        # kit: add kit and BOM price
        await page.click('#tab-equipment'); await page.wait_for_timeout(300)
        await page.locator('.price').first.fill('299'); await page.locator('.price').first.dispatch_event('change'); await page.wait_for_timeout(300)
        print('bom total:', await page.locator('.bom tfoot').inner_text())
        await page.fill('#exItem', 'Installation labour (days)'); await page.fill('#exQty', '2'); await page.click('[data-a="addExtra"]'); await page.wait_for_timeout(300)
        await page.click('[data-a="bomCsv"]'); await page.wait_for_timeout(300)
        print('csv modal/toast:', await page.inner_text('#toast'), await page.locator('.dialog h2').count())
        await page.keyboard.press('Escape')
        await page.check('#st-fortinet'); await page.wait_for_timeout(300)
        await page.click('[data-a="addKit"]'); await page.wait_for_timeout(500)
        print('after addKit tab:', await page.evaluate('location.hash'))
        # review: pack copy (clipboard blocked -> modal), design pack generation in page context
        await page.click('#tab-review'); await page.wait_for_timeout(300)
        await page.click('[data-a="packCopy"]'); await page.wait_for_timeout(300)
        md = await page.locator('#mText').count()
        print('markdown modal shown:', md > 0)
        await page.keyboard.press('Escape')
        # import: paste exported json
        s = await state(page)
        await page.click('.page [data-a="importOpen"]'); await page.wait_for_timeout(200)
        await page.fill('#impText', json.dumps(s)); await page.click('[data-a="impLoad"]'); await page.wait_for_timeout(400)
        print('import toast:', await page.inner_text('#toast'))
        await page.click('.page [data-a="importOpen"]'); await page.fill('#impText', '{"nope":1}'); await page.click('[data-a="impLoad"]'); await page.wait_for_timeout(300)
        print('bad import toast:', await page.inner_text('#toast')); await page.keyboard.press('Escape')
        # brief: save design and list
        await page.click('#tab-brief'); await page.wait_for_timeout(300)
        await page.fill('#saveName', 'Test save'); await page.click('[data-a="saveDesign"]'); await page.wait_for_timeout(500)
        print('saved list:', (await page.inner_text('#savedList'))[:60].replace('\n', ' '))
        # challenge solve: c-nat
        await page.locator('[data-a="startChallenge"][data-id="c-nat"]').click(); await page.click('[data-a="modalOk"]'); await page.wait_for_timeout(400)
        print('challenge objs:', await page.inner_text('#tab-brief'))
        await page.click('#tab-routing'); await page.wait_for_timeout(200); await page.check('#natT'); await page.wait_for_timeout(400)
        print('after NAT on brief badge:', await page.inner_text('#tab-brief'), 'toast:', await page.inner_text('#toast'))
        # simulate: failure drill gateway
        await page.click('#tab-simulate'); await page.wait_for_timeout(300)
        await page.locator('[data-c="simFail"]').nth(1).check(); await page.wait_for_timeout(300)
        print('drill:', await page.locator('.simform .status').last.inner_text())
        await page.screenshot(path=str(OUT / 'sim_drill.png'), full_page=True)
        # academy team board w/o cloud
        await page.click('#tab-academy'); await page.wait_for_timeout(200)
        await page.fill('#subCalc', '10.1.20.37/26'); await page.wait_for_timeout(200)
        print('calc:', (await page.inner_text('#calcOut'))[:90].replace('\n', ' '))
        # undo chain
        for i in range(5): await page.click('#bUndo'); await page.wait_for_timeout(120)
        await b.close()
    print('\nERRORS:' if errors else '\nNO ERRORS')
    for e in errors: print(' ', e)
asyncio.run(main())
sys.exit(1 if errors else 0)
