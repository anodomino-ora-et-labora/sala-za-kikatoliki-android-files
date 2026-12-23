// The New Year wish: all of January in the welcome window and the notice, and 1 to 7 January
// on the home page, every year
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { start, USER, WWW } = require("./app");

let app;
test.before(async () => { app = await start(); });
test.after(() => app.stop());

const NAME = { userName: "Maria", language: "sw" };   // has the app, but not this version

for (const [day, language, wish] of [
  ["2026-12-31", "sw", null], ["2027-01-01", "sw", "Heri ya Mwaka Mpya 2027, Maria!"],
  ["2027-01-31", "en", "Happy New Year 2027, Maria!"], ["2027-02-01", "sw", null],
  ["2028-01-15", "sw", "Heri ya Mwaka Mpya 2028, Maria!"]]) {
  test(`update opened on ${day}, ${language}: ${wish || "no wish"}`, async () => {
    const page = await app.open({ day, person: { ...NAME, language } });
    const found = page.locator("#releaseNotesModal .new-year");
    if (!wish) return assert.equal(await found.count(), 0);
    assert.equal(await page.innerText(".new-year strong"), wish);
    await page.click("#dismissReleaseNotesBtn");
    await page.waitForSelector("#guide");   // the guide still follows for people from 4.x
    await page.click(".guide-skip");
    await page.reload();
    await page.waitForTimeout(800);
    assert.ok(!(await page.locator("#releaseNotesModal").isVisible()), "only once");
    assert.deepEqual(page.errors, []);
  });
}

for (const [day, waits] of [["2027-01-20", true], ["2027-02-20", false]]) {
  test(`new person on ${day}: the welcome window ${waits ? "has the wish and waits for Sawa" : "closes by itself"}`, async () => {
    const page = await app.open({ day, person: {}, width: 320, height: 480 });
    await page.fill("#userNameInput", "Maria");
    await page.click("#saveUserDetailsBtn");
    await page.waitForSelector(".size-step", { state: "visible" });
    await page.locator(".text-sizes button").nth(2).click();   // the largest text
    await page.click("#textSizeDoneBtn");
    await page.waitForSelector("#welcomeModal.show");
    assert.equal(await page.locator("#welcomeModal .new-year").count(), waits ? 1 : 0);
    if (waits) {
      await page.waitForTimeout(5000);
      assert.ok(await page.locator("#welcomeModal").isVisible(), "still open");
      assert.equal(await page.locator("#guide").count(), 0);
      await page.click("#closeWelcomeBtn");
    }
    await page.waitForSelector("#guide");
    assert.ok(!(await page.locator("#welcomeModal").isVisible()));
    assert.deepEqual(page.errors, []);
  });
}

for (const [day, greeting] of [["2026-12-31", "Heri ya Noeli, Maria!"], ["2027-01-01", "Heri ya Mwaka Mpya, Maria!"],
  ["2027-01-07", "Heri ya Mwaka Mpya, Maria!"], ["2027-01-08", "Karibu, Maria!"]]) {
  test(`home page on ${day}: ${greeting}`, async () => {
    const page = await app.open({ day });
    assert.equal(await page.innerText("#personalizedGreeting"), greeting);
  });
}

test("the Swahili blessing is word for word in the reading of 1 January", () => {
  const blessing = fs.readFileSync(path.join(WWW, "script.js"), "utf8").match(/"(Bwana akubarikie[^"]+)"/)[1];
  assert.ok(fs.readFileSync(path.join(WWW, "readings.js"), "utf8").includes(blessing));
});

for (const [width, height, fontSize, day] of [[320, 480, "30px", "2027-01-08"], [375, 667, "16px", "2027-01-08"],
  [390, 844, "26px", "2027-01-08"], [320, 480, "30px", "2026-12-23"]]) {
  test(`notice on ${day}, ${width}x${height}, text ${fontSize}: Sawa is in sight and all the text can be read`, async () => {
    const page = await app.open({ day, width, height, person: { ...NAME, userName: "Maria Magdalena wa Kilimanjaro", fontSize } });
    const place = await page.evaluate(() => {
      const card = document.querySelector("#releaseNotesModal .modal-content").getBoundingClientRect();
      const button = document.getElementById("dismissReleaseNotesBtn"), box = button.getBoundingClientRect();
      const body = document.querySelector(".notice-body");
      const result = {
        button: box.bottom <= Math.min(card.bottom, innerHeight) &&
          button.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)),
        wide: body.scrollWidth > body.clientWidth, room: body.clientHeight
      };
      body.scrollTop = body.scrollHeight;
      result.end = document.querySelector(".release-notes-blessing").getBoundingClientRect().bottom <= box.top + 1;
      return result;
    });
    assert.ok(place.button, "Sawa in sight");
    assert.ok(!place.wide, "nothing is cut at the side");
    assert.ok(place.end, "the end of the text can be reached");
    assert.ok(place.room > 150, "room to read: " + place.room);
  });
}
