"""Validate every locally hosted MP3 in Chromium with the real radio module."""
from pathlib import Path
from tempfile import TemporaryDirectory
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import subprocess, sys
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp:
    site = Path(tmp)/'AFTERLIGHT-404'
    subprocess.run([sys.executable,str(root/'tools/build-site.py'),str(site)],check=True)
    (site/'radio-test.html').write_text('<!doctype html><meta charset="utf-8"><title>Radio QA</title>')
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=tmp))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
            page=b.new_page()
            page.goto(f'http://127.0.0.1:{server.server_port}/AFTERLIGHT-404/radio-test.html')
            result=page.evaluate("""async () => {
                const {tracks}=await import('./src/radio-catalog.js');
                const {createRadio}=await import('./src/radio.js');
                const records=[];
                for (const t of tracks) {
                    const a=new Audio('./src/radio-assets/'+t.id+'.mp3');a.volume=0;
                    await Promise.race([a.play(),new Promise((_,reject)=>setTimeout(()=>reject(Error(t.id+' timeout')),15000))]);
                    await new Promise(resolve=>setTimeout(resolve,300));
                    if(a.error||!Number.isFinite(a.duration)||a.duration<20||a.currentTime<=0)throw Error('Invalid recording '+t.id);
                    records.push({id:t.id,duration:a.duration});a.pause();a.removeAttribute('src');a.load();
                }
                const radio=createRadio({random:()=>0});radio.configure({station:'roadhouse',volume:35});
                radio.update({active:true,strength:0,dt:.1});radio.toggle();
                for(let i=0;i<80&&!radio.audible;i++){radio.update({active:true,strength:0,dt:.1});await new Promise(r=>setTimeout(r,100));}
                if(!radio.audible)throw Error('Radio failed to start');
                const first=radio.status.track;radio.next();
                if(first===radio.status.track)throw Error('Consecutive repeat');
                radio.update({active:false,strength:0,dt:.1});if(radio.audible)throw Error('Radio did not pause');
                radio.configure({station:'signal',volume:35});radio.update({active:true,strength:0,dt:.1});
                if(radio.audible)throw Error('Original-score station must not play external media');
                return records;
            }""")
            print("Radio native decode/playback:", result, flush=True)
            assert len(result)==60
            b.close()
    finally:
        server.shutdown();server.server_close()
