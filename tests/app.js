// Opens the app in a browser for the tests: its own small web server, a pretend phone,
// a chosen day, and a chosen person.
const http = require("http");
const fs = require("fs");
const path = require("path");
const playwright = require("playwright");

const WWW = path.resolve(__dirname, "..", "www");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2" };

// The version in www/release.js, and the key which says that its notice was closed
const VERSION = fs.readFileSync(path.join(WWW, "release.js"), "utf8").match(/"version": "([^"]+)"/)[1];
const seenKey = version => "releaseNotesVersion" + version.replace(/\./g, "_") + "Seen";

// Somebody who already uses this version
const USER = { userName: "Maria", language: "sw", [seenKey(VERSION)]: "true" };

// change(file, text) may alter a file before the page gets it, such as the version number
async function start({ www = WWW, change = (file, text) => text } = {}) {
  const server = http.createServer((request, response) => {
    const file = decodeURIComponent(request.url.split("?")[0]).slice(1);
    fs.readFile(path.join(www, file), (error, data) => {
      if (error) { response.writeHead(404); return response.end(); }
      const type = TYPES[path.extname(file)] || "application/octet-stream";
      response.writeHead(200, { "content-type": type });
      response.end(/\.(js|css|html)$/.test(file) ? change(file, data.toString()) : data);
    });
  });
  await new Promise(done => server.listen(0, done));
  const address = `http://localhost:${server.address().port}/`;
  // BROWSER=webkit uses the engine of Safari, the nearest thing to an iPhone without a Mac
  const browser = await playwright[process.env.BROWSER || "chromium"].launch();

  // A new phone with this person's settings. `errors` collects mistakes of the page.
  async function open({ person = USER, day, width = 390, height = 844, tapped, delivered = [], touch = false, phone = "android" } = {}) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.errors = [];
    page.on("pageerror", error => page.errors.push(error.message));
    await page.route(/^https:/, route => route.abort());   // no internet
    if (day) await page.clock.setFixedTime(new Date(day.includes("T") ? day : day + "T09:00:00"));

    // The settings are written once, so that what the app saves later is kept
    await page.route("**/empty", route => route.fulfill({ contentType: "text/html", body: "" }));
    await page.goto(address + "empty");
    await page.evaluate(saved => Object.assign(localStorage, saved), person);

    // The parts of the phone that the page talks to. `planned` holds the reminders it sets.
    await page.addInitScript(([id, list, phone]) => {
      window.planned = [];
      window.delivered = list.slice();   // reminders lying in the notification list
      window.tapReminder = null;
      const none = async () => ({ notifications: [] });
      const LocalNotifications = {
        checkPermissions: async () => ({ display: "granted" }),
        requestPermissions: async () => ({ display: "granted" }),
        checkExactNotificationSetting: async () => ({ exact_alarm: "granted" }),
        createChannel: async () => {}, cancel: async () => {},
        getPending: none,
        getDeliveredNotifications: async () => ({ notifications: window.delivered.slice() }),
        removeDeliveredNotifications: async options => {
          const gone = options.notifications.map(n => n.id);
          window.delivered = window.delivered.filter(n => !gone.includes(n.id));
        },
        schedule: async options => { window.planned.push(...options.notifications); },
        addListener: (name, listener) => {
          window.tapReminder = tapped => listener({ actionId: "tap", notification: { id: tapped } });
          if (id) window.tapReminder(id);   // the reminder which started the app
          return { remove() {} };
        }
      };
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => phone,
        Plugins: { LocalNotifications } };
    }, [tapped, delivered, phone]);

    await page.goto(address + "index.html");
    await page.waitForTimeout(800);
    return page;
  }

  return { open, stop: async () => { await browser.close(); server.close(); } };
}

// The number of a reminder: see 6.6 in AGENTS.md
function reminderId(slot, day) {
  const [year, month, date] = day.split("-").map(Number);
  return slot * 1000000 + Math.floor(Date.UTC(year, month - 1, date) / 86400000);
}

// Things that stick out of the screen at the side. Runs inside the page.
function tooWide() {
  const found = [];
  document.querySelectorAll("body *").forEach(element => {
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height || element.closest("svg")) return;
    if (getComputedStyle(element).visibility !== "visible") return;
    if (box.right > innerWidth + 1.5 || box.left < -1.5) found.push(element.id || element.className || element.tagName);
  });
  return [...new Set(found)].slice(0, 5);
}

module.exports = { WWW, VERSION, USER, seenKey, start, reminderId, tooWide };
