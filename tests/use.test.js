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
