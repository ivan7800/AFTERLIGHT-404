"""Native Chromium/WebGL2 visual and submission benchmark (not physical GPU FPS)."""
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import json
import os
import subprocess
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
output = Path(os.environ.get("AFTERLIGHT_QA_OUTPUT", str(root / "qa-visual")))
output.mkdir(parents=True, exist_ok=True)
regions = [("valle-violeta", 175), ("san-telmo", 500),
           ("observatorio", 1050), ("frontera", 1665), ("cordillera", 2240), ("cuenca", 2605), ("horizonte", 3050)]
profiles = [("low", .75), ("medium", 1), ("high", 1.5)]
with TemporaryDirectory() as tmp:
    site = Path(tmp) / "AFTERLIGHT-404"
    subprocess.run([sys.executable, str(root / "tools/build-site.py"), str(site)], check=True)
    (site / "qa-harness.html").write_text(
        '<!doctype html><meta charset="utf-8"><canvas id="scene" style="width:640px;height:360px"></canvas>',
        encoding="utf-8")
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=tmp))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get("AFTERLIGHT_CHROMIUM") or None,
                args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
            page = browser.new_page(viewport={"width": 660, "height": 380}, device_scale_factor=1)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{server.server_port}/AFTERLIGHT-404/qa-harness.html", timeout=45000)
            metadata = page.evaluate("""async () => {
                const {createRenderer}=await import('./src/render.js');
                const {newState,roadX,roadAngle}=await import('./src/sim.js');
                const {anomalies,anomalyAt}=await import('./src/anomalies.js');
                const {rooms}=await import('./src/rooms.js');
                const canvas=document.querySelector('#scene'), start=performance.now();
                const renderer=createRenderer(canvas), gl=canvas.getContext('webgl2');
                const ext=gl.getExtension('WEBGL_debug_renderer_info');
                window.qa={renderer,gl,canvas,newState,roadX,roadAngle,anomalies,anomalyAt,rooms};
                return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
                        version:gl.getParameter(gl.VERSION),initMs:performance.now()-start,
                        vertices:renderer.vertices};
            }""")
            results = []
            for name, z in regions:
                for profile, quality in profiles:
                    result = page.evaluate("""({z,quality})=>{
                        const {renderer,gl,canvas,newState,roadX,roadAngle}=window.qa;
                        const s=newState();
                        Object.assign(s,{x:roadX(z),z,yaw:roadAngle(z),elapsed:0});
                        const opts={quality,motion:true,dayCycle:true};
                        renderer.draw(s,opts);gl.finish();
                        // Chromium may return from gl.finish before the compositor/readback
                        // has completed all work. Include an explicit pixel readback per sample.
                        // This measures draw-to-readback latency, not gameplay FPS.
                        const samples=[], probe=new Uint8Array(4);
                        for(let i=0;i<3;i++){
                            const start=performance.now();
                            renderer.draw(s,opts);
                            gl.readPixels(Math.floor(canvas.width/2),Math.floor(canvas.height/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,probe);
                            samples.push(performance.now()-start);
                        }
                        const sorted=[...samples].sort((a,b)=>a-b),ms=sorted[1],stats=renderer.stats;
                        const pixels=new Uint8Array(canvas.width*canvas.height*4);
                        gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
                        const colors=new Set();
                        for(let i=0;i<pixels.length;i+=4*31) colors.add((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]);
                        return {ms,samples,stats,width:canvas.width,height:canvas.height,
                            colors:colors.size,error:gl.getError(),png:canvas.toDataURL('image/png')};
                    }""", {"z": z, "quality": quality})
                    png = result.pop("png")
                    assert result["error"] == 0, (name, profile, result)
                    assert result["colors"] > 16, (name, profile, "blank or near-uniform render")
                    stats = result["stats"]
                    assert 0 < stats["worldVertices"] <= stats["totalWorldVertices"]
                    assert stats["worldDraws"] > 0
                    (output / f"{name}-{profile}.png").write_bytes(b64decode(png.split(",", 1)[1]))
                    result.update(region=name, quality=profile)
                    results.append(result)
                    print("Visual QA:", name, profile, f'{result["ms"]:.1f} ms draw-to-readback',
                          stats["worldVertices"], "world indices;", result["colors"], "sampled colors", flush=True)
            anomaly_results = []
            for anomaly_id in page.evaluate("window.qa.anomalies.slice(5).map(a=>a.id)"):
                result = page.evaluate("""id=>{
                    const {renderer,gl,canvas,newState,anomalies,anomalyAt}=window.qa;
                    const a=anomalies.find(a=>a.id===id),s=newState();
                    Object.assign(s,{x:a.x,z:a.z-28,yaw:0,stage:3,campaign:{progress:2,ending:null},elapsed:0});
                    const opts={quality:.75,motion:true,dayCycle:true};
                    const active=anomalyAt(s);
                    if(active?.id!==id)throw Error('Incorrect active phenomenon '+id);
                    const sample=()=>{
                        const pixels=new Uint8Array(canvas.width*canvas.height*4);
                        gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
                        return pixels;
                    };
                    renderer.draw(s,{...opts,anomalies:false});const base=sample();
                    renderer.draw(s,opts);const effect=sample();
                    let changed=0;
                    for(let i=0;i<effect.length;i+=4){
                        if(Math.abs(effect[i]-base[i])+Math.abs(effect[i+1]-base[i+1])+Math.abs(effect[i+2]-base[i+2])>12)changed++;
                    }
                    return {id,style:active.style,changed,pixels:effect.length/4,error:gl.getError(),png:canvas.toDataURL('image/png')};
                }""", anomaly_id)
                png = result.pop("png")
                assert result["error"] == 0 and result["changed"] > 100, result
                (output / f"anomaly-{anomaly_id}.png").write_bytes(b64decode(png.split(",", 1)[1]))
                anomaly_results.append(result)
                print("Anomaly visual QA:", result, flush=True)
            assert len(anomaly_results) == 7
            interior_results = []
            for room_id in ["sunken", "tunnel", "zero", "horizon", "dam", "motel", "camp-north"]:
                result = page.evaluate("""id=>{
                    const {renderer,gl,canvas,newState,rooms}=window.qa;
                    const room=rooms.find(r=>r.id===id),s=newState();
                    Object.assign(s,{x:room.x,z:room.z-room.d/2+.8,yaw:0,onFoot:true,parked:null,elapsed:1200});
                    renderer.draw(s,{quality:1,motion:true,dayCycle:true});
                    const pixels=new Uint8Array(canvas.width*canvas.height*4),colors=new Set();
                    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
                    for(let i=0;i<pixels.length;i+=124)colors.add((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]);
                    return {id,colors:colors.size,error:gl.getError(),png:canvas.toDataURL('image/png')};
                }""", room_id)
                png = result.pop("png")
                assert result["error"] == 0 and result["colors"] > 16, result
                (output / f"interior-{room_id}.png").write_bytes(b64decode(png.split(",", 1)[1]))
                interior_results.append(result)
                print("Interior visual QA:", result, flush=True)
            assert len(interior_results) == 7
            assert not errors, errors
            report = {"environment": metadata, "cases": results, "anomalies": anomaly_results, "interiors": interior_results,
                      "method": "One warm-up and three WebGL draws with synchronous one-pixel readback (median reported) per static pose; Draw-to-readback latency includes browser/driver overhead; not gameplay FPS or physical hardware acceptance."}
            (output / "report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
            browser.close()
            print("Visual QA: 21/21 regional/profile cases 7/7 new anomaly comparisons and 7/7 northern interior captures OK", flush=True)
    finally:
        server.shutdown()
        server.server_close()
