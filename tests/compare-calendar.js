// Shows every day whose celebration, readings or verse differ from another branch.
// Use it after a change in the calendar or the readings:
//   npm run compare                 compares with main, 2026 to 2030
//   npm run compare -- main 2026 2035
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const days = require("./calendar");

(async () => {
  const [branch = "main", from = "2026", to = "2030"] = process.argv.slice(2);
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "sala-"));
  const archive = path.join(folder, "www.tar");
  execFileSync("git", ["archive", "-o", archive, branch, "www"], { cwd: path.join(__dirname, "..") });
  execFileSync("tar", ["-xf", archive, "-C", folder]);
  const [before, now] = await Promise.all([days(+from, +to, path.join(folder, "www")), days(+from, +to)]);
  fs.rmSync(folder, { recursive: true });

  const line = day => `${day.feast} | ${day.readings.map(r => r.reference).join("; ")} | ${day.verse && day.verse.ref_sw}`;
  let changed = 0;
  for (const name of Object.keys(now)) {
    if (JSON.stringify(before[name]) === JSON.stringify(now[name])) continue;
    changed++;
    const [a, b] = [line(before[name]), line(now[name])];
    console.log(name + (a === b ? "\n  same places, but the text changed: " + b : `\n  ${branch}: ${a}\n  now:  ${b}`));
  }
  console.log(`${changed} of ${Object.keys(now).length} days differ from ${branch}.`);
})();
