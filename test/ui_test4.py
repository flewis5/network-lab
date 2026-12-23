"""Browser tests for Networking basics, Interview prep (with the subnetting drill), As you grow, the growth panels
on case studies and the planner, progress that survives a reload, and the phone layout.
Run after `npm run build`: python3 test/ui_test4.py  (needs Playwright for Python and Chrome or Chromium)."""
import asyncio, ipaddress, os, pathlib, re, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist' / 'index.html').as_uri()
OUT = ROOT / 'test' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH', '/usr/bin/google-chrome')
LAUNCH = {'args': ['--no-sandbox'], **({'executable_path': CHROME} if CHROME and os.path.exists(CHROME) else {})}
fails = []


def ok(cond, msg):
    print(('ok   ' if cond else 'FAIL ') + msg)
    if not cond:
        fails.append(msg)


async def view_text(pg):
    return await pg.inner_text('#view')


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**LAUNCH)
        errs = []
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900})
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
        pg.on('console', lambda m: errs.append(f'console {m.text}') if m.type == 'error' and 'fonts.g' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(URL); await pg.wait_for_timeout(700)

        # ---- Start here offers nine ways in, including basics, growth and the troubleshooting lab ----
        ok(await pg.locator('.pcard').count() == 9, 'nine cards on Start here')
        ok(await pg.locator('.gnav button').count() == 7, 'seven Start here sections')

        # ---- Networking basics ----
        await pg.click('.pcard[data-v="basics"]'); await pg.wait_for_timeout(250)
        ok(await pg.locator('.gsteps .gs').count() == 13, 'thirteen chapters listed')
        ok('Why networking matters' in await pg.inner_text('#lTitle'), 'opens on chapter 1')
        await pg.click('[data-a="lch"][data-id="subnetting"]'); await pg.wait_for_timeout(200)
        ok(await pg.locator('table.ltable tbody tr').count() == 10, 'subnetting chapter has the prefix table')
        ok(await pg.locator('.remember li').count() >= 3, 'chapter has a Remember box')
        await pg.click('[data-a="lread"]'); await pg.wait_for_timeout(200)
        ok('DHCP and DNS' in await pg.inner_text('#lTitle'), 'Mark as read moves to the next chapter')
        ok('1 of 13 chapters read' in await view_text(pg), 'chapter progress counts')
        await pg.screenshot(path=str(OUT / 'l_basics.png'))
        # a question link opens Interview prep with that answer showing
        await pg.click('[data-a="ivOpenQ"] >> nth=0'); await pg.wait_for_timeout(400)
        opened = await pg.locator('.ivq button[aria-expanded="true"]').count()
        ok(opened == 1, f'question link opens Interview prep with the answer showing ({opened})')

        # ---- Interview prep ----
        total = await pg.locator('.ivq').count(); ok(total >= 60, f'{total} interview questions listed')
        await pg.click('[data-a="ivLevel"][data-v="engineer"]'); await pg.wait_for_timeout(200)
        eng = await pg.locator('.ivq').count(); ok(0 < eng < total, f'level filter ({eng} network engineer questions)')
        await pg.click('[data-a="ivLevel"][data-v="all"]'); await pg.select_option('#ivTopic', 'Wi-Fi'); await pg.wait_for_timeout(200)
        wifi = await pg.locator('.ivq').count(); ok(0 < wifi < total, f'topic filter ({wifi} Wi-Fi questions)')
        await pg.select_option('#ivTopic', 'all'); await pg.fill('#ivSearch', 'DHCP'); await pg.wait_for_timeout(250)
        dh = await pg.locator('.ivq').count(); ok(0 < dh < total, f'search ({dh} DHCP questions)')
        ok(await pg.evaluate('document.activeElement && document.activeElement.id') == 'ivSearch', 'search box keeps focus while typing')
        await pg.fill('#ivSearch', ''); await pg.wait_for_timeout(200)
        first = pg.locator('.ivq').first
        qid = (await first.get_attribute('id'))[3:]
        await pg.click(f'#iv-{qid} [data-a="ivToggle"]'); await pg.wait_for_timeout(150)
        await pg.click(f'#iv-{qid} [data-a="ivMark"][data-v="know"]'); await pg.wait_for_timeout(150)
        ok('know' in (await pg.get_attribute(f'#iv-{qid}', 'class')), 'I knew this marks the card')
        ok('You know 1 of' in await view_text(pg), 'known count updates')
        second = (await pg.locator('.ivq').nth(1).get_attribute('id'))[3:]
        await pg.click(f'#iv-{second} [data-a="ivToggle"]'); await pg.click(f'#iv-{second} [data-a="ivMark"][data-v="revise"]'); await pg.wait_for_timeout(150)
        await pg.check('#ivRevise'); await pg.wait_for_timeout(200)
        ok(await pg.locator('.ivq').count() == 1, 'only questions to revise')
        await pg.uncheck('#ivRevise'); await pg.wait_for_timeout(150)
        # practice mode
        await pg.click('[data-a="ivPractice"]'); await pg.wait_for_timeout(200)
        ok(await pg.locator('.ivpractice').count() == 1, 'practice card appears')
        q1 = await pg.inner_text('.ivpractice h3')
        await pg.click('[data-a="ivReveal"]'); await pg.wait_for_timeout(150)
        ok(await pg.locator('.ivpractice p').count() >= 1, 'practice answer revealed')
        await pg.click('[data-a="ivPq"][data-v="revise"]'); await pg.wait_for_timeout(150)
        q2 = await pg.inner_text('.ivpractice h3')
        ok(q1 != q2, 'next practice question is different')
        await pg.click('[data-a="ivStop"]'); await pg.wait_for_timeout(150)
        ok(await pg.locator('.ivpractice').count() == 0, 'practice can be stopped')
        # subnetting drill against Python's own maths
        for _ in range(3):
            q = (await pg.inner_text('#sdQ')).strip()
            net = ipaddress.ip_network(q, strict=False)
            await pg.click('[data-a="sdShow"]'); await pg.wait_for_timeout(150)
            t = await pg.inner_text('.sdrill')
            hosts = f'{net.num_addresses - 2:,}'
            good = str(net.network_address) in t and str(net.broadcast_address) in t and str(net.netmask) in t and hosts in t
            ok(good, f'subnet drill {q}: network {net.network_address}, broadcast {net.broadcast_address}, {hosts} hosts')
            await pg.click('[data-a="sdNew"]'); await pg.wait_for_timeout(150)
        await pg.screenshot(path=str(OUT / 'l_interview.png'))

        # ---- As you grow ----
        await pg.click('.gnav [data-v="grow"]'); await pg.wait_for_timeout(250)
        ok(await pg.locator('[data-a="gstage"]').count() == 4, 'four growth stages')
        ok(await pg.locator('.moment').count() >= 6, 'growth moments listed')
        await pg.click('[data-a="gstage"][data-v="large"]'); await pg.wait_for_timeout(200)
        ok('Large and multi-site' in await pg.inner_text('#gsTitle'), 'stage switches')
        n = await pg.locator('.gstage [data-a="caseOpen"]').count(); ok(n >= 6, f'large stage lists its case studies ({n})')
        await pg.screenshot(path=str(OUT / 'l_grow.png'))
        await pg.click('.gstage [data-a="caseOpen"][data-id="hospital"]'); await pg.wait_for_timeout(400)
        ok(await pg.locator('.cgrow .next').count() == 3, 'case study shows three next steps for its size')
        await pg.click('.cgrow [data-a="growOpen"]'); await pg.wait_for_timeout(250)
        ok('Large and multi-site' in await pg.inner_text('#gsTitle'), 'case study opens the matching growth stage')
        # a micro case study points at the micro stage
        await pg.click('#tab-cases'); await pg.wait_for_timeout(200)
        if await pg.locator('[data-a="caseBack"]').count(): await pg.click('[data-a="caseBack"]'); await pg.wait_for_timeout(150)
        await pg.click('[data-a="caseOpen"][data-id="storage"]'); await pg.wait_for_timeout(300)
        ok('1 to 9 people' in await pg.inner_text('.cgrow'), 'micro case study shows the micro next steps')
        await pg.click('[data-a="caseBack"]'); await pg.wait_for_timeout(150)

        # ---- the planner shows the next steps for the planned size ----
        await pg.click('#tab-start'); await pg.click('.gnav [data-v="plan"]'); await pg.wait_for_timeout(300)
        ok(await pg.locator('.pgrow .next').count() == 3, 'planner shows the next steps')
        await pg.fill('input[data-k="staff"]', '120'); await pg.locator('input[data-k="staff"]').dispatch_event('change'); await pg.wait_for_timeout(300)
        ok('50 to 249 people' in await pg.inner_text('.pgrow'), 'planner growth stage follows the staff number')

        # ---- progress survives a reload ----
        await pg.reload(); await pg.wait_for_timeout(700)
        await pg.click('.gnav [data-v="basics"]'); await pg.wait_for_timeout(200)
        ok('1 of 13 chapters read' in await view_text(pg), 'chapter progress kept after reload')
        await pg.click('.gnav [data-v="interview"]'); await pg.wait_for_timeout(200)
        ok('You know 1 of' in await view_text(pg) and 'marked to revise' in await view_text(pg), 'interview marks kept after reload')
        await ctx.close()

        # ---- phone layout ----
        mc = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        mp = await mc.new_page(); mp.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
        await mp.goto(URL); await mp.wait_for_timeout(500)
        for v in ['basics', 'interview', 'grow']:
            await mp.click(f'.gnav [data-v="{v}"]'); await mp.wait_for_timeout(250)
            w = await mp.evaluate('document.documentElement.scrollWidth')
            ok(w <= 392, f'phone: {v} fits the screen ({w}px)')
        await mp.screenshot(path=str(OUT / 'l_phone_grow.png'))
        await b.close()

    print('\n'.join(errs) if errs else 'NO PAGE ERRORS')
    print(f'\n{len(fails)} FAILURES' if fails or errs else '\nALL OK')
    sys.exit(1 if fails or errs else 0)

asyncio.run(main())
