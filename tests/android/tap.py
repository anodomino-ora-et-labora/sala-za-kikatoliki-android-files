"""Taps real prayer reminders on an Android emulator and checks that each opens its prayer.

Run by .github/workflows/android-test.yml. By hand, with an emulator running and the debug
app at app.apk (from the root of the repository):

    pip install websocket-client
    python3 tests/android/tap.py 36        # 36 is the emulator's API level

It ends with an error when a tap fails. Pictures are saved in out/.
"""
import json, os, re, subprocess, sys, time, urllib.request
import websocket
os.makedirs("out", exist_ok=True)
VERSION = re.search(r'"version": "([^"]+)"', open("www/release.js", encoding="utf8").read())[1]
SEEN = "releaseNotesVersion" + VERSION.replace(".", "_") + "Seen"   # its notice is closed
API, P = sys.argv[1], "com.salazakikatoliki.oraetlabora"
def adb(*a, out=False):
    try: r = subprocess.run(["adb", *a], capture_output=True, timeout=90)
    except subprocess.TimeoutExpired: print("timeout", a[:4]); return b""
    return r.stdout
def sh(c): return adb("shell", c).decode("utf8", "ignore").strip()
def shot(n): open(f"out/{API}-{n}.png", "wb").write(adb("exec-out", "screencap", "-p"))
def page(js, tries=20):
    err = ""
    for _ in range(tries):
        try:
            pid = sh(f"pidof {P}").split()[0]
            adb("forward", "tcp:9222", f"localabstract:webview_devtools_remote_{pid}")
            t = json.load(urllib.request.urlopen("http://127.0.0.1:9222/json", timeout=5))[0]
            ws = websocket.create_connection(t["webSocketDebuggerUrl"], timeout=15, suppress_origin=True)
            ws.send(json.dumps({"id": 1, "method": "Runtime.evaluate", "params": {"expression": js, "awaitPromise": True, "returnByValue": True}}))
            while True:
                m = json.loads(ws.recv())
                if m.get("id") == 1: ws.close(); break
            r = m["result"]
            if "exceptionDetails" in r: err = json.dumps(r["exceptionDetails"])[:300]; time.sleep(2); continue
            return r["result"].get("value")
        except Exception as e: err = repr(e)[:200]; time.sleep(2)
    print("page error:", err); return None
bad = []
def ok(n, c):
    if not c: bad.append(n)
    print(("ok   " if c else "FAIL ") + f"[{API}] {n}", flush=True)
STATE = """JSON.stringify({open:[...document.querySelectorAll('.prayer.open .prayer-button')].filter(e=>e.offsetParent).map(e=>e.querySelector('[data-en]').dataset.en),
 readings:document.getElementById('daily-readings-section').classList.contains('dr-open')&&document.getElementById('readings').classList.contains('active'),
 feast:document.getElementById('feastModal').style.display==='flex'?document.getElementById('feastPopupTitle').textContent:''})"""
adb("install", "-g", "app.apk"); time.sleep(2)
sh(f"appops set {P} SCHEDULE_EXACT_ALARM allow")
sh(f"am start -n {P}/.MainActivity"); time.sleep(15)
print("web engine", page("(navigator.userAgent.match(/Chrome\\/[0-9]+/)||[''])[0]"), "| app script runs:", page("typeof showCategory", 3))
shot("0-first")
page(f"localStorage.userName='Maria';localStorage.language='sw';localStorage['{SEEN}']='true';setTimeout(()=>location.reload(),200);1"); time.sleep(8); shot("1-home")
want = {1: ("Sala ya Asubuhi", "Morning Prayer"), 2: ("Malaika wa Bwana (Mchana)", "The Angelus Prayer."), 3: ("Masomo ya Misa", None), 4: ("Malaika wa Bwana (Jioni)", "The Angelus Prayer."), 5: ("Sala ya Jioni", "Evening Prayer"), 6: ("Mtakatifu wa Leo", None)}
for cold in (True, False):
    for slot, (title, prayer) in want.items():
        name = f"{'closed' if cold else 'open'} app, {title}"
        sh(f"am start -n {P}/.MainActivity"); time.sleep(3)
        page(f"""window.__id=0;Capacitor.Plugins.LocalNotifications.removeAllDeliveredNotifications().then(function(){{var c=getPrayerNotificationContent('sw',new Date());var s=PRAYER_SLOTS.find(function(x){{return x.slot==={slot}}});
          var n=prayerNotificationPayload({slot},new Date(),s?c[s.index].title:'Mtakatifu wa Leo',s?c[s.index].body:'Leo');n.schedule={{at:new Date(Date.now()+12000),allowWhileIdle:true}};
          showCategory('home');document.getElementById('feastModal').style.display='none';window.__n=n;return Capacitor.Plugins.LocalNotifications.schedule({{notifications:[n]}})}}).then(function(){{window.__id=window.__n.id}},function(e){{window.__id=String(e)}});1""", 5)
        time.sleep(2); print("   planned", page("window.__id", 3))
        sh("input keyevent KEYCODE_HOME"); time.sleep(2)
        if cold:
            sh(f"am kill {P}"); time.sleep(1); gone = not sh(f"pidof {P}")
            if not gone: print("  (still in memory after am kill)")
        time.sleep(12); sh("cmd statusbar expand-notifications" if int(API) >= 24 else "service call statusbar 1"); time.sleep(3)
        box = None
        for _ in range(9):
            sh("uiautomator dump /sdcard/u.xml"); x = sh("cat /sdcard/u.xml")
            for n in re.findall(r"<node [^>]*>", x):
                if title in re.search(r'text="([^"]*)"', n)[1]: box = list(map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n).groups())); break
            if box: break
            sh("cmd statusbar expand-notifications"); time.sleep(3)
        if slot in (1, 6) and cold: shot(f"2-shade-{slot}")
        if not box: ok(name + ": notification arrived", False); shot(f"missing-{slot}-{cold}"); sh("cmd statusbar collapse"); continue
        sh(f"input tap {(box[0]+box[2])//2} {(box[1]+box[3])//2}"); t0 = time.time()
        while True:   # a slow emulator needs a while to start the app
            time.sleep(2); st = json.loads(page(STATE, 2) or "{}")
            good = st.get("open") == [prayer] if prayer else st.get("readings") if slot == 3 else bool(st.get("feast"))
            if good or time.time() - t0 > 45: break
        time.sleep(2)
        ok(name + " -> " + (prayer or ("readings" if slot == 3 else "saint: " + st.get("feast", ""))), good)
        if not good: print("   ", st)
        if cold: shot(f"3-tapped-{slot}")
print(sh("logcat -d -s AndroidRuntime:E Capacitor/Console:E")[-900:])
print("failed:", len(bad)); sys.exit(1 if bad else 0)
