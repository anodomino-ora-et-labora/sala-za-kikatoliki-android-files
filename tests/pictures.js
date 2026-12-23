// Takes pictures of the main screens, to look at by eye: npm run pictures
const fs = require("fs");
const path = require("path");
const { start, USER } = require("./app");

(async () => {
  const folder = path.join(__dirname, "pictures");
  fs.mkdirSync(folder, { recursive: true });
  const app = await start();
  await Promise.all([["sw", "false", "16px"], ["en", "true", "16px"], ["sw", "false", "30px"]].map(async ([language, darkMode, fontSize]) => {
    const page = await app.open({ person: { ...USER, language, darkMode, fontSize } });
    const take = async name => { await page.waitForTimeout(400); await page.screenshot({ path: path.join(folder, `${language}-${fontSize}-${name}.png`) }); };
    for (const [name, category] of [["home", "home"], ["basic", "Basic Prayers"], ["special", "Special prayers"], ["saints", "Saints"], ["rosary", "Rosary"]]) {
      await page.evaluate(id => showCategory(id), category);
      await take(name);
    }
    await page.evaluate(() => { showCategory("home"); document.getElementById("settings").classList.add("show"); });
    await take("settings");
    await page.evaluate(() => { document.getElementById("settings").classList.remove("show"); openGuide(); });
    await take("guide");
  }));
  await app.stop();
  console.log("The pictures are in " + folder);
})();
