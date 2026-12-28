# AGENTS.md: how this app is built, and how an AI should change it

Read this file before you change anything. It explains what the app is, how it went from
version 4 to version 5, where everything lives, which rules may not be broken, and the steps
for each usual kind of change.

If this file and the code disagree, trust the code, then correct this file in the same change.
`UPDATE_GUIDE.md` is still good for setting up a computer (Node, Java, Android SDK), but it was
written for version 1, so its version numbers and file list are old.

Contents: 1 The app · 2 Working with the owner · 3 Rules · 4 History · 5 Files ·
6 How it works · 7 Recipes · 8 Testing · 9 Releasing · 10 iPhone · 11 Mistakes to avoid ·
12 Open points · 13 Checklist

---

## 1. The app

**Sala za Kikatoliki** is a Catholic prayer app in Swahili and English: prayers, the day's Mass
readings, the liturgical calendar, saints, novenas, the rosary and prayer reminders.

- Owner: Anollian Mushi, AnoDomino Company.
- Android: on Google Play, app ID `com.salazakikatoliki.oraetlabora`.
- iPhone: the same web files in a separate repository, `sala-za-kikatoliki-ios-files`.
- Made with plain HTML, CSS and JavaScript inside Capacitor 8. There is no framework, no
  bundler, no TypeScript and no build step: the files in `www/` are the app.
- It works offline. Only the English Mass readings are downloaded.
- It has no server, no accounts, no analytics and no advertising. The name and settings stay
  on the phone, in `localStorage`.
- Many users have **low sight**, small phones or old phones. Large text, clear words and big
  buttons matter more than decoration.

## 2. Working with the owner

- **Consult first.** Build what was asked. If you have an idea of your own, describe it and wait
  for a yes. Mention choices you had to make on the way.
- **Use plain words** and short answers. Say what changed for the people who use the app.
- **Be honest about testing.** Say what was tested and where (browser, simulator, emulator, real
  phone), and what was not. "Tested in a browser" is not "tested on a phone".
- **Show visual changes** in screenshots, at most four in one picture.
- **New work goes on its own branch** with a plain name (`user-guide`, `app-redesign`).
  Merge into `main` only when the owner says so. Open a pull request only when asked.
- **Commits are the owner's**: author `anollian-mushi`, a short plain message about what changed
  for the app. No co-author line, no AI name and no session link in commits, branches or files.
- Never print, copy or commit passwords. The signing key `sala-za-kikatoliki-key` is in the
  repository; its password is not, and must not be.

## 3. Rules that may not be broken

1. **Never write, translate or improve a prayer or Scripture text yourself.** Copy a published
   text from a trusted Catholic source, word for word, and record the source in `docs/`. If no
   published text exists in one language, say so and ask. Clear typing slips may be corrected.
2. **Catholic teaching and the Church's calendar decide**, not what looks good. When a rule is
   not clear, find an official source and tell the owner.
3. **Both languages, always.** Every visible text needs Swahili and English. Buttons and labels
   may be written by you; prayers may not (rule 1).
4. **`www/` must be identical in the Android and iPhone repositories.** Use `IS_IOS` in
   JavaScript, or `@supports (-webkit-touch-callout: none)` in CSS, for iPhone differences.
   Never keep two versions of a file.
5. **Old phones must work.** The app supports Android 7.0 (`minSdk 24`), and web engines as old
   as Chrome 69 were tested. In `www/*.js` do not use `?.`, `??`, `matchAll`, `replaceAll`,
   `Object.fromEntries`, `flatMap`, `structuredClone` or `.at()`. In CSS, put a plain value
   before every `min()`, `max()` or `clamp()`, and do not use `inset`. Old engines ignore `gap`
   in flex rows, so use a margin where touching items would look broken.
6. **Nothing may break at the largest text** (30) on a small screen (320 x 480). Buttons stay
   in reach, and words are not cut.
7. **Do not lose what people have saved.** Never rename or reuse a `localStorage` key without
   moving the old value. People update over the old app; they do not reinstall.
8. **Keep it small and offline.** No new library, web font, picture or download without asking.
   `www/` is about 5 MB, most of it the readings.
9. **Privacy.** Nothing about the user leaves the phone.
10. **Never edit** `android/app/src/main/assets/public/`. It is a copy of `www/` and is replaced
    by every `npx cap copy android`. `old/` and `final/` are old copies; do not edit or copy
    from them.
11. **Respect websites.** Do not fetch pages from sites that refuse automated readers. Vatican
    News, Universalis and bible.usccb.org did. Use another source, or ask the owner to send it.

## 4. How the app was upgraded

| Version | Code | What it was |
|---|---|---|
| 1.0 to 3.0 | 1 to 3 | First versions |
| 4.0 to 4.3 | 4, 41 to 43 | Prayers, readings, novenas, reminders. A 4.x version is the one on Google Play before 5.0 |
| 4.4 | 44 | English novenas, the "What's New" notice and `npm run release`. Not known to have been published |
| **5.0** | 50 | The large upgrade below |

5.1 and 5.2 were only numbers on test copies of the iPhone app. They were never released, so
the next real update after 5.0 may use 5.1.

### What version 5.0 changed

**Design**
- The home screen looks like a **kanga**: a border, the Church's day in the middle and a verse as
  its saying. The colour follows the season, in light and dark.
- 23 pictures for the great feasts, drawn for the app (`www/scenes`, rules in `docs/feast-scenes.md`).
- Menu at the bottom with icons, settings in a panel, fonts included in the app: Andika for the
  interface and Gentium Book Plus for prayers and readings.
- The page goes behind the clock and the phone's buttons and keeps its text clear of them.

**Mass readings**
- A user reported wrong readings. In 4.3 about 80 days of 2026 were wrong: saints replaced
  Sundays, and Advent was out of step. The calendar rules were corrected, missing days added,
  and every day of 2024 to 2030 compared with the lectionary tables on catholic-resources.org.
- Swahili offers **Asubuhi / Mkesha** on the eve of a feast that has a Vigil Mass. English shows
  one set a day, as the owner asked. Details: `docs/readings-calendar.md`.
- Every day has a **verse of the day**, taken from that day's readings, which can be shared as a
  picture: press and hold it, or tap the share sign.

**Prayers and saints**
- New prayers, among them the Way of the Cross (`docs/prayer-sources-v5.md`).
- Longer stories of the saints (`docs/saints.md`).

**Reminders**
- Tapping a reminder opens its prayer, the readings or the saint.
- The saint reminder comes only on days with a saint or a feast.
- From Easter Sunday to Pentecost, the Queen of Heaven takes the place of the Angelus.
- Names: Sala ya Asubuhi, Malaika wa Bwana (Mchana), Masomo ya Misa, Malaika wa Bwana (Jioni),
  Sala ya Jioni.

**Reading comfort**
- The first setup asks for the text size, between the name and the question about notifications.
- Text up to 30, larger words in the bottom menu, a sample line under the slider.

**Guide**
- Four short pages about the new design (`www/guide.js`). Who sees it is in section 6.5.

**iPhone**
- The same app now also runs on iPhone (section 10).

## 5. Where everything is

| Path | What it holds |
|---|---|
| `www/index.html` | The page: header, prayers (inside the HTML), settings, all dialogs |
| `www/styles.css` | All styles. A list of its parts is at the top; season colours are part 2 |
| `www/script.js` | The app. Its parts are below |
| `www/readings.js` | Swahili readings and the verse for each day (3.4 MB; change it with a script) |
| `www/readings-integration.js` | Finds and shows the readings of a date; downloads the English ones |
| `www/novenas.js`, `novenas-en.js` | Novenas in Swahili and in English, joined by `id` |
| `www/saints.js` | Longer stories: `"month-day": [English, Swahili]` |
| `www/share-verse.js` | Draws the verse picture, shares it and saves it |
| `www/release.js` | The "What's New" notice: version, who sees it, points |
| `www/guide.js` | The guide. Loaded only when it is opened |
| `www/kanga/`, `scenes/`, `fonts/` | Borders, feast pictures, fonts |
| `android/app/build.gradle` | `versionCode` and `versionName "Toleo la X"` |
| `android/variables.gradle` | Android versions: minimum 24, target 36 |
| `android/app/src/main/java/...` | `MainActivity`, `ScreenEdgesPlugin` (room for the bars), `VerseImagePlugin` (share and save) |
| `scripts/` | `release.js` (new version), `setup.js` (computer setup and build), `gradle.js` |
| `tests/` | Tests, and how to run them (`tests/README.md`) |
| `docs/` | Sources and decisions. Update them together with the content |
| `index.html` (at the root) | The public privacy page, not the app |

Parts of `www/script.js` (search for `PART`):

| Part | Contents |
|---|---|
| 1 | `LIT_CONFIG` and `LiturgicalEngine`: Easter, seasons, moved feasts, which feast wins |
| 2 | `LIT_FIXED_DATA`: feasts and saints with a date, key `"month-day"` |
| 3 | Verses by theme, rosary mysteries |
| 4 | Interface: themes, feast pictures, language, menu, text size, search |
| 5 | Verse and rosary functions |
| 6 | The day's name and colour on the kanga |
| 6.5 | Reminders |
| 7 | Start of the app: settings, first setup, notice, guide, buttons |

## 6. How it works

### 6.1 Languages
Text in the HTML has both languages, and `updateLanguage(lang)` puts in the right one:

```html
<span data-en="Settings" data-sw="Mipangilio">Mipangilio</span>
```

Text made in JavaScript reads `localStorage.getItem("language")`, which is `"sw"` or `"en"`.

### 6.2 Prayers
Prayers are written in `index.html`, inside the section of their category (`Basic Prayers`,
`Special prayers`, `Saints`, `Rosary`):

```html
<article class="prayer">
  <button class="prayer-button">
    <span data-en="English title" data-sw="Swahili title">English title</span>
    <span class="toggle-icon">▼</span>
  </button>
  <div class="content">
    <p class="break" data-en="English text" data-sw="Swahili text">Swahili text</p>
  </div>
</article>
```

With class `break`, line breaks are kept, and `prayerHtml()` marks headings, stations and
"V." / "R." by itself. Search finds prayers by their titles.

Reminders find their prayers by the **English title** (`REMINDER_PRAYERS` in `script.js`):
`Morning Prayer`, `The Angelus Prayer.`, `Queen of Heaven.` and `Evening Prayer`. If you change
one of these titles, even its full stop, change it there too.

### 6.3 Calendar and readings
- `new LiturgicalEngine().getPrecedence(date, anchors, fixedFeast)` says what is celebrated.
  Pass all three: `getAnchors(year)` and `LIT_FIXED_DATA[getFixedFeastKey(date)]`.
- Epiphany, Ascension and Corpus Christi are kept on Sunday (`LIT_CONFIG`).
- `LITURGICAL_DATA` in `readings.js` has three parts: `temporal_cycle` (season, week, weekday),
  `sanctoral_cycle` (month, day) and `vigils`. Sundays have years `A`, `B`, `C`; ordinary
  weekdays have `I` and `II`.
- The readings have their own page, `#readings`, opened from **Masomo** in the bottom menu. The
  buttons above the first reading jump to each one.
- The menu has five places. **Sala** holds both `Basic Prayers` and `Special prayers`, with a
  switch (`.prayers-tab`) at the top of each.
- One day looks like this:

```js
{ readings: [{ title, reference, text }],      // "Somo la 1", "Wimbo wa Katikati", "Injili" ...
  url,                                          // page the text came from
  title,
  verse: { sw, ref_sw, en, ref_en } }           // verse of the day
```

- A saint's day is in `sanctoral_cycle` only when it has readings of its own.
- English comes from evangelizo.org and is kept on the phone. Without internet, the Swahili
  readings are shown with a notice.

### 6.4 Colours and feast pictures
- The body has a class such as `advent-light` or `red-dark`. Colours are CSS variables
  (`--cloth`, `--strong`, `--accent`, `--bg`, `--ink` ...). Use them; do not write colours in rules.
- `FEAST_SCENES` in `script.js` joins a feast to its picture in `www/scenes`.
- Icons are drawn inside the HTML: `<svg class="ico" viewBox="0 0 24 24">`.

### 6.5 First setup, notice and guide

| Who | What they see |
|---|---|
| New person | Name and language, text size, permission for notifications, welcome, **guide with contacts** |
| Comes from 4.x or older, to any later version | "What's New", then **the guide, once** |
| Has used 5.0 or later | "What's New" of the new version, **no guide** |
| Anyone | Settings → "Jinsi ya kutumia app" opens the guide again |

How it is decided:
- Closing the notice, or finishing the first setup, saves `releaseNotesVersion5_0Seen` (with the
  number of that version).
- `cameFromOldDesign` in `script.js` is true only when the phone has **no such key from version 5
  or later**. So 5.0 to 5.1, 5.2 or 6.0 shows the notice alone, and a person who goes straight
  from 4.3 to 5.3 still gets the guide.
- Do not add a flag to bring the guide back. If a later design needs a new guide, ask the owner,
  then raise the number in that rule.
- The guide's contacts (WhatsApp and email) appear only in the first setup: `openGuide(true)`.
  The notice never shows them. "Kuhusu app hii" shows them only when `installType` is `new`.

**New Year.** The phone's own date decides, so it comes back every year without an update.
- All of January: `newYearWish()` in `script.js` puts a wish with the year, the name and the blessing
  of Numbers 6:24-26 at the top of "What's New" and in the welcome window of new people. In January
  that window waits for Sawa; in other months it closes after 3 seconds.
- 1 to 7 January: the greeting on the home page. 25 to 31 December has the Christmas greeting.
- The Swahili is from the first reading of 1 January in `readings.js`, the English from the
  Douay-Rheims Bible.

### 6.6 Reminders

| Slot | Time | Setting | Opens |
|---|---|---|---|
| 1 | 6:00 | `notifyMorning` | Morning Prayer |
| 3 | 7:00 | `notifyReadings` | Mass readings |
| 6 | 8:00 | `notifySaints` | Saint or feast, only when there is one |
| 2 | 12:00 | `notifyMidday` | Angelus / Queen of Heaven |
| 4 | 18:00 | `notifyEvening` | Angelus / Queen of Heaven |
| 5 | 21:00 | `notifyNight` | Evening Prayer |

- The number of a reminder is `slot * 1000000 + days since 1970`. `openReminder(id)` reads it.
  **Do not change this rule**: reminders set by an older version must still open.
- They are set one by one for 14 days ahead (10 on iPhone, which allows only 64) and renewed when
  the app is opened. Repeating alarms were late on sleeping phones, so they are not used.
- Vibration: Android vibrates by the settings of the channel. An iPhone vibrates only when the reminder
  has a sound, so there it gets `vibrate.wav`, a silent file in the iPhone project. Without that file
  an iPhone plays its usual tone. The owner asked for vibration only.
- When the app opens, reminders of earlier days that nobody tapped are removed from the phone's list
  quietly; today's stay (`clearOldReminders`). Older versions sent "5 missed reminders" instead. The
  owner asked to remove that message; do not bring it back.
- Android needs the channel, the exact alarm permission and the overdue clean-up in part 6.5.
  Each solved a real problem; read the comments before you remove anything.

### 6.7 What is saved on the phone
`userName`, `language`, `theme`, `darkMode`, `fontSize` (such as `20px`), `installType`,
`selectedVerseTheme`, `releaseNotesVersion..Seen`, the `notify...` settings above
(`notifyAfternoon` is an old name for the readings), `prayerSchedule...` and exact alarm notes,
and downloaded English readings.

### 6.8 Safe areas and the keyboard
- The page cannot be zoomed with the fingers, as the owner asked: on iPhone a double tap zoomed it and
  it stayed so. Both the viewport line in `index.html` and `touch-action` in `styles.css` do this.
  People who need larger text use the text size, so that must always work.
- `--safe-top` and `--safe-bottom` hold the room for the clock and the bottom bar. Android sets
  them from `ScreenEdgesPlugin`; the iPhone app sets its own.
- On iPhone the bottom menu uses 16 points less than the safe area, because the owner found the
  full space too large. Android needs all of it for its three buttons.
- On iPhone, `MainViewController.swift` calls `keyboardMoves(height, ms)` so that the name screen
  moves with the keyboard.

## 7. Recipes

### Before every change
1. `git status`, and check which branch you are on. Make a branch from `main` for new work.
2. Read the part of the code you will change, and the matching file in `docs/`.
3. If the request can be understood in two ways that lead to different results, ask one short
   question. Otherwise choose the sensible way and say so.

### Correct or add a prayer
1. Find the published text in both languages (Vatican, EWTN, Radio Maria Tanzania, a prayer book
   the owner names).
2. Add the block from 6.2 to the right category. For a correction, change the attribute **and**
   the visible text.
3. Write the source in `docs/`.
4. Check both languages, search, and the largest text.

### Correct a reading
1. Find the day: season, week, weekday and year, or month and day for a saint.
2. Compare the reference with the lectionary. Is the **text** wrong, or did the app choose the
   wrong **day**? A wrong day is a rule in `getPrecedence` or `readings-integration.js`, not a text.
3. Change `readings.js` with a small script which changes only that entry, and look at the diff.
4. If the verse of the day came from the changed text, it must still match it word for word.
5. After a change in a rule, compare every day of several years before and after. Only the days
   you meant may differ.

### Change or add a saint or feast
1. `LIT_FIXED_DATA["month-day"]`: `name_en`, `name_sw`, `rank`, `color`, `season`, `info_en`,
   `info_sw`; `isLord: true` for feasts of the Lord. Copy the rank of a similar feast, because
   rank decides which feast wins.
2. A longer story goes in `saints.js` under the same key. Mark tradition with "Tradition says" /
   "Mapokeo yanasema".
3. A picture goes in `www/scenes`, with a line in `FEAST_SCENES`. Follow `docs/feast-scenes.md`:
   no flags, no crowns on the wise men.
4. Check the day on the kanga, in search, and in its 8:00 reminder.

### Change a novena
Swahili is in `novenas.js` and English in `novenas-en.js`, with the same `id`. Read the note at
the top of `novenas.js`: phone numbers and websites were removed on purpose.

### Change words in the interface
Search for the Swahili and the English words in all of `www/`. The same words can be in the HTML,
in `script.js`, in the guide and in the notice.

### Change the design
1. Use the CSS variables, and change the light and the dark theme of each season.
2. Text must have a contrast of at least 4.5 to 1. Buttons should be at least 48 px high.
3. Look at 320, 360, 390 and 800 px widths, at text sizes 16 and 30, in both languages. English
   and Swahili words have different lengths ("Watakatifu" is the longest in the menu).

### Change a reminder
1. Titles and texts: `getPrayerNotificationContent(language, date)`. Always pass the date.
2. Times: `PRAYER_SLOTS`, **and** the hour written in the text and in the settings.
3. Test by tapping a real notification on Android (section 8).

### Add a setting
Put the control in `#settings` in `index.html` with both languages, save it in `localStorage`,
read it in part 7 of `script.js`, and choose a default that changes nothing for present users.

### Change native Android code or a plugin
Run `npx cap sync android`, not only `copy`. The iPhone needs the same feature in Swift, or the
page must work without it.

## 8. Testing

The tests are in `tests/`, and `tests/README.md` explains them.

**1. After every change in `www/`** (about one minute; the first time also run
`npm install && npx playwright install chromium` in `tests/`):

```bash
cd tests && npm test
```

If a test fails, find out whether the app or the test is wrong. Do not weaken a test to make it
pass. When behaviour changes because the owner asked, change the test in the same commit.
After a change in the calendar or readings also run `npm run compare`; after a change in the design
run `npm run pictures` and look at the pictures.

**2. By hand in a browser**, when the tests do not cover your change: `tests/app.js` opens the app
with any person, day and screen size.

**3. What to check**

| Changed | Check |
|---|---|
| Anything | No errors in the console, both languages, light and dark |
| Layout | 320x480, 360x640, 390x844, 800x1100; text 16 and 30; nothing wider than the screen |
| Setup, notice, guide | Every row of the table in 6.5, and a second start |
| Calendar, readings | Every day of several years; Advent, Christmas, Lent, Easter, saints on Sundays |
| Reminders | Each slot; Easter time; a day with and without a saint |

**4. On Android.** A browser cannot test notifications, sharing, saving or the phone's bars. The
GitHub workflow **Android test** taps real notifications on Android 7, 8, 9, 10 and 16. Run it before
a release. A test must be able to fail: a green job once hid taps which had all failed. Also install
the app by hand **over** the version from Google Play.

**5. On iPhone.** The tests are in the iPhone repository, in `tests/ios/`. They install the app on two
simulated iPhones (the newest Pro and an iPhone SE), tap real buttons and reminders, and take
pictures.
- Start: GitHub > Actions > **Test the iPhone app** > Run workflow > `main`. It takes about 10 minutes
  on two phones side by side, and Mac minutes count ten times. The free minutes of a month ran out
  once and GitHub then stopped every run, so run it only before a release.
- A failure gives the run a red cross. The step "Tap through the app" says what went wrong, such as
  `CHECK FAILED: button Endelea can be pressed`. The artifacts `test-results-big` and
  `test-results-small` have the logs and pictures.
- When the words of a button or prayer change, change them in `TapTests.swift` too.
- Not covered: English, Easter time, sharing, and a real update from version 4 (it is imitated).

## 9. Releasing

1. All work is merged into `main` with the owner's yes.
2. Write the version, who it is for and the points in `www/release.js`, then run `npm run release`
   (or `./setup.sh`) and choose **1) Use these points**: it gives `build.gradle` the same version and
   the next `versionCode`. **2) Write new points** asks for everything and writes both files.
   Google Play refuses a `versionCode` that is not higher than every one used before; after 4.x
   (41 to 43), version 5.0 has 50.
3. Write the notice for users: short, what they can now do, no technical words, both languages.
   People who come from 5.0 or later see only this notice.
4. Test the update over the version now on Google Play.
5. `npm run setup -- --aab` makes the signed file for Google Play and asks for the password.
   **Only the owner signs and uploads.**
6. Bring the same `www/` to the iPhone repository and give it the same version (section 10).

## 10. iPhone

- Repository: `sala-za-kikatoliki-ios-files`. The Swift files there are the newest. The branches
  `ios` and `ios-project` in this repository are old; do not use them.
- `www/` must be the same as here. This command must print the same value in both repositories:

```bash
git rev-parse HEAD:www
```

- Its version is in the Xcode project: `MARKETING_VERSION` and `CURRENT_PROJECT_VERSION`.
- GitHub builds an **unsigned** IPA. The owner signs it to install it on an iPhone. The App Store
  needs an Apple Developer account.
- iPhone differences: no exact alarm permission, 10 days of reminders, the keyboard lies over the
  page, and sharing uses the Swift `VerseImage` plugin.
- iPhone test copies may have a higher number so that the notice shows again. Put the number back
  before a merge into `main`. The branch `new-year-test` there pretends that it is January; never
  merge it.

## 11. Mistakes already made: do not repeat them

- **The guide came back after every update.** Its flag had been renamed for tests. Who sees it now
  depends on the version they come from (6.5).
- **Contacts were shown to present users**, because `installType` stays `new` for ever. Do not use
  it to decide whether somebody is new *now*.
- **Reminder text without a date.** `getPrayerNotificationContent` needs the date for Easter time.
- **One reading corrected, others damaged.** A search for a psalm also changed Pentecost. Change
  one exact entry and compare all days.
- **The word "Watakatifu" did not fit** when the menu became larger. Try the largest text.
- **`min()` without a plain value before it** is ignored by old phones.
- **`scroll-padding` is ignored by old phones.** Use `showAtTop(element)`.
- **Two windows at once.** The setup, welcome, notice, guide and a tapped reminder can meet. A new
  window must close, or wait for, the others; see `openReminder`.

## 12. Open points

- The saints' stories should be read by a priest before release.
- Some publishers may need to give permission for their texts (`docs/novena-english-sources.md`).
- Two novena passages have damaged words ("kuhesabu riani", "vya meka maina"). They need the
  original text; do not guess.
- Not yet tested by hand: updating over 4.x and sharing or saving the picture on a real Android
  phone, TalkBack, VoiceOver, and the phone's own large text setting.

Remove a point when it is done.

## 13. Before you say it is finished

- [ ] It does what the owner asked, and nothing extra without saying so
- [ ] Swahili and English are both there
- [ ] No prayer or Scripture text was written or translated by you; sources are in `docs/`
- [ ] It works at 320 px with the largest text, in light and dark
- [ ] `npm test` in `tests/` passes, and a new feature has a test
- [ ] People who update keep their settings and see the right windows (6.5)
- [ ] `git diff` shows only what you meant to change
- [ ] The commit is the owner's, on the right branch, with no AI lines
- [ ] The iPhone repository gets the same `www/`, or the owner knows it is waiting
- [ ] You told the owner what was tested, what was not, and what they need to do
- [ ] This file is updated if something in it changed
