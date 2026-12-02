"""Browser smoke test: canvas, inspector, every tab, a packet trace, missions, the academy quiz,
downloads, undo, reload persistence, phone layout and dark mode. Fails on any page error.
Run after `npm run build`: python3 test/ui_test.py  (needs Playwright for Python and Chrome or Chromium)."""
import asyncio, json, sys, pathlib
from playwright.async_api import async_playwright

import os
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist' / 'index.html').as_uri()
OUT = ROOT / 'test' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH', '/usr/bin/google-chrome')
LAUNCH = {'args': ['--no-sandbox'], **({'executable_path': CHROME} if os.path.exists(CHROME) else {})}
errors = []

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**LAUNCH)
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
        page = await ctx.new_page()
        page.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
        page.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' and 'fonts.g' not in m.text and 'ERR_' not in m.text else None)
        await page.goto(URL + '#topology'); await page.wait_for_timeout(800)
        await page.screenshot(path=str(OUT / 'topology.png'))
        # select a node and check inspector
        n = page.locator('#topo [data-node]').first
        await n.click(); await page.wait_for_timeout(200)
        ins = await page.locator('#inspector').inner_text(); print('inspector after click:', ins[:120].replace('\n', ' | '))
        # tabs
        for t in ['brief', 'equipment', 'vlans', 'routing', 'firewall', 'simulate', 'review', 'academy', 'topology']:
            await page.click(f'#tab-{t}'); await page.wait_for_timeout(350)
            await page.screenshot(path=str(OUT / f'{t}.png'), full_page=False)
            w = await page.evaluate('[document.documentElement.scrollWidth, innerWidth]')
            print(t, 'ok', w)
        # add a laptop group, drag handle to AP-1
        await page.click('#tab-topology'); await page.wait_for_timeout(200)
        await page.click('[data-pal="laptop"]'); await page.wait_for_timeout(300)
        sel = await page.evaluate('''() => { const s = JSON.parse(localStorage.getItem('nl824.lab.v1') || 'null'); return null; }''')
        lap = page.locator('#topo [data-node]').last
        handle = page.locator('#topo .node.sel [data-handle]')
        hb = await handle.bounding_box()
        ap = page.locator('#topo [data-node]').filter(has_text='AP-1').first
        apb = await ap.bounding_box()
        print('handle', hb is not None, 'ap', apb is not None)
        if hb and apb:
            await page.mouse.move(hb['x'] + hb['width'] / 2, hb['y'] + hb['height'] / 2)
            await page.mouse.down(); await page.mouse.move(apb['x'] + 40, apb['y'] + 20, steps=8); await page.mouse.up()
            await page.wait_for_timeout(400)
            print('toast:', await page.locator('#toast').inner_text())
        # drag a node
        nb = await page.locator('#topo [data-node]').nth(2).bounding_box()
        await page.mouse.move(nb['x'] + 70, nb['y'] + 30); await page.mouse.down(); await page.mouse.move(nb['x'] + 170, nb['y'] + 90, steps=6); await page.mouse.up()
        await page.wait_for_timeout(200)
        # matrix mode
        await page.click('[data-a="topoMode"][data-v="matrix"]'); await page.wait_for_timeout(300)
        await page.locator('.mc.block, .mc.allow').first.click(); await page.wait_for_timeout(250)
        await page.screenshot(path=str(OUT / 'matrix.png'))
        await page.click('[data-a="topoMode"][data-v="diagram"]'); await page.wait_for_timeout(200)
        # simulate a trace
        await page.click('#tab-simulate'); await page.wait_for_timeout(300)
        opts = await page.eval_on_selector_all('#tfSrc option', 'els => els.map(e => [e.value, e.textContent])')
        src = [o for o in opts if 'Patient' in o[1]][0][0]
        await page.select_option('#tfSrc', src); await page.wait_for_timeout(100)
        dopts = await page.eval_on_selector_all('#tfDst option', 'els => els.map(e => [e.value, e.textContent])')
        dst = [o for o in dopts if 'Practice server' in o[1]][0][0]
        await page.select_option('#tfDst', dst); await page.select_option('#tfSvc', 'smb'); await page.wait_for_timeout(100)
        await page.click('[data-a="runTrace"]'); await page.wait_for_timeout(1200)
        print('verdict:', (await page.locator('.verdict').inner_text()).replace('\n', ' | '))
        await page.screenshot(path=str(OUT / 'simulate_trace.png'))
        await page.locator('[data-a="runObj"]').first.click(); await page.wait_for_timeout(800)
        print('obj verdict:', (await page.locator('.verdict').inner_text()).replace('\n', ' | '))
        await page.click('[data-a="runBlast"]'); await page.wait_for_timeout(300)
        await page.locator('[data-c="simFail"]').first.check(); await page.wait_for_timeout(300)
        # firewall: baseline + rule modal
        await page.click('#tab-firewall'); await page.wait_for_timeout(300)
        await page.click('[data-a="baseline"]'); await page.wait_for_timeout(300)
        await page.click('[data-a="ruleNew"]'); await page.wait_for_timeout(200)
        await page.fill('#rName', 'Test rule'); await page.click('[data-a="ruleSave"]'); await page.wait_for_timeout(300)
        rules = await page.locator('.rules tbody tr').count(); print('rules rows', rules)
        await page.screenshot(path=str(OUT / 'firewall_after.png'), full_page=False)
        # vlans: add preset, click a port
        await page.click('#tab-vlans'); await page.wait_for_timeout(300)
        chips = page.locator('[data-a="addVlan"]')
        print('vlan chips', await chips.count())
        await chips.first.click(); await page.wait_for_timeout(300)
        await page.locator('.pt').nth(3).click(); await page.wait_for_timeout(300)
        await page.screenshot(path=str(OUT / 'vlans_port.png'), full_page=True)
        # brief: start mission via confirm modal
        await page.click('#tab-brief'); await page.wait_for_timeout(300)
        await page.locator('[data-a="startMission"][data-id="retail"]').click(); await page.wait_for_timeout(200)
        await page.click('[data-a="modalOk"]'); await page.wait_for_timeout(500)
        print('mission name:', await page.input_value('#designName'))
        await page.screenshot(path=str(OUT / 'brief_mission.png'))
        # challenge
        await page.locator('[data-a="startChallenge"][data-id="c-ap"]').click(); await page.wait_for_timeout(200)
        await page.click('[data-a="modalOk"]'); await page.wait_for_timeout(600)
        await page.click('[data-a="hint"]'); await page.wait_for_timeout(200)
        # academy quiz
        await page.click('#tab-academy'); await page.wait_for_timeout(300)
        await page.locator('[data-a="openMod"]').first.click(); await page.wait_for_timeout(300)
        for q in range(3):
            await page.locator(f'[data-a="qa"][data-q="{q}"][data-o="1"]').click(); await page.wait_for_timeout(80)
        await page.click('[data-a="qsubmit"]'); await page.wait_for_timeout(300)
        print('quiz:', await page.locator('.reader .status').inner_text())
        await page.screenshot(path=str(OUT / 'academy_quiz.png'))
        # kit: add kit
        await page.click('#tab-equipment'); await page.wait_for_timeout(300)
        await page.fill('#kit-staff', '30'); await page.locator('#kit-staff').dispatch_event('change'); await page.wait_for_timeout(200)
        await page.screenshot(path=str(OUT / 'kit.png'), full_page=True)
        # review downloads fallbacks
        await page.click('#tab-review'); await page.wait_for_timeout(300)
        async with page.expect_download() as dl_info:
            await page.click('[data-a="jsonDl"]')
        dl = await dl_info.value
        print('standalone download:', dl.suggested_filename)
        # undo works
        await page.click('#bUndo'); await page.wait_for_timeout(300)
        # keyboard delete
        await page.click('#tab-topology'); await page.wait_for_timeout(300)
        await page.locator('#topo [data-node]').nth(3).click(); await page.keyboard.press('Delete'); await page.wait_for_timeout(300)
        print('after delete toast:', await page.locator('#toast').inner_text())
        # reload persists
        await page.wait_for_timeout(600)
        await page.reload(); await page.wait_for_timeout(700)
        print('after reload name:', await page.input_value('#designName'))
        # mobile
        m = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        mp = await m.new_page()
        mp.on('pageerror', lambda e: errors.append('M PAGEERROR ' + str(e)))
        await mp.goto(URL); await mp.wait_for_timeout(800)
        for t in ['topology', 'brief', 'vlans', 'firewall', 'simulate', 'review', 'equipment', 'routing', 'academy']:
            await mp.evaluate(f"location.hash='{t}'"); await mp.wait_for_timeout(350)
            w = await mp.evaluate('[document.documentElement.scrollWidth, innerWidth]')
            await mp.screenshot(path=str(OUT / f'm_{t}.png'))
            print('mobile', t, w, 'OVERFLOW' if w[0] > w[1] + 1 else '')
        # dark mode
        d = await b.new_context(viewport={'width': 1440, 'height': 900}, color_scheme='dark')
        dp = await d.new_page(); dp.on('pageerror', lambda e: errors.append('D PAGEERROR ' + str(e)))
        await dp.goto(URL); await dp.wait_for_timeout(800); await dp.screenshot(path=str(OUT / 'dark_topology.png'))
        await dp.evaluate("location.hash='review'"); await dp.wait_for_timeout(400); await dp.screenshot(path=str(OUT / 'dark_review.png'))
        await dp.evaluate("location.hash='vlans'"); await dp.wait_for_timeout(400); await dp.screenshot(path=str(OUT / 'dark_vlans.png'))
        await b.close()
    print('\nERRORS:' if errors else '\nNO ERRORS')
    for e in errors: print(' ', e)

asyncio.run(main())
sys.exit(1 if errors else 0)
