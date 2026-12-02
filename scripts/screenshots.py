"""Retakes the README screenshots in docs/screenshots/.
Run after `npm run build`: python3 scripts/screenshots.py
Needs Playwright for Python and Chrome or Chromium (see test/requirements.txt)."""
import asyncio, os, pathlib, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist' / 'index.html').as_uri()
OUT = ROOT / 'docs' / 'screenshots'; OUT.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH', '/usr/bin/google-chrome')
LAUNCH = {'args': ['--no-sandbox'], **({'executable_path': CHROME} if CHROME and os.path.exists(CHROME) else {})}
HIDE_TOASTS = '#toast{display:none!important}'


async def shot(pg, name):
    await pg.add_style_tag(content=HIDE_TOASTS)
    await pg.wait_for_timeout(250)
    await pg.screenshot(path=str(OUT / name))
    print('saved', name)


async def confirm(pg):
    await pg.click('#modal button.primary'); await pg.wait_for_timeout(600)


async def main():
    errors = []
    async with async_playwright() as p:
        b = await p.chromium.launch(**LAUNCH)
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900})
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errors.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await shot(pg, 'start-here.png')

        # Guide step 7 (firewall rules) with the practice client, scrolled to the security risks
        await pg.click('[data-a="gpractice"]'); await confirm(pg)
        await pg.click('.gs >> nth=6'); await pg.wait_for_timeout(500)
        await pg.evaluate("document.querySelector('.vulns').scrollIntoView({block:'center'})")
        await shot(pg, 'guide-security-risks.png')

        # Startup planner for a physio clinic
        await pg.click('[data-a="gview"][data-v="plan"] >> nth=0'); await pg.wait_for_timeout(300)
        await pg.select_option('select[data-k="type"]', 'clinic'); await pg.wait_for_timeout(300)
        await pg.fill('input[data-k="name"]', 'Northside Physio')
        await pg.locator('input[data-k="name"]').dispatch_event('change'); await pg.wait_for_timeout(400)
        await shot(pg, 'startup-planner.png')

        # Interview prep with a practice question and the subnetting drill answered
        await pg.click('.gnav [data-v="interview"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="ivPractice"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="ivReveal"]'); await pg.wait_for_timeout(200)
        await shot(pg, 'interview-prep.png')

        # Networking basics: the subnetting chapter
        await pg.click('.gnav [data-v="basics"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="lch"][data-id="subnetting"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('.ltable').scrollIntoView({block:'center'})")
        await shot(pg, 'networking-basics.png')

        # As you grow, at the small business stage
        await pg.click('.gnav [data-v="grow"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="gstage"][data-v="small"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("document.querySelector('.gstage h3:nth-of-type(3)') && document.querySelector('.nexts').scrollIntoView({block:'center'})")
        await shot(pg, 'as-you-grow.png')

        # Case study: large head office
        await pg.goto(URL + '#cases'); await pg.wait_for_timeout(400)
        await pg.click('[data-a="caseOpen"][data-id="hq"]'); await pg.wait_for_timeout(500)
        await shot(pg, 'case-study.png')

        # Model answer on the canvas (creative agency)
        await pg.click('[data-a="caseBack"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="caseLoad"][data-id="agency"]'); await confirm(pg)
        await shot(pg, 'topology.png')

        # Packet trace: guest phone to the NAS over SMB, blocked by the firewall
        await pg.click('#tab-simulate'); await pg.wait_for_timeout(400)
        opts = await pg.eval_on_selector_all('#tfSrc option', 'els => els.map(e => [e.value, e.textContent])')
        src = [o for o in opts if 'Guest' in o[1] or 'Visitor' in o[1] or 'phone' in o[1].lower()][0][0]
        await pg.select_option('#tfSrc', src); await pg.wait_for_timeout(100)
        dopts = await pg.eval_on_selector_all('#tfDst option', 'els => els.map(e => [e.value, e.textContent])')
        dst = [o for o in dopts if 'NAS' in o[1] or 'server' in o[1].lower()][0][0]
        await pg.select_option('#tfDst', dst); await pg.select_option('#tfSvc', 'smb'); await pg.wait_for_timeout(100)
        await pg.click('[data-a="runTrace"]'); await pg.wait_for_timeout(2600)
        await shot(pg, 'packet-trace.png')

        # A repair mission
        await pg.click('#tab-brief'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="startMission"][data-id="r-cafe-pci"]'); await confirm(pg)
        await shot(pg, 'repair-mission.png')
        await ctx.close()

        # Phone size in dark mode
        mc = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2, color_scheme='dark')
        mp = await mc.new_page(); await mp.goto(URL + '#cases'); await mp.wait_for_timeout(1200)
        await shot(mp, 'phone-dark.png')
        await b.close()
    print('\n'.join(errors) if errors else 'No page errors')
    sys.exit(1 if errors else 0)

asyncio.run(main())
