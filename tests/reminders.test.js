// Prayer reminders: their texts, their days, and what opens when one is tapped
const test = require("node:test");
const assert = require("node:assert");
const { start, USER, reminderId } = require("./app");

let app;
test.before(async () => { app = await start(); });
test.after(() => app.stop());

const openPrayers = page => page.evaluate(() => [...document.querySelectorAll(".prayer.open .prayer-button")]
  .filter(button => button.offsetParent).map(button => button.querySelector("[data-en]").dataset.en));

async function check(page, slot, prayer) {
  await page.waitForTimeout(800);
  if (slot === 3) {
    assert.ok(await page.evaluate(() => document.getElementById("daily-readings-section").classList.contains("dr-open")), "readings");
  } else if (slot === 6) {
    assert.match(await page.innerText("#feastPopupTitle"), /Noeli/);
    assert.ok(await page.locator("#feastModal").isVisible());
  } else {
    assert.deepEqual(await openPrayers(page), [prayer]);
    const place = await page.evaluate(() => {
      const button = [...document.querySelectorAll(".prayer.open .prayer-button")].find(b => b.offsetParent);
      return button.getBoundingClientRect().top - document.querySelector("header").getBoundingClientRect().bottom;
    });
    assert.ok(place >= -2 && place < 400, `the title is below the header (${place})`);
  }
  assert.deepEqual(page.errors, []);
}

const CHRISTMAS = "2026-12-25";
const PRAYERS = { 1: "Morning Prayer", 2: "The Angelus Prayer.", 3: null, 4: "The Angelus Prayer.", 5: "Evening Prayer", 6: null };
for (const slot of [1, 2, 3, 4, 5, 6]) {
  test(`reminder ${slot} opens ${PRAYERS[slot] || (slot === 3 ? "the readings" : "the feast")}`, async () => {
    const id = reminderId(slot, CHRISTMAS), day = CHRISTMAS + "T21:30:00";
    await check(await app.open({ day, tapped: id }), slot, PRAYERS[slot]);   // the app was closed
    const page = await app.open({ day });                                     // the app was open
    await page.click("#settingsBtn");
    await page.evaluate(number => window.tapReminder(number), id);
    await check(page, slot, PRAYERS[slot]);
    assert.equal(await page.locator("#settings.show").count(), 0, "the settings are closed");
  });
}

// Easter Sunday to Pentecost: Queen of Heaven in place of the Angelus
for (const [day, easter] of [["2027-03-27", false], ["2027-03-28", true], ["2027-05-16", true], ["2027-05-17", false]]) {
  test(`${day}: ${easter ? "Queen of Heaven" : "Angelus"}`, async () => {
    const page = await app.open({ day: day + "T05:00:00" });
    const noon = await page.evaluate(id => window.planned.find(n => n.id === id), reminderId(2, day));
    assert.ok(noon.title.startsWith(easter ? "Malkia wa Mbingu (Mchana)" : "Malaika wa Bwana (Mchana)"), noon.title);
    await page.evaluate(id => window.tapReminder(id), reminderId(4, day));
    await check(page, 4, easter ? "Queen of Heaven." : "The Angelus Prayer.");
  });
}

test("the saint reminder comes only on days with a saint or a feast", async () => {
  const page = await app.open({ day: "2026-12-23T05:00:00" });
  const saints = (await page.evaluate(() => window.planned)).filter(n => Math.floor(n.id / 1000000) === 6);
  assert.ok(saints.some(n => /Noeli/.test(n.body)));
  assert.ok(!saints.some(n => /Juma la|Dominika/.test(n.body)), "no plain days");
  assert.ok(!saints.some(n => n.id === reminderId(6, "2026-12-24")));
});

test("a reminder that is switched off is not set, and numbers are not repeated", async () => {
  const page = await app.open({ day: "2026-12-23T05:00:00", person: { ...USER, notifyMidday: "false" } });
  const ids = (await page.evaluate(() => window.planned)).map(n => n.id);
  assert.ok(ids.length > 50);
  assert.ok(!ids.some(id => Math.floor(id / 1000000) === 2));
  assert.equal(new Set(ids).size, ids.length);
});

test("opening the app clears the reminders of earlier days quietly, and keeps today's", async () => {
  const today = "2026-12-26", old = "2026-12-25";
  const delivered = [
    { id: reminderId(1, today), title: "Morning Prayer" }, { id: reminderId(3, today), title: "Masomo" },
    { id: reminderId(5, old), title: "Evening Prayer" }, { id: reminderId(4, old), title: "Angelus (Evening)" },
    { id: reminderId(2, "2026-12-20"), title: "Malaika wa Bwana (Mchana)" }, { id: reminderId(6, old), title: "Sikukuu ya Leo" },
    { id: 7000000, title: "5 missed reminders" }, { id: 101, title: "From an old version" }, { id: 999, title: "Karibu" }];
  const page = await app.open({ day: today + "T12:30:00", delivered });
  assert.deepEqual(await page.evaluate(() => window.delivered.map(n => n.id)), [reminderId(1, today), reminderId(3, today), 999]);
  const planned = await page.evaluate(() => window.planned.map(n => [n.id, n.title]));
  assert.ok(planned.length > 50, "the coming reminders are still set");
  assert.deepEqual(planned.filter(([id, title]) => id >= 7000000 || /missed|zilizopita/.test(title)), [], "no new message");
  await page.evaluate(id => window.tapReminder(id), reminderId(1, today));
  await check(page, 1, "Morning Prayer");
});

// An iPhone vibrates only for a reminder with a sound; Android vibrates by its channel, and a
// sound file it does not know could make it silent
for (const [phone, sound] of [["ios", "vibrate.wav"], ["android", undefined]]) {
  test(`${phone}: every reminder and the welcome message ask for the right alert`, async () => {
    const page = await app.open({ day: "2026-12-26T05:00:00", phone });
    const sounds = await page.evaluate(() => window.planned.map(n => n.sound));
    assert.ok(sounds.length > 40);
    assert.deepEqual([...new Set(sounds)], [sound]);

    const first = await app.open({ person: {}, phone });
    await first.fill("#userNameInput", "Maria");
    await first.click("#saveUserDetailsBtn");
    await first.click("#textSizeDoneBtn");
    await first.waitForFunction(() => window.planned.some(n => n.id === 999));
    assert.equal(await first.evaluate(() => window.planned.find(n => n.id === 999).sound), sound);
  });
}
