// The app must run on old web engines (Android 7): see rule 5 in AGENTS.md
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const acorn = require("acorn");
const { WWW } = require("./app");

const TOO_NEW = /\.(matchAll|replaceAll|flatMap|flat|at)\(|Object\.fromEntries|structuredClone/;

for (const file of fs.readdirSync(WWW).filter(name => name.endsWith(".js"))) {
  test(`${file} can be read by old phones`, () => {
    const code = fs.readFileSync(path.join(WWW, file), "utf8");
    acorn.parse(code, { ecmaVersion: 2018 });
    const found = code.match(TOO_NEW);
    assert.ok(!found, `${found && found[0]} is not known by old phones`);
  });
}
