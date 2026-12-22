#!/bin/bash
# Opens the app on a simulated iPhone and saves pictures of its main pages in out/
set -e
APP=com.salazakikatoliki.oraetlabora
ID=$(xcrun simctl list devices available -j | python3 -c "import json,sys; d=json.load(sys.stdin)['devices']; p=[x for k in sorted(d) if 'iOS' in k for x in d[k] if x['name'].startswith('iPhone')]; q=[x for x in p if 'Pro' in x['name']] or p; print(q[-1]['udid']); print(q[-1]['name'], file=sys.stderr)")
xcrun simctl boot "$ID"
xcrun simctl bootstatus "$ID" -b > /dev/null
xcrun simctl install "$ID" build/sim/Build/Products/Debug-iphonesimulator/App.app
page() {  # name, script to run in the app
  xcrun simctl terminate "$ID" $APP 2>/dev/null || true
  xcrun simctl launch "$ID" $APP -openPage "$2" > /dev/null
  sleep "${3:-12}"
  xcrun simctl io "$ID" screenshot "out/$1.png" > /dev/null 2>&1
}
page 1-why "void 0;(async()=>{const o=[];const say=x=>o.push(x);say(location.href+' | '+document.baseURI);const v=getComputedStyle(document.body).getPropertyValue('--kanga');say('var '+v);const m=(v.match(/url\\(.?([^)]+?).?\\)/)||[])[1];for(const u of ['kanga/advent.svg','/kanga/advent.svg',new URL('kanga/advent.svg',document.styleSheets[0].href).href,'styles.css',m]){try{const r=await fetch(u);say('fetch '+u+' '+r.status+' '+(await r.text()).length)}catch(e){say('fetch '+u+' '+e)}try{say('xhr '+u+' '+await new Promise((a,b)=>{const x=new XMLHttpRequest();x.onload=()=>a(x.status+' '+x.responseText.length);x.onerror=()=>b('error');x.open('GET',u);x.send()}))}catch(e){say('xhr '+u+' '+e)}try{const g=new Image();await new Promise((a,b)=>{g.onload=a;g.onerror=()=>b('error');g.src=u});const c=document.createElement('canvas');c.width=c.height=50;c.getContext('2d').drawImage(g,0,0,50,50);say('img ok '+c.toDataURL().length)}catch(e){say('img '+u+' '+e)}}for(const f of ['700 60px Andika','italic 400 60px Gentium']){try{say(f+' '+(await document.fonts.load(f)).length)}catch(e){say(f+' '+e)}}const d=document.createElement('pre');d.style.cssText='position:fixed;top:60px;left:0;right:0;z-index:9999;background:#fff;color:#000;font:13px monospace;white-space:pre-wrap;word-break:break-all';d.textContent=o.join(String.fromCharCode(10));document.body.append(d)})();0" 24
xcrun simctl spawn "$ID" launchctl list | grep $APP
