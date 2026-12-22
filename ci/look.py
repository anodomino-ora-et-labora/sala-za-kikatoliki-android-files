import re, subprocess, sys, time
def adb(*a, out=False):
    r = subprocess.run(["adb", *a], capture_output=True, timeout=90); return r.stdout if out else None
def ui():
    adb("shell", "uiautomator", "dump", "/sdcard/u.xml"); return adb("shell", "cat", "/sdcard/u.xml", out=True).decode("utf8", "ignore")
def find(words, tries=6):
    for _ in range(tries):
        for n in re.findall(r"<node [^>]*>", ui()):
            t = re.search(r'text="([^"]*)"', n)[1] + "|" + re.search(r'content-desc="([^"]*)"', n)[1]
            if words in t:
                x = list(map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n).groups()))
                if x[3] > x[1]: return x
        time.sleep(2)
    print("NOT FOUND", words); return None
def tap(words):
    b = find(words)
    if b: adb("shell", "input", "tap", str((b[0]+b[2])//2), str((b[1]+b[3])//2)); time.sleep(1.5)
    return b
def shot(n): open(f"out/{sys.argv[1]}-{n}.png", "wb").write(adb("exec-out", "screencap", "-p", out=True)); print("shot", n)
P = "com.salazakikatoliki.oraetlabora"
adb("shell", "cmd", "overlay", "enable", "com.android.internal.systemui.navbar.threebutton")
adb("install", "-g", "android/app/build/outputs/apk/debug/app-debug.apk"); time.sleep(3)
adb("shell", "am", "start", "-n", P + "/.MainActivity"); time.sleep(20); shot("1-setup")
from PIL import Image
def tapxy(x, y, w=2): adb("shell", "input", "tap", str(x), str(y)); time.sleep(w)
def button(name):   # the wide purple button nearest the bottom of the last picture
    im = Image.open(f"out/{sys.argv[1]}-{name}.png").convert("RGB"); W, H = im.size; rows = []
    for y in range(0, H, 4):
        px = [im.getpixel((x, y)) for x in range(W//6, W*5//6, 20)]
        if sum(abs(r-142) < 14 and abs(g-68) < 14 and abs(b-173) < 14 for r, g, b in px) > len(px) * .75: rows.append(y)
    if not rows: print("no button in", name); return None
    e = rows[-1]; b = e
    while b - 4 in rows: b -= 4
    print("button in", name, b, e, "of", H); return (W//2, (b+e)//2)
def keys(): return b"mInputShown=true" in adb("shell", "dumpsys", "input_method", out=True)
b = button("1-setup")
rec = subprocess.Popen(["adb", "shell", "screenrecord", "--time-limit", "40", "/sdcard/k.mp4"]); time.sleep(3)
tapxy(540, b[1] - 170, 5); print("keyboard open:", keys()); shot("2-typing")
adb("shell", "input", "keyevent", "4"); time.sleep(3); print("closed:", not keys()); shot("2c-closed")
tapxy(540, b[1] - 170, 4); adb("shell", "input", "text", "Anna"); time.sleep(2); shot("2b-typed"); b = button("2b-typed")
if b: tapxy(*b, 3)
shot("3-saved"); time.sleep(6); shot("4-home")
rec.wait(); adb("pull", "/sdcard/k.mp4", f"out/{sys.argv[1]}-video.mp4")
print(adb("logcat", "-d", "-s", "AndroidRuntime:E", "Capacitor/Console:E", out=True).decode()[-1500:])
