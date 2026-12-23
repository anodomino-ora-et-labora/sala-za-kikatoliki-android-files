// The calendar and the Mass readings
const test = require("node:test");
const assert = require("node:assert");
const days = require("./calendar");

let year;
test.before(async () => { year = await days(2026, 2030); });

test("every day from 2026 to 2030 has readings, a Gospel and a verse", () => {
  const bad = Object.keys(year).filter(day => {
    const { readings, verse } = year[day];
    return readings.length < 3 || readings.some(r => !r.text || !r.reference) ||
      !readings.some(r => /Injili/.test(r.title)) || !verse || !verse.sw || !verse.en || !verse.ref_sw || !verse.ref_en;
  });
  assert.deepEqual(bad, []);
});

test("the Swahili verse is word for word in the readings of its day", () => {
  const plain = text => text.toLowerCase().replace(/['’‘]/g, "").replace(/kristu/g, "kristo").replace(/[^a-z]+/g, " ").trim();
  // Palm Sunday and Easter take theirs from the Gospel of the procession and of the Vigil
  const other = /Palm Sunday|Easter Sunday/;
  const bad = Object.keys(year).filter(day => !other.test(year[day].feast) &&
    !year[day].readings.some(r => plain(r.text).includes(plain(year[day].verse.sw))));
  assert.deepEqual(bad, []);
});

// Days which are easy to get wrong
const KNOWN = {
  "2026-02-18": ["Ash Wednesday", /^Mt 6:1/],
  "2026-04-05": ["Easter Sunday", /^Yn 20:1/],
  "2026-05-24": ["Pentecost", /^Yn 20:19/],
  "2026-08-15": ["Assumption", /^Lk 1:39/],
  "2026-11-29": ["1st Sunday of Advent", /^Mk 13:33/],
  "2026-12-25": ["Christmas", /./],
  "2027-01-03": ["Epiphany", /^Mt 2:1/]
};
for (const [day, [feast, gospel]] of Object.entries(KNOWN)) {
  test(`${day} is ${feast}`, () => {
    assert.ok(year[day].feast.includes(feast), year[day].feast);
    assert.match(year[day].readings.find(r => /Injili/.test(r.title)).reference.replace(/: /g, ":"), gospel);
  });
}
