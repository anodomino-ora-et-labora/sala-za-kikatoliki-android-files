// The first setup, the "What's New" notice and the guide: who sees what (6.5 in AGENTS.md)
const test = require("node:test");
const assert = require("node:assert");
const { start, seenKey, VERSION } = require("./app");

const PERSON = { userName: "Maria", language: "sw" };
let version = VERSION, audience = "both", app;

test.before(async () => {
  app = await start({ change: (file, text) => file !== "release.js" ? text
    : text.replace(/"version": "[^"]+"/, `"version": "${version}"`)
      .replace(/"audience": "\w+"/, `"audience": "${audience}"`) });
});
test.after(() => app.stop());

// Closes what opened by itself and says what it was
async function windows(page) {
  const seen = [];
  if (await page.locator("#releaseNotesModal").isVisible()) {
    seen.push("notice");
    assert.ok(!(await page.locator("#releaseNotesModal .release-notes-contact").isVisible()), "no contacts in the notice");
    await page.click("#dismissReleaseNotesBtn");
  }
  await page.waitForTimeout(500);
  if (await page.locator("#guide").count()) {
    seen.push("guide");
    for (let i = 0; i < 3; i++) await page.click(".guide-next");
    assert.equal(await page.locator("#guide .release-notes-contact").count(), 0, "no contacts for present users");
    await page.click(".guide-next");
    assert.equal(await page.locator("#guide").count(), 0, "the guide is removed");
  }
  return seen.join(" + ") || "nothing";
}

async function update(page, to, forWhom = "both") {
  version = to;
  audience = forWhom;
  await page.reload();
  await page.waitForTimeout(800);
  return windows(page);
}

const FROM_OLD = { "4.3, which left no key": {}, "4.0": { releaseNotesVersion4Seen: "true" }, "4.4": { [seenKey("4.4")]: "true" } };
for (const [name, keys] of Object.entries(FROM_OLD)) {
  test(`from ${name}: notice and guide once, later only the notice`, async () => {
    version = "5.0"; audience = "both";
    const page = await app.open({ person: { ...PERSON, ...keys } });
    assert.equal(await windows(page), "notice + guide");
    assert.equal(await update(page, "5.0"), "nothing");
    for (const later of ["5.1", "5.2", "6.0", "10.0"]) assert.equal(await update(page, later), "notice", later);
    assert.deepEqual(page.errors, []);
  });
}

test("from 4.x straight to 5.3: the guide still comes", async () => {
  version = "5.3"; audience = "both";
  const page = await app.open({ person: PERSON });
  assert.equal(await windows(page), "notice + guide");
  assert.equal(await update(page, "5.4"), "notice");
});

test("an update for English users only: no notice in Swahili", async () => {
  version = "5.1"; audience = "en";
  const page = await app.open({ person: PERSON });
  assert.equal(await windows(page), "guide");
  assert.equal(await update(page, "5.1", "en"), "nothing");
});

for (const language of ["sw", "en"]) {
  test(`a new person, ${language}: name, text size, welcome, guide with contacts`, async () => {
    version = VERSION; audience = "both";
    const page = await app.open({ person: {} });
    if (language === "en") await page.evaluate(() => {
      const select = document.getElementById("languageSelectSetup");
      select.value = "en";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    assert.ok(!(await page.locator(".size-step").isVisible()));
    await page.fill("#userNameInput", "Maria");
    await page.click("#saveUserDetailsBtn");
    await page.waitForSelector(".size-step", { state: "visible" });
    assert.equal((await page.evaluate(() => window.planned)).length, 0, "no reminders before the text size");
    await page.locator(".text-sizes button").nth(1).click();
    await page.click("#textSizeDoneBtn");
    await page.waitForSelector("#welcomeModal.show");
    await page.waitForSelector("#guide");
    assert.ok(!(await page.locator("#releaseNotesModal").isVisible()), "no notice for a new person");
    assert.equal(await page.innerText(".guide-next"), language === "en" ? "Continue" : "Endelea");
    for (let i = 0; i < 3; i++) await page.click(".guide-next");
    assert.ok(await page.locator("#guide .release-notes-contact").isVisible(), "contacts");
    await page.click(".guide-next");
    const saved = await page.evaluate(() => [localStorage.userName, localStorage.language, localStorage.fontSize]);
    assert.deepEqual(saved, ["Maria", language, "20px"]);
    assert.equal(await update(page, VERSION), "nothing");
    assert.equal(await update(page, "99.0"), "notice", "the next update shows only the notice");
    assert.deepEqual(page.errors, []);
  });
}

test("the guide opens from the settings, and a tapped reminder closes it", async () => {
  version = VERSION; audience = "both";
  const page = await app.open({ person: { ...PERSON, [seenKey(VERSION)]: "true" } });
  await page.click("#settingsBtn");
  await page.click("#guideBtn");
  await page.waitForSelector("#guide");
  await page.evaluate(() => openReminder(1000000 + Math.floor(Date.now() / 86400000)));
  assert.equal(await page.locator("#guide").count(), 0);
});
