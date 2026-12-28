// Everyday use: language, search, a saint's story, sharing the verse
const test = require("node:test");
const assert = require("node:assert");
const { start, USER } = require("./app");

let app;
test.before(async () => { app = await start(); });
test.after(() => app.stop());

test("the language changes everywhere and is kept", async () => {
  const page = await app.open();
  await page.evaluate(() => changeLanguage("en"));
  assert.equal(await page.innerText('.main-nav [data-category-id="Saints"] span'), "Saints");
  await page.reload();
  await page.waitForTimeout(800);
  assert.equal(await page.innerText('.main-nav [data-category-id="Saints"] span'), "Saints");
});

test("every text has both languages", async () => {
  const page = await app.open();
  const missing = await page.evaluate(() => [...document.querySelectorAll("[data-en], [data-sw]")]
    .filter(e => !(e.dataset.en || "").trim() || !(e.dataset.sw || "").trim()).map(e => e.outerHTML.slice(0, 90)));
  assert.deepEqual(missing, []);
});

test("search finds a saint and shows the story", async () => {
  const page = await app.open({ person: { ...USER, language: "en" } });
  await page.locator("#searchInput").pressSequentially("Bakhita");
  await page.click("#searchResults li");
  assert.match(await page.innerText("#feastPopupStory"), /Schio/);
  await page.click("#closeFeast");
  assert.ok(!(await page.locator("#feastModal").isVisible()));
});

test("the prayers that reminders open are in the page", async () => {
  const page = await app.open();
  const missing = await page.evaluate(() => [...Object.values(REMINDER_PRAYERS), "Queen of Heaven."]
    .filter(name => !document.querySelector(`[id="Basic Prayers"] .prayer-button [data-en="${name}"]`)));
  assert.deepEqual(missing, []);
});

test("fingers cannot zoom the page, and it still scrolls", async () => {
  const page = await app.open({ touch: true });
  await page.evaluate(() => showCategory("Saints"));
  const phone = await page.context().newCDPSession(page);
  const scale = () => page.evaluate(() => visualViewport.scale);
  assert.equal(await scale(), 1);
  await phone.send("Input.synthesizePinchGesture", { x: 190, y: 400, scaleFactor: 3 });
  await page.waitForTimeout(300);
  assert.equal(await scale(), 1, "spreading two fingers");
  await phone.send("Input.synthesizeTapGesture", { x: 20, y: 700, tapCount: 2 });
  await page.waitForTimeout(500);
  assert.equal(await scale(), 1, "tapping twice");
  await phone.send("Input.synthesizeScrollGesture", { x: 190, y: 600, yDistance: -300 });
  await page.waitForTimeout(300);
  assert.ok(await page.evaluate(() => scrollY) > 100, "scrolling");
});

test("holding the verse opens the share window, a tap does not", async () => {
  const page = await app.open();
  const box = await page.locator("#todaysVerse").boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  const opened = () => page.evaluate(() => document.getElementById("shareDialog").open);
  await page.mouse.click(x, y);
  await page.waitForTimeout(700);
  assert.equal(await opened(), false);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(800);
  assert.equal(await opened(), true);
  await page.mouse.up();
  await page.waitForSelector("#shareBtn:not([disabled])");   // the picture is ready
  assert.deepEqual(page.errors, []);
});

test("Masomo in the menu opens the day's readings, and a button jumps to the Gospel", async () => {
  const page = await app.open({ day: "2026-12-28" });
  await page.click('.main-nav [data-category-id="readings"]');
  await page.click(".dr-jump button:last-child");
  const gap = await page.evaluate(() => {
    const gospel = [...document.querySelectorAll(".dr-reading-block")].pop();
    return gospel.getBoundingClientRect().top - document.querySelector("header").getBoundingClientRect().bottom;
  });
  assert.ok(gap >= 0 && gap < 100, "gap " + gap);
  assert.deepEqual(page.errors, []);
});

test("Sala in the menu holds both Muhimu and Maalumu", async () => {
  const page = await app.open();
  await page.click('.main-nav [data-category-id="Basic Prayers"]');
  await page.click('[id="Basic Prayers"] [data-prayers="Special prayers"]');
  assert.ok(await page.locator('[id="Special prayers"]').isVisible());
  assert.ok(await page.locator('.main-nav [data-category-id="Basic Prayers"].active').isVisible(), "Sala stays marked");
  await page.click('[id="Special prayers"] [data-prayers="Basic Prayers"]');
  assert.ok(await page.locator('[id="Basic Prayers"]').isVisible());
  assert.deepEqual(page.errors, []);
});
