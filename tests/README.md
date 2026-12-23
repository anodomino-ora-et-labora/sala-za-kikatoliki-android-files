# Tests

These files check the app. They are not part of it and do not make it larger.

## 1. Tests on a computer (about one minute)

Needs Node 22 or newer. The first time:

```bash
cd tests && npm install && npx playwright install chromium
```

Then, after every change in `www/`:

```bash
cd tests && npm test
```

At the end, `fail 0` means that all is well. A failure says which test, what was expected and what
came instead.

| File | What it checks |
|---|---|
| `old-phones.test.js` | The code can be read by old web engines (Android 7) |
| `windows.test.js` | First setup, "What's New" and the guide: who sees what, from every older version |
| `reminders.test.js` | Texts and days of the reminders, and what opens when one is tapped |
| `calendar.test.js` | Every day of 2026 to 2030 has readings, a Gospel and a verse that is in them |
| `layout.test.js` | Small screens, the largest text, contrast in every season, light and dark |
| `new-year.test.js` | The New Year wish in January: who sees it, and on which days |
| `use.test.js` | Languages, search, saints' stories, holding the verse to share it |

Two more commands:

- `npm run pictures` saves pictures of the main screens in `tests/pictures`. Look at them after a
  change in the design.
- `npm run compare` lists every day whose celebration, readings or verse differ from `main`. Run it
  after a change in the calendar or the readings: only the days you meant may be in the list.

`BROWSER=webkit npm test` uses the engine of Safari, after `npx playwright install webkit`. It is the
nearest check to an iPhone without a Mac. It has not been tried yet, so a first failure may be the
test's fault.

These tests use a browser with a pretend phone. They cannot check real notifications, sharing,
saving pictures, or the phone's own bars.

## 2. Real reminders on Android (about 15 minutes, on GitHub)

`.github/workflows/android-test.yml` builds the app, starts Android 16, 10, 9, 8 and 7 on GitHub's
computers, waits for real notifications, taps them and checks what opens (`tests/android/tap.py`).

- Start it: GitHub > Actions > **Android test** > Run workflow. The button appears when the
  workflow is in `main`. Or push the version to test to the branch `android-check`.
- Read it: open each job and look for `ok` and `FAIL` lines. A failed tap makes the job red.
- Pictures and the test app are under Artifacts for 7 days.

It uses GitHub Actions minutes of the account, so run it before a release, not after every change.

## 3. iPhone

The iPhone tests are in the repository `sala-za-kikatoliki-ios-files`, in `tests/ios/`, because they
need the Swift project and a Mac. GitHub lends the Mac: Actions > **Test the iPhone app** > Run
workflow > `main`. How to read the result is in section 8 of `AGENTS.md`.

## 4. What only a person can check

Install over the version from Google Play and see that name and settings stay; share and save the
verse picture; receive a reminder the next morning; read the prayers and readings.

## When you add a feature

Add a test that fails without your change. Then break the feature once on purpose and see that the
test notices.
