"""Reproducible browser render benchmark; synchronized samples are not gameplay FPS."""
import argparse
import json
import os
import subprocess
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--frames', type=int, default=30)
parser.add_argument('--width', type=int, default=960)
parser.add_argument('--height', type=int, default=540)
parser.add_argument('--software', action='store_true', help='Force SwiftShader; do not compare with hardware GPU')
args = parser.parse_args()
if not (3 <= args.frames <= 300 and 320 <= args.width <= 2560 and 180 <= args.height <= 1440):
    parser.error('Invalid frame count or resolution')
root = Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp:
    site = Path(tmp) / 'AFTERLIGHT-404'
    subprocess.run([sys.executable, str(root/'tools/build-site.py'), str(site)], check=True, stdout=sys.stderr)
    (site/'benchmark.html').write_text('<!doctype html><meta charset="utf-8"><canvas id="scene"></canvas>', encoding='utf-8')
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=tmp))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            flags = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] if args.software else []
            browser = p.chromium.launch(executable_path=os.environ.get('AFTERLIGHT_CHROMIUM') or None, args=flags)
            page = browser.new_page(viewport={'width':args.width, 'height':args.height}, device_scale_factor=1)
            page.goto(f'http://127.0.0.1:{server.server_port}/AFTERLIGHT-404/benchmark.html', timeout=45000)
            result = page.evaluate('''async ({frames,width,height})=>{
              const {createRenderer}=await import('./src/render.js');
              const {newState,roadX,roadAngle}=await import('./src/sim.js');
              const canvas=document.querySelector('#scene');canvas.style.width=width+'px';canvas.style.height=height+'px';
              const start=performance.now(), renderer=createRenderer(canvas), gl=canvas.getContext('webgl2');gl.finish();
              const initMs=performance.now()-start, ext=gl.getExtension('WEBGL_debug_renderer_info');
              const quantile=(a,p)=>[...a].sort((x,y)=>x-y)[Math.ceil(a.length*p)-1];
              const summary=a=>({medianMs:quantile(a,.5),p95Ms:quantile(a,.95)});
              const rows=[];
              for(const quality of [.75,1,1.5])for(const [scene,elapsed] of [['road-day',5760],['road-rain',120],['road-night',1200]]){
                const s=newState();s.z=130;s.x=roadX(s.z);s.yaw=roadAngle(s.z);s.speed=15;s.elapsed=elapsed;
                const opts={quality,motion:false,dayCycle:true,shadows:true};const submit=[],complete=[];
                for(let i=0;i<frames+4;i++){s.elapsed+=1/60;const t=performance.now();renderer.draw(s,opts);const end=performance.now();gl.finish();const done=performance.now();if(i>=4){submit.push(end-t);complete.push(done-t);}}
                if(gl.getError()!==0)throw Error('WebGL error: '+scene);
                rows.push({scene,quality,resolution:[canvas.width,canvas.height],submit:summary(submit),synchronized:summary(complete),stats:renderer.stats});
                await new Promise(resolve=>setTimeout(resolve,0));
              }
              return {userAgent:navigator.userAgent,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),initMs,frames,rows};
            }''', {'frames':args.frames,'width':args.width,'height':args.height})
            result['softwareRequested'] = args.software
            result['browserVersion'] = browser.version
            print(json.dumps(result, indent=2))
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
