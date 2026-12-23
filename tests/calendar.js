// What the app shows on each day: the celebration, the readings and the verse
const { start } = require("./app");

async function days(from, to, www) {
  const app = await start({ www, change: (file, text) => file !== "readings-integration.js" ? text
    : text.replace(/\}\)\(\);?\s*$/, "window.findReadings = drFindLocalReadings; })();") });
  try {
    const page = await app.open();
    return await page.evaluate(([from, to]) => {
      const result = {}, engine = new LiturgicalEngine();
      for (let day = new Date(from, 0, 1); day.getFullYear() <= to; day.setDate(day.getDate() + 1)) {
        const date = new Date(day), key = engine.getFixedFeastKey(date);
        const feast = engine.getPrecedence(date, engine.getAnchors(date.getFullYear()), LIT_FIXED_DATA[key]);
        const readings = findReadings(date) || [];
        const name = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, "0")).join("-");
        result[name] = { feast: feast.name_en, color: feast.color, verse: drVerseOfTheDay(date),
          readings: readings.map(r => ({ title: r.label || r.title, reference: r.reference, text: r.text })) };
      }
      return result;
    }, [from, to]);
  } finally {
    await app.stop();
  }
}

module.exports = days;
