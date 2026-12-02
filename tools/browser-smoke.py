"""Test the deployed payload at a repository subpath using actual Chromium/WebGL2."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from pathlib import Path
from tempfile import TemporaryDirectory
import os, subprocess, sys, time, re
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]

def wait_until(page, expression, timeout=30000):
    """Poll through Playwright evaluation without invoking in-page string eval (CSP)."""
    deadline = time.monotonic() + timeout / 1000
    while time.monotonic() < deadline:
        if page.evaluate(expression):
            return
        page.wait_for_timeout(100)
    raise TimeoutError(f'Browser condition timed out: {expression}')

with TemporaryDirectory() as tmp:
    subprocess.run([sys.executable, str(root/'tools/build-site.py'), str(Path(tmp)/'AFTERLIGHT-404')],check=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=tmp))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get('AFTERLIGHT_CHROMIUM') or None,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required'])
            page = browser.new_page(viewport={'width': 960, 'height': 540}, accept_downloads=True)
            # Count successful native one-shot starts, not just JS cue requests.
            page.add_init_script("""
              window.__afterlightAudioEvents = 0;
              window.__afterlightOscillators = 0;
              const nativeOscillator = AudioContext.prototype.createOscillator;
              AudioContext.prototype.createOscillator = function (...args) {
                const node = nativeOscillator.apply(this, args);
                window.__afterlightOscillators++;
                return node;
              };
              if (!localStorage.getItem('afterlight-404.settings.v1')) {
                localStorage.setItem('afterlight-404.settings.v1', JSON.stringify({volume:0, quality:0.75}));
              }
              window.__afterlightFootsteps = 0;
              window.__afterlightStereoPanners = 0;
              window.__afterlightAudioContexts = [];
              const nativeResume = AudioContext.prototype.resume;
              AudioContext.prototype.resume = function (...args) {
                if (!window.__afterlightAudioContexts.includes(this)) window.__afterlightAudioContexts.push(this);
                return nativeResume.apply(this, args);
              };
              const nativePan = AudioContext.prototype.createStereoPanner;
              AudioContext.prototype.createStereoPanner = function (...args) {
                const node = nativePan.apply(this, args);
                window.__afterlightStereoPanners++;
                return node;
              };
              const nativeStart = AudioBufferSourceNode.prototype.start;
              AudioBufferSourceNode.prototype.start = function (...args) {
                const result = nativeStart.apply(this, args);
                if (args.length === 3 && args[2] > 0 && args[2] < .25) window.__afterlightAudioEvents++;
                if (args.length === 3 && [.075,.105,.115,.13,.145].some(d => Math.abs(args[2]-d)<1e-6)) window.__afterlightFootsteps++;
                return result;
              };
            """)
            errors, failed, cancelled_media = [], [], []
            def request_failed(req):
                # Switching the audio element's src cancels an outstanding native MP3 request.
                # Ignore only intentional local media aborts, never HTTP errors or other resources.
                local_mp3 = re.fullmatch(rf'http://127\.0\.0\.1:{server.server_port}/AFTERLIGHT-404/src/radio-assets/[a-z0-9-]+\.mp3', req.url)
                if local_mp3 and req.resource_type == 'media' and req.failure == 'net::ERR_ABORTED':
                    cancelled_media.append(req.url)
                else:
                    failed.append(f'{req.url}: {req.failure}')
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('requestfailed', request_failed)
            page.on('response', lambda res: failed.append(f'{res.status}: {res.url}') if res.status >=400 and not res.url.endswith('favicon.ico') else None)
            page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' and 'favicon.ico' not in msg.text and '404 (File not found)' not in msg.text else None)
            page.goto(f'http://127.0.0.1:{server.server_port}/AFTERLIGHT-404/', timeout=45000)
            wait_until(page, "window.__afterlight?.mode === 'menu' || !document.querySelector('#error').hidden", timeout=60000)
            assert page.evaluate('window.__afterlight?.mode') == 'menu', page.locator('#errorText').text_content()
            page.locator('#settingsBtn').click()
            assert page.locator('#volume').input_value() == '0'
            assert page.locator('#musicVolume').input_value() == '0'
            page.locator('#musicVolume').fill('37')
            assert page.locator('#volume').input_value() == '0'
            page.locator('#volume').fill('45')
            assert page.locator('#musicVolume').input_value() == '37'
            page.locator('#quality').select_option('0.75')
            page.locator('#settingsBack').click()
            page.locator('#start').click()
            wait_until(page, "window.__afterlight.mode === 'play'")
            page.keyboard.down('w')
            try: wait_until(page, 'window.__afterlight.state.speed > 0.1', timeout=15000)
            finally: page.keyboard.up('w')
            page.locator('#pauseBtn').click()
            page.locator('#saveBtn').click()
            page.locator('#exitBtn').click()
            page.reload(timeout=90000,wait_until='domcontentloaded')
            wait_until(page, "window.__afterlight?.mode === 'menu'", timeout=60000)
            page.locator('#settingsBtn').click()
            assert page.locator('#musicVolume').input_value() == '37'
            assert page.locator('#volume').input_value() == '45'
            page.locator('#settingsBack').click()
            with page.expect_download() as downloaded:
                page.locator('#exportMenu').click()
            backup = Path(tmp)/'backup.json'
            downloaded.value.save_as(backup)
            page.locator('#importFile').set_input_files(str(backup))
            page.locator('#importCancel').click()
            page.locator('#importFile').set_input_files(str(backup))
            page.locator('#importApply').click()
            page.locator('#resume').click(timeout=60000)
            wait_until(page, "window.__afterlight.mode === 'play'")
            wait_until(page, "window.__afterlightOscillators >= 7 && window.__afterlightAudioContexts.some(c=>c.state==='running')", timeout=30000)
            # Real radio UI in the full game, with licensed local files and no external connection.
            page.locator('#radioBtn').click()
            wait_until(page, "window.__afterlight.radio.playing && window.__afterlight.radio.time > .1", timeout=60000)
            previous = page.evaluate("window.__afterlight.radio.track")
            page.keyboard.press('n')
            wait_until(page, "window.__afterlight.radio.playing", timeout=60000)
            assert page.evaluate("window.__afterlight.radio.track") != previous
            page.keyboard.press('v')
            assert page.evaluate("window.__afterlight.radio.station") == 'southern'
            page.locator('#pauseBtn').click()
            assert not page.evaluate("window.__afterlight.radio.playing")
            page.locator('#continueBtn').click()
            page.locator('#radioBtn').click()
            assert not page.evaluate("window.__afterlight.radio.enabled")
            print("Integrated radio UI: start, skip, tune and pause OK", flush=True)
            page.locator('#mountBtn').click()
            wait_until(page, 'window.__afterlight.state.onFoot')
            page.keyboard.press('l')
            assert page.evaluate('window.__afterlight.state.tools.flashlight')
            page.keyboard.press('z')
            assert page.evaluate('window.__afterlight.wanderer.binoculars')
            page.keyboard.press('p')
            wait_until(page, 'window.__afterlight.wanderer.photos === 1')
            photo = page.evaluate("""async () => {
                const entry=JSON.parse(localStorage.getItem('afterlight-404.album.v1'))[0];
                const img=new Image();img.src=entry.image;await img.decode();
                const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
                const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
                const pixels=ctx.getImageData(0,0,c.width,c.height).data,colors=new Set();
                for(let i=0;i<pixels.length;i+=124)colors.add((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]);
                return {width:img.width,colors:colors.size};
            }""")
            assert photo['width']==480 and photo['colors']>16, photo
            page.locator('#inventoryBtn').click()
            assert '1/16' in page.locator('#photoProgress').text_content()
            assert page.locator('#photoList img').count()==1
            page.locator('#inventoryBack').click()
            assert not page.evaluate('window.__afterlight.wanderer.binoculars')
            print("Wanderer UI: flashlight, binoculars and rendered JPEG album OK", flush=True)
            page.keyboard.press('c')
            wait_until(page, 'window.__afterlight.state.footCamera === true')
            page.keyboard.press('c')
            wait_until(page, 'window.__afterlight.state.footCamera === false')
            wait_until(page, "window.__afterlightStereoPanners === 3 && window.__afterlightAudioContexts.some(c=>c.state==='running')", timeout=30000)
            before_steps = page.evaluate('window.__afterlightFootsteps')
            origin = page.evaluate("({x:window.__afterlight.state.x,z:window.__afterlight.state.z})")
            page.keyboard.down('w')
            try:
                wait_until(page, f'window.__afterlightFootsteps > {before_steps} && Math.hypot(window.__afterlight.state.x-({origin["x"]}),window.__afterlight.state.z-({origin["z"]})) > .70', timeout=90000)
            except TimeoutError:
                print("Footstep diagnostics:",page.evaluate("""() => { const s=window.__afterlight.state; return {mode:window.__afterlight.mode,x:s.x,z:s.z,elapsed:s.elapsed,walkSpeed:s.walkSpeed,walkPhase:s.walkPhase,footsteps:window.__afterlightFootsteps,events:window.__afterlightAudioEvents,contexts:window.__afterlightAudioContexts.map(c=>c.state),panners:window.__afterlightStereoPanners}; }"""),flush=True)
                raise
            finally:
                page.keyboard.up('w')
            page.locator('#mountBtn').click()
            wait_until(page, '!window.__afterlight.state.onFoot')
            page.locator('#mapBtn').click()
            assert page.locator('#map').is_visible()
            page.locator('#mapBack').click()
            page.locator('#inventoryBtn').click()
            assert page.locator('#inventory').is_visible()
            page.locator('#inventoryBack').click()
            page.locator('#pauseBtn').click()
            page.locator('#recoveryBtn').click()
            page.locator('#recoveryCancel').click()
            assert page.locator('#pause').is_visible()
            page.locator('#recoveryBtn').click()
            page.locator('#recoveryConfirm').click()
            wait_until(page, "window.__afterlight.mode === 'play' && window.__afterlight.state.z === -35")
            assert page.evaluate("document.querySelector('#scene').getContext('webgl2').getError()") == 0
            print(f'Expected native MP3 request cancellations: {len(cancelled_media)}', flush=True)
            assert not errors, errors
            assert not [f for f in failed if not f.endswith('favicon.ico')], failed
            evidence = Path(os.environ.get("AFTERLIGHT_QA_OUTPUT", str(root / "qa-visual")))
            evidence.mkdir(parents=True, exist_ok=True)
            page.locator("#pauseBtn").click()
            wait_until(page, "window.__afterlight.mode === 'pause'")
            page.screenshot(path=str(evidence / "gameplay-smoke.png"), timeout=90000)
            browser.close()
            print('Browser smoke: Pages subpath, WebGL2, menu, movement, mount, native footstep audio and three stereo panners, persistence, map, inventory, recovery, backup OK')
    finally:
        server.shutdown()
        server.server_close()
