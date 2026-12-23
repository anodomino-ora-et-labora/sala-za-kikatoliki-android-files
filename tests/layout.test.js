// Nothing may be cut or out of reach, on small screens and with the largest text
const test = require("node:test");
const assert = require("node:assert");
const { start, USER, tooWide } = require("./app");

let app;
test.before(async () => { app = await start(); });
test.after(() => app.stop());

const PLACES = {
  "home": () => showCategory("home"),
  "readings": () => window.dispatchEvent(new Event("open-daily-readings")),
  "a prayer": () => openReminder(1000000 + Math.floor(Date.now() / 86400000)),
  "special prayers": () => showCategory("Special prayers"),
  "saints": () => showCategory("Saints"),
  "rosary": () => showCategory("Rosary"),
  "a saint's story": () => openFeastOf(new Date(2026, 11, 25)),
  "settings": () => {
    document.getElementById("feastModal").style.display = "none";
    document.getElementById("settings").classList.add("show");
  },
  "reminder settings": () => document.getElementById("notificationSettingsBtn").click()
};

for (const [width, height, fontSize, language] of [
  [320, 480, "30px", "sw"], [320, 568, "30px", "en"], [360, 640, "16px", "sw"],
  [390, 844, "26px", "en"], [800, 1100, "16px", "sw"]]) {
  test(`${width}x${height}, text ${fontSize}, ${language}: nothing is wider than the screen`, async () => {
    const page = await app.open({ width, height, person: { ...USER, fontSize, language } });
    for (const [name, go] of Object.entries(PLACES)) {
      await page.evaluate(go);
      await page.waitForTimeout(350);
      assert.deepEqual(await page.evaluate(tooWide), [], name);
    }
    assert.deepEqual(page.errors, []);
  });
}

test("guide with the largest text on a very small phone: the button is always in reach", async () => {
  const page = await app.open({ width: 320, height: 480, person: { ...USER, fontSize: "30px" } });
  await page.evaluate(() => openGuide(true));
  for (let i = 0; i < 4; i++) {
    await page.waitForSelector(".guide-next");
    const reachable = await page.evaluate(() => {
      const button = document.querySelector(".guide-next"), box = button.getBoundingClientRect();
      return box.bottom <= innerHeight && button.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
    });
    assert.ok(reachable, "page " + (i + 1));
    await page.click(".guide-next");
  }
});

for (const theme of ["ordinary", "advent", "lent", "Christmas", "easter", "red"]) {
  test(`${theme}: text is easy to read, light and dark`, async () => {
    const page = await app.open();
    for (const mode of ["light", "dark"]) {
      const weak = await page.evaluate(name => {
        document.body.className = name;
        const style = getComputedStyle(document.body), color = key => style.getPropertyValue("--" + key).trim();
        const light = hex => [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255)
          .map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))
          .reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0);
        const contrast = (a, b) => { const [x, y] = [light(color(a)), light(color(b))]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        return [["ink", "bg"], ["ink", "tint"], ["muted", "bg"], ["muted", "tint"], ["accent", "bg"], ["accent", "tint"], ["on-strong", "strong"]]
          .map(pair => [pair.join(" on "), contrast(...pair)]).filter(([, value]) => !(value >= 4.5));
      }, `${theme}-${mode}`);
      assert.deepEqual(weak, [], mode);
    }
  });
}
