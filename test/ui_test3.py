"""Browser tests for the beginner guide, startup planner, case studies, mission browser and repair missions.
Run after `npm run build`: python3 test/ui_test3.py  (needs Playwright for Python and Chrome or Chromium)."""
import asyncio, os, pathlib, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist' / 'index.html').as_uri()
OUT = ROOT / 'test' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH', '/usr/bin/google-chrome')
fails = []
def ok(cond, msg):
    print(('ok   ' if cond else 'FAIL ') + msg)
    if not cond: fails.append(msg)

async def confirm(pg):
    await pg.click('#modal button.primary'); await pg.wait_for_timeout(350)

async def main():
    async with async_playwright() as p:
        kw = {'args': ['--no-sandbox']}
        if os.path.exists(CHROME): kw['executable_path'] = CHROME
        b = await p.chromium.launch(**kw)
        errs = []
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, accept_downloads=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
        pg.on('console', lambda m: errs.append(f'console {m.text}') if m.type == 'error' else None)
        await pg.goto(URL); await pg.wait_for_timeout(800)

        # ---- first visit lands on Start here ----
        ok(await pg.get_attribute('#tab-start', 'aria-selected') == 'true', 'opens on Start here')
        ok(await pg.locator('.pcard').count() == 9, 'nine ways in: steps, planner, basics, growth, case studies, missions, troubleshooting, videos, handbook')
        await pg.screenshot(path=str(OUT / 'g_start.png'))

        # ---- guide with the practice client ----
        await pg.click('.gintro button.primary'); await pg.wait_for_timeout(250)
        await pg.click('[data-a="gpractice"]'); await pg.wait_for_timeout(150); await confirm(pg)
        name = await pg.input_value('#designName')
        ok(name == 'Launchpad Labs', f'practice client loaded ({name})')
        ok(await pg.locator('.gs').count() == 10, 'ten steps listed')
        ok(await pg.locator('.vuln').count() >= 4, 'step 1 shows its security risks')
        await pg.click('.gfoot button.primary'); await pg.wait_for_timeout(250)
        ok('Connect to the Internet safely' in await pg.inner_text('#gTitle'), 'next step opens step 2')
        await pg.click('.gtasks button >> nth=0'); await pg.wait_for_timeout(300)
        ok(await pg.is_visible('#guidebar'), 'guide bar follows you to other tabs')
        bar = await pg.inner_text('#guidebar'); ok('Step 2 of 10' in bar or 'STEP 2 OF 10' in bar.upper(), 'guide bar shows the current step')
        g = await pg.evaluate('window.__netlab.guide()')
        ok(len(g) == 10 and all(len(v) > 0 for v in g.values()), 'every step has live checks')

        # model answer turns the build checks green
        await pg.click('#tab-brief'); await pg.wait_for_timeout(200)
        await pg.click('.mission [data-a="modelAnswer"]'); await pg.wait_for_timeout(150); await confirm(pg)
        g = await pg.evaluate('window.__netlab.guide()')
        passed = {k: sum(1 for c in v if c['pass']) for k, v in g.items()}
        ok(all(passed[k] == len(g[k]) for k in ['internet', 'firewall', 'vlans', 'switching', 'wifi', 'rules', 'routing']), f'model answer passes the build steps {passed}')
        await pg.click('#guidebar [data-a="gclose"]'); await pg.wait_for_timeout(200)
        ok(not await pg.is_visible('#guidebar'), 'guide bar can be hidden')

        # ---- security map and jargon buster ----
        await pg.click('#tab-start'); await pg.click('[data-a="gview"][data-v="security"] >> nth=0'); await pg.wait_for_timeout(250)
        ok(await pg.locator('table.sect').count() == 10, 'security map has a table for every step')
        await pg.click('[data-a="gview"][data-v="words"] >> nth=0'); await pg.wait_for_timeout(200)
        await pg.fill('#gSearch', 'poe'); await pg.wait_for_timeout(250)
        n = await pg.locator('.terms.wide > div').count(); ok(1 <= n <= 4, f'jargon search narrows the list ({n})')

        # ---- startup planner ----
        await pg.click('[data-a="gview"][data-v="plan"] >> nth=0'); await pg.wait_for_timeout(300)
        await pg.select_option('select[data-k="type"]', 'hospitality'); await pg.wait_for_timeout(300)
        await pg.fill('input[data-k="name"]', 'The Copper Kettle'); await pg.locator('input[data-k="name"]').dispatch_event('change'); await pg.wait_for_timeout(300)
        await pg.check('input[data-k="backup"]'); await pg.wait_for_timeout(300)
        out = await pg.inner_text('.spout')
        ok('Payments' in out and 'Guest' in out and 'CCTV' in out, 'plan shows Payments, Guest and CCTV VLANs')
        ok('score 100' in out, 'plan scores 100')
        await pg.screenshot(path=str(OUT / 'g_plan.png'))
        await pg.click('[data-a="planBuild"]'); await pg.wait_for_timeout(150); await confirm(pg)
        objs = await pg.evaluate('window.__netlab.objs()')
        ok(len(objs) > 8 and all(o[1] for o in objs), f'built plan meets all {len(objs)} objectives')
        ok(await pg.get_attribute('#tab-topology', 'aria-selected') == 'true', 'build it for me opens the topology')
        await pg.click('#tab-start'); await pg.click('[data-a="gview"][data-v="plan"] >> nth=0'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="planGuide"]'); await pg.wait_for_timeout(150); await confirm(pg)
        st = await pg.evaluate('window.__netlab.state()')
        ok(not any(d['type'] == 'gateway' for d in st['devices']) and st['meta']['scenario'] == 'custom', 'build it myself starts from an empty design with the plan as the brief')

        # ---- case studies ----
        await pg.click('#tab-cases'); await pg.wait_for_timeout(250)
        ok(await pg.locator('.ccard').count() == 50, 'fifty case studies')
        await pg.click('[data-a="caseSize"][data-v="Enterprise"]'); await pg.wait_for_timeout(200)
        n = await pg.locator('.ccard').count(); ok(n == 2, f'size filter works ({n} enterprise case studies)')
        await pg.click('[data-a="caseOpen"][data-id="university"]'); await pg.wait_for_timeout(400)
        txt = await pg.inner_text('#view')
        ok('eduroam' in txt and 'Core switch pair' in txt and 'ACL' in txt, 'university case study shows Wi-Fi, core and ACLs')
        await pg.screenshot(path=str(OUT / 'g_case.png'))
        await pg.click('[data-a="caseCopy"]'); await pg.wait_for_timeout(300)
        # Where the browser blocks the clipboard, the lab shows the text to copy instead: close that box first
        if await pg.locator('#modal:not([hidden])').count(): await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        await pg.click('[data-a="caseLoad"] >> nth=0'); await pg.wait_for_timeout(150); await confirm(pg)
        a = await pg.evaluate('window.__netlab.audit()')
        ok(a['score'] == 100 and a['crit'] == 0, f'university design audits at {a["score"]}')
        await pg.locator('#topo [data-node]').filter(has_text='Library APs').first.click(); await pg.wait_for_timeout(250)
        ok(await pg.input_value('#insApQty') == '18', 'access point group shows its quantity')

        # ---- missions browser and a repair solved through the interface ----
        await pg.click('#tab-brief'); await pg.wait_for_timeout(250)
        ok(await pg.locator('.mcard').count() == 70, 'seventy client missions listed')
        await pg.click('[data-a="mfilter"][data-k="mType"][data-v="repair"]'); await pg.click('[data-a="mfilter"][data-k="mLevel"][data-v="Starter"]'); await pg.wait_for_timeout(250)
        n = await pg.locator('.mcard').count(); ok(n == 8, f'Starter repairs filter ({n})')
        await pg.fill('#mSearch', 'café'); await pg.wait_for_timeout(250)
        ok(await pg.locator('.mcard').count() == 1, 'mission search')
        await pg.fill('#mSearch', ''); await pg.wait_for_timeout(200)
        await pg.click('[data-a="startMission"][data-id="r-startup-open"]'); await pg.wait_for_timeout(150); await confirm(pg)
        objs = await pg.evaluate('window.__netlab.objs()')
        ok(any(not o[1] for o in objs), 'repair mission starts broken')
        await pg.click('[data-a="hint"]'); await pg.wait_for_timeout(200)
        ok(await pg.locator('.hintp').count() == 1, 'hints reveal one at a time')
        # fix 1: staff Wi-Fi security
        await pg.click('#tab-vlans'); await pg.wait_for_timeout(300)
        sid = await pg.evaluate("""[...document.querySelectorAll('input[aria-label="SSID name"]')].find(i => i.value === 'Launchpad').closest('tr').querySelector('select[aria-label="Security"]').id""")
        await pg.select_option(f'#{sid}', 'wpa3'); await pg.wait_for_timeout(300)
        # fix 2: firewall admin from Management only
        await pg.click('#tab-firewall'); await pg.wait_for_timeout(300)
        await pg.uncheck('input[data-c="mgmtAll"]'); await pg.wait_for_timeout(250)
        if not await pg.is_checked('input[data-c="mgmtV"][data-v="10"]'):
            await pg.check('input[data-c="mgmtV"][data-v="10"]'); await pg.wait_for_timeout(250)
        objs = await pg.evaluate('window.__netlab.objs()')
        ok(all(o[1] for o in objs), 'repair mission solved through the interface: ' + '; '.join(o[0] for o in objs if not o[1]))
        prog = await pg.evaluate('window.__netlab.progress()')
        ok('r-startup-open' in prog['missions'], 'repair recorded in progress')
        await pg.click('#tab-brief'); await pg.wait_for_timeout(250)
        ok(await pg.locator('.debrief').count() == 1, 'debrief lists what was wrong once solved')
        await pg.screenshot(path=str(OUT / 'g_missions.png'))

        # ---- standalone downloads ----
        await pg.click('#tab-start'); await pg.click('[data-a="gview"][data-v="plan"] >> nth=0'); await pg.wait_for_timeout(250)
        async with pg.expect_download() as d:
            await pg.click('[data-a="planDl"]')
        ok((await d.value).suggested_filename.endswith('-network-plan.md'), 'plan downloads as Markdown')
        await ctx.close()

        # ---- phone and dark mode ----
        for scheme in ['light', 'dark']:
            mc = await b.new_context(viewport={'width': 390, 'height': 844}, color_scheme=scheme, is_mobile=True, has_touch=True)
            mp = await mc.new_page(); mp.on('pageerror', lambda e: errs.append(f'mobile PAGEERROR {e}'))
            await mp.goto(URL); await mp.wait_for_timeout(700)
            for t in ['start', 'brief', 'cases']:
                await mp.click(f'#tab-{t}'); await mp.wait_for_timeout(300)
                w = await mp.evaluate('document.documentElement.scrollWidth')
                ok(w <= 391, f'{scheme} phone {t} fits the screen ({w}px)')
                await mp.screenshot(path=str(OUT / f'g_{scheme}_phone_{t}.png'))
            await mp.click('[data-a="caseOpen"] >> nth=0'); await mp.wait_for_timeout(300)
            w = await mp.evaluate('document.documentElement.scrollWidth'); ok(w <= 391, f'{scheme} phone case study fits ({w}px)')
            await mc.close()
        await b.close()
    print('\n'.join(errs) if errs else 'NO PAGE ERRORS')
    print(f'\n{len(fails)} FAILURES' if fails or errs else '\nALL OK')
    sys.exit(1 if fails or errs else 0)

asyncio.run(main())
