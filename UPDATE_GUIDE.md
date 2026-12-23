# Sala Za Kikatoliki — Developer Update Guide

**Project:** Sala Za Kikatoliki — a hybrid mobile app (Capacitor wrapper around a
plain HTML/CSS/JS web app), published for Android.

**Stack (verified against this repo):**

| Component | Version / Value |
|---|---|
| Capacitor core / CLI / Android | `8.1.0` (`@capacitor/local-notifications` `8.0.1`) |
| App ID | `com.salazakikatoliki.oraetlabora` |
| Web directory (source of truth) | `www/` |
| Android Gradle Plugin (AGP) | `9.0.1` |
| Gradle wrapper | `9.1.0` |
| Android SDK / target / min SDK | compile & target `36`, min `24` |
| JVM requirement | **JDK 17 or newer** (required by AGP 9) |
| App version | `versionCode 1` / `versionName "1.0"` |
| Language | Vanilla JavaScript — **no bundler, no TypeScript, no framework** |

There is **no build step for the web code**: the files in `www/` *are* the
source. Capacitor simply copies them into the Android project and Gradle packs
them into the APK/AAB.

---

## Preparing a new update

```bash
npm run release
```

It shows the notice in `www/release.js` and asks:

1. **Use these points** (just press Enter): nothing is typed again. If `www/release.js` has a new
   version, `android/app/build.gradle` gets it too, with the next version code.
2. **Write new points**: it asks for the version, whether the update is for English users, Swahili
   users or both, and what is new, and writes both files.

`npm run setup` (`./setup.sh`) asks the same before building.

Contact details are always shown to new users only; no question is needed for that.

## 0. Quick start — get running fast (cross-platform)

Everything below is run **from the project root** and works on **macOS, Linux
and Windows**.

### Fresh machine / first time — one command

```bash
# macOS / Linux                                    # Windows (cmd or PowerShell)
./setup.sh                                         setup.bat
# or anywhere (needs only Node.js >= 22):
npm run setup
```

`npm run setup`, `./setup.sh` and `setup.bat` all run the same cross-platform
script (`scripts/setup.js`). It:

1. Auto-detects your **Android SDK** and regenerates `android/local.properties`
   → no machine-specific file needs to travel with the project.
2. Auto-detects a **Java 21+** runtime (Android Studio JBR, Adoptium, brew,
   system JVMs, or `java` on PATH).
3. Runs `npm install`, makes `android/gradlew` executable, runs `cap sync android`.
4. **Asks what you want to build:**
   - **1 · APK** — debug APK for quick testing on a device/emulator
   - **2 · AAB** — **signed** release bundle for the Play Store
   - **3 · Both** — both of the above
   - **4 · None** — just install deps + sync (skip building)
5. Builds what you picked. The **AAB is signed** with `./sala-za-kikatoliki-key`
   (PKCS#12, alias `key0`) — you're asked for the keystore password once, or it
   is read from `ANDROID_KEYSTORE_PASSWORD` if already set.
6. Prints any env vars you may want to add to your shell profile.

Ways to pick the build target non-interactively (for CI / scripting):

```bash
npm run setup -- --aab          # or --apk | --both | --none
SETUP_BUILD=aab npm run setup   # same as --aab
```

### Everyday loop (edit → test)

```bash
# 1. Edit files in www/
# 2. Refresh the Android project, build, install and launch on a connected device/emulator:
npm run copy && npm run run:android

# live-reload during development (auto-refresh on save):
npm run live

# produce a signed release AAB for the Play Store:
npm run build:release
```

### Command equivalents per OS (from the project root)

| Task | macOS / Linux | Windows | Cross-platform npm |
|---|---|---|---|
| One-time setup (asks APK/AAB/Both/None) | `./setup.sh` | `setup.bat` | `npm run setup` |
| One-time setup, non-interactive (AAB) | `SETUP_BUILD=aab ./setup.sh` | `set SETUP_BUILD=aab && setup.bat` | `npm run setup -- --aab` |
| Copy `www` into Android | `npx cap copy android` | `npx cap copy android` | `npm run copy` |
| Sync plugins + copy | `npx cap sync android` | `npx cap sync android` | `npm run sync` |
| Build debug APK | `sh android/gradlew assembleDebug` | `android\gradlew.bat assembleDebug` | `npm run build:android` |
| Build + install + launch | `npx cap run android` | `npx cap run android` | `npm run run:android` |
| Live reload | `npx cap run android --livereload --external` | same | `npm run live` |
| Open native project | `npx cap open android` | same | `npm run open:android` |
| Release bundle (AAB, signed) | `sh android/gradlew bundleRelease` | `android\gradlew.bat bundleRelease` | `npm run build:release` |
| List connected devices | `adb devices` | `adb devices` | — |

> Requires Node.js ≥ 22, a JDK ≥ 21, and the Android SDK. The setup script
> finds the SDK and JDK for you — you never hand-edit `local.properties`.

---

## 1. Repository layout — what lives where

```
sala-za-kikatoliki-v03/
├── www/                          ← ✏️ EDIT HERE (web source of truth)
│   ├── index.html                ← structure, modals, bilingual labels
│   ├── script.js                 ← all app logic + liturgical engine
│   └── styles.css                ← styling / themes
│
├── capacitor.config.json         ← appId, appName, webDir ("www")
├── package.json                  ← npm deps + cross-platform npm scripts (setup/copy/sync/...)
├── package-lock.json
├── node_modules/                 ← installed npm packages (regenerable)
├── scripts/
│   ├── setup.js                  ← cross-platform setup (auto-detects SDK + JDK, builds APK)
│   └── gradle.js                 ← cross-platform Gradle wrapper runner
├── setup.sh                      ← macOS/Linux entry point  (runs scripts/setup.js)
├── setup.bat                     ← Windows entry point     (runs scripts/setup.js)
│
├── android/                      ← native Android project (Gradle)
│   ├── gradlew / gradle/wrapper  ← Gradle 9.1.0
│   ├── build.gradle              ← AGP 9.0.1
│   ├── variables.gradle          ← SDK versions (36 / 36 / 24)
│   ├── local.properties          ← points to local Android SDK (machine-specific)
│   └── app/
│       ├── build.gradle          ← app config, versionCode/Name
│       └── src/main/
│           ├── assets/public/    ← ⚠️ GENERATED — copy target of `www`
│           │                      ← (cordova.js, index.html, script.js, styles.css)
│           ├── assets/capacitor.config.json   ← GENERATED
│           ├── assets/capacitor.plugins.json  ← GENERATED
│           └── java/.../MainActivity.java     ← thin Capacitor host (don't touch)
│
├── sala za kikatoliki v2/        ← 🗑️ STALE backups (zip leftovers) — ignore
├── sala za kikatoliki v2 2/      ← 🗑️ STALE backup copy — ignore
└── sala za kikatoliki v2.zip     ← 🗑️ STALE archive — ignore
```

**Hard rule:** the only place to edit app behavior and styling is `www/`.
Everything under `android/app/src/main/assets/public/` is **regenerated** every
time you run `cap copy` / `cap sync` — any manual edits there are silently
overwritten. The `sala za kikatoliki v2*` folders and the `.zip` are old
backups from an earlier workflow and are **never** used by the build.
---

## 2. Prerequisite software

| Requirement | Why | Install / check |
|---|---|---|
| **Node.js ≥ 22** | Capacitor CLI 8 requires it (`engines.node >= 22`) | `node --version` |
| npm (ships with Node) | package management | `npm --version` |
| **JDK 21+** | AGP 9 / Gradle build; Capacitor 8.1's Android library compiles for Java 21 | `java -version` (see notes below) |
| **Android Studio** (recommended) | SDK manager, AVD emulator, signing, "open native" workflow | `/Applications/Android Studio.app` |
| **Android SDK Platform 36** | compile/target SDK = 36 | check `~/Library/Android/sdk/platforms/` |
| **Android Platform-Tools (adb)** | connecting to devices/emulators | `~/Library/Android/sdk/platform-tools/adb` |
| **Android Build-Tools** | legacy tooling invoked by Gradle | `~/Library/Android/sdk/build-tools/` |
| `ANDROID_HOME` env var | lets Gradle find the SDK | see below |

### Setting up the environment (macOS)

```bash
# 1. Node — from nodejs.org or a version manager (nvm, n, fnm)
nvm install 22 && nvm use 22

# 2. Java — easiest: install Android Studio, then use its bundled JBR
#    (recent, e.g. Java 25), or install OpenJDK 21+ (`brew install openjdk@21`).
#    JDK 17 is NOT enough for Capacitor 8.1 (`invalid source release: 21`).

# 3. Point Gradle at the Android SDK (open ~/.zshrc and add):
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin"

# 4. Point Gradle at a Java runtime (project needs >= 21). Recommended: Android Studio's JBR:
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"

# 5. Reload the shell:
source ~/.zshrc
```

> **This machine (verified Aug 2026):** the stale Windows `local.properties`
> was replaced by an auto-generated one (`sdk.dir=/Users/ano/Library/Android/sdk`,
> written by `npm run setup`), and the `JAVA_HOME` (Android Studio JBR, Java 25),
> `ANDROID_HOME` and adb PATH exports were added to `~/.zshrc`. A full
> `npm run setup` from a **bare shell** completed:
> `BUILD SUCCESSFUL` → debug APK produced. No further config is needed here.
> For other machines see [§8 Troubleshooting](#8-troubleshooting-reference).

---

## 3. One-time project initialization

> **Fastest path:** `npm run setup` (or `./setup.sh` on macOS/Linux,
> `setup.bat` on Windows) does everything below automatically — SDK detection,
> `local.properties`, `npm install`, sync and the first build. The manual
> commands are here so you know exactly what it does:

```bash
# From the repo root:
npm install                 # install Capacitor 8 + plugins (already present in this repo)

# Repair the Android SDK pointer (one of):
#   a) delete the stale file so it is regenerated with sdk.dir pointing at your Mac SDK
rm android/local.properties
#   b) or edit android/local.properties to:  sdk.dir=/Users/<you>/Library/Android/sdk

# Make sure the native project matches config + installed plugins
npx cap sync android         # = copy www→android  +  update native deps (idempotent)

# Sanity check the whole thing builds (produces android/app/build/outputs/apk/debug/app-debug.apk)
cd android && ./gradlew assembleDebug && cd ..
```

> `npx cap add android` is **not** needed here — the `android/` platform folder
> already exists and is wired to Capacitor. Running `cap add` in this state
> would error.

### Command cheat-sheet

| Intent | Command |
|---|---|
| Install npm deps | `npm install` |
| Copy `www` into Android + refresh plugin/native config | `npx cap sync android` |
| Copy only web assets (after editing `www`) | `npx cap copy android` |
| Build debug APK only | `cd android && ./gradlew assembleDebug` |
| Build & install debug APK on connected device/emulator | `cd android && ./gradlew installDebug` |
| Build, install & launch with one command | `npx cap run android` |
| Same, with live-reload from a dev server | `npx cap run android --livereload --external` |
| Open the native project in Android Studio | `npx cap open android` |
| Build a signed release bundle (AAB) | `cd android && ./gradlew bundleRelease` |
| List devices/emulators | `adb devices` |
| Install an APK explicitly | `adb install -r android/app/build/outputs/apk/debug/app-debug.apk` |
---

## 4. How source code maps into `www` and the Android app

Because the web layer is plain **HTML/CSS/JS**, "compiling" is really just
**copying** — there is no transpiler, no bundler, and no CSS preprocessor.

```
  ✏️  www/index.html  www/script.js  www/styles.css     ← YOU EDIT THESE
  ─────────────┬──────────────────────────────────────
               │   npx cap copy android    (or npx cap sync android)
               ▼
  android/app/src/main/assets/public/                    ← GENERATED (wiped + recopied)
               │   (identical copies + cordova.js, cordova_plugins.js)
               │
               ▼
  Gradle  ./gradlew assembleDebug | bundleRelease         ← web assets merged as-is
               │   (no minification — byte-for-byte file copy)
               ▼
  android/app/build/outputs/...app-debug.apk | .aab
               │
               ▼
  🔌 On-device runtime: Capacitor's Bridge (Java) auto-injects the native
  bridge JS (native-bridge.js) + plugin JS into the page at load time, so
  script.js can call  Capacitor.Plugins.LocalNotifications  natively.
```

### What `cap copy` / `cap sync` actually do (verified in CLI 8.1.0)

`npx cap sync android` is **"copy" + "update" combined** (`cap sync` runs the
copy routine, then the update routine). Concretely it:

1. **Deletes** the contents of `android/app/src/main/assets/public/`.
2. **Copies** every file from `www/` into `public/`.
3. Rewrites `android/app/src/main/assets/capacitor.config.json` (from the root `capacitor.config.json`).
4. Regenerates `capacitor.plugins.json`, `cordova.js`, `cordova_plugins.js` and updates
   `capacitor.settings.gradle` based on installed plugins.
5. `cap sync` additionally re-syncs the native Gradle wiring (`update`), which matters when
   you change plugins or upgrade Capacitor versions.

`npx cap copy android` does **only** steps 1–4 — ideal for a fast refresh after
editing files in `www/`.

### What the native layer adds at build/run time

- The Capacitor runtime is not a separate file in `www/`; the Android host
  injects `native-bridge.js` + registered plugin JS into the page through
  `Bridge` / `JSInjector` when the WebView loads.
- The app's `index.html` contains a leftover `<script src="capacitor.js">` tag
  (and a `manifest.json` link) that do **not** exist in `www/`. This is
  harmless: the real bridge is supplied by the native side, so those references
  simply 404 without affecting the app.

> ⚠️ **Gotcha:** because `public/` is wiped and rewritten, you must **never**
> hand-edit files inside `android/app/src/main/assets/public/` — treat that
> folder as a build output.

---

## 5. Editing source files

Only three files matter:

| File | What it owns | Typical edits |
|---|---|---|
| `www/index.html` | Overall layout, header, share buttons, about/setup modals, bilingual labels | adding a button, changing a label, adding an external script tag |
| `www/script.js` | All logic: liturgical engine (Easter calculation, seasons), prayer contents, saints/feasts, notifications, theme switching, i18n | changing prayer text, notification times, adding a feature |
| `www/styles.css` | Theme classes (e.g. `ordinary-light`, `advent`, `red`), responsive layout, fonts | theme colors, spacing, dark-mode |

### Repo conventions to respect

- **Bilingual UI text** is written inline in HTML with `data-en` / `data-sw`
  attributes and swapped at runtime (e.g. `data-en="About" data-sw="Kuhusu"`).
  When adding a label, provide **both** attributes.
- **User preferences** (language, name, notification toggles) are stored under
  `localStorage` keys such as `language`, `userName`, `notifyMorning`,
  `notifyMidday`, `notifyAfternoon`, `notifyEvening`, `notifyNight`,
  `notifySaints`. Reuse the existing keys — don't invent parallel ones.
- **Notifications** are scheduled through the native bridge:
  `const { LocalNotifications } = Capacitor.Plugins;`
  (`www/script.js` line ~1811). Keep using `Capacitor.Plugins` rather than bare
  imports (the top-of-file `import { LocalNotifications } ...` is commented out
  on purpose).
- **Plain JS, no modules.** Keep everything in the single `script.js` in the
  same style (function declarations + DOM element IDs, `defer` script tag in
  `<head>`).
- **Validation:** there is no test suite or linter wired up. You are the test
  suite — after an edit, run the app and regression-check: language switch,
  today's liturgical season/color, a sample prayer render, and notification
  scheduling on a device.

> ❗ Do **not** edit the old `sala za kikatoliki v2*` copies — they are
> unrelated to the shipped app and are often several versions behind.
---

## 6. Rebuilding — refreshing `www` into the app

After editing `www/*`, your changes are **not** live until the assets are
copied into the Android project again (and, if you want to open the app, a new
APK/AAB is built).

### Fastest loop (live-reload, no rebuild each time)

```bash
npx cap run android --livereload --external
```

Capacitor serves your `www/` from a local dev server (`http://<your-mac-ip>:port`)
and reloads on every save. Once the dev server is running, editing
`www/script.js` and refreshing the app is instant. Note: on a **physical
device** keep it on the same Wi-Fi as your Mac; this workflow is best for
UI/logic debugging.

> For live-reload to work the first time, the web assets must exist, so if you
> get a "web directory missing" error, run `npx cap copy android` once first.

### Standard loop (static assets in the APK)

```bash
# 1. Edit files
# 2. Copy into Android (fast) — or npx cap sync android if you changed plugins/config
npx cap copy android

# 3. Rebuild + install + launch on your connected device/emulator
npx cap run android

#    — or — incremental Gradle steps (older APK remains on device between runs):
cd android && ./gradlew installDebug && cd ..
```

### When to use `sync` instead of `copy`

`npx cap sync android` is required whenever the **native layer** changed, i.e. you:

- added/removed an npm plugin (`npm install @capacitor/...`),
- upgraded Capacitor (`npm update @capacitor/core @capacitor/android @capacitor/cli`),
- changed `capacitor.config.json`.

For routine text/style/JS edits, `npx cap copy android` is enough and much faster.

### Release build (store / production) — signed AAB

The repo includes the signing keystore at `./sala-za-kikatoliki-key`
(PKCS#12, alias `key0`), wired into `android/app/build.gradle`. Credentials are
read from environment variables (never hard-coded):

| Variable | Purpose | Default |
|---|---|---|
| `ANDROID_KEYSTORE` | keystore path | `./sala-za-kikatoliki-key` |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password | *(required)* |
| `ANDROID_KEY_PASSWORD` | key password | keystore password |
| `ANDROID_KEY_ALIAS` | key alias | `key0` |

**Easiest (interactive):** run setup and choose **AAB** or **Both** — you're
prompted for the keystore password once:

```bash
npm run setup        # → 2 (AAB)  or  3 (Both)  → type keystore password
```

**Non-interactive (CI / scripting):**

```bash
# macOS / Linux                                 # Windows cmd            # Windows PowerShell
export ANDROID_KEYSTORE_PASSWORD="..."          set ANDROID_KEYSTORE_PASSWORD=...    $env:ANDROID_KEYSTORE_PASSWORD="..."
npm run build:release                                                            # → signed .aab
# or
npm run setup -- --aab
```

Output: `android/app/build/outputs/bundle/release/app-release.aab` (**signed**).
Upload that `.aab` to Google Play Console.

> 🔒 The keystore password must not be committed. `.gitignore` ignores the
> keystore's credentials, but the `.p12` file itself is checked into the repo —
> keep the repo private, or move the key out of the repo and point
> `ANDROID_KEYSTORE` at it.

---

## 7. Testing on mobile targets

### Emulator (Android Studio AVD)

1. Open Android Studio and choose **Device Manager → Create Virtual Device**.
   Pick a system image for **API 36** (or a recent one; min SDK is 24).
2. Launch the AVD from Device Manager (or `~/Library/Android/sdk/emulator/emulator -avd <name>`).
3. From the repo root:
   ```bash
   npx cap run android        # builds, installs and launches on the running AVD
   ```

### Physical Android device

1. On the phone, enable **Developer options** and **USB debugging** (Settings →
   About → tap Build number 7× → Settings → Developer options → USB debugging).
2. Plug in via USB; approve the "Allow USB debugging" prompt.
3. `adb devices` → your device must appear as `device` (not `unauthorized`).
4. From the repo root:
   ```bash
   npx cap run android        # installs + launches on the connected device
   ```

### Debugging the web layer

- Open `chrome://inspect` on your Mac, click **Inspect** on your app's WebView —
  full DevTools (console, elements, breakpoints) for `script.js`.
- Native logs: `adb logcat` (filter: `adb logcat -s Capacitor*`).
- Test notifications *before* relying on them: the Local Notifications plugin
  requires the **POST_NOTIFICATIONS** runtime permission on Android 13+; the
  switch in the app asks for it. When testing in a plain mobile *browser*,
  notifications are skipped (the code guards with `typeof LocalNotifications === 'undefined'`),
  so always verify notification flows inside the wrapped app on a real device/emulator.
- Remember the bridge (`Capacitor.Plugins.*`) only exists inside the Capacitor
  shell — the app still functions for prayer content in a browser, but native
  features (notifications) only work in the built app.
---

## 8. Troubleshooting reference

| Symptom | Cause | Fix |
|---|---|---|
| `Unable to locate a Java Runtime` / Gradle fails on a Mac | JDK missing from PATH (jdk may exist but be unlinked, e.g. a dangling `/Library/Java/.../openjdk-17.jdk` symlink) | Use the verified-working JBR: `export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"` |
| `error: invalid source release: 21` | A JDK **older than 21** is selected (JDK 17 fails there) | Switch to JDK 21+; e.g. the Android Studio JBR above or `brew install openjdk@21` |
| `./gradlew: Permission denied` on macOS | zip/checkout preserved the script without the exec bit | Run `sh ./gradlew ...` or `chmod +x gradlew` |
| `SDK location not found. Define a valid SDK location...` | No `android/local.properties` **and** no `ANDROID_HOME` (the stale Windows-path file was deleted, so the SDK pointer must now come from the env var) | **Easiest:** `npm run setup` (detects the SDK and writes `sdk.dir` for you). Or: `export ANDROID_HOME="$HOME/Library/Android/sdk"` (persist in `~/.zshrc`) or write `sdk.dir=/Users/ano/Library/Android/sdk` into `android/local.properties` |
| `adb: command not found` | platform-tools not on PATH | Add `export PATH="$PATH:$ANDROID_HOME/platform-tools"` to `~/.zshrc` / `~/.bashrc` (Windows: add `%ANDROID_HOME%\platform-tools` to PATH), or call `/Users/<you>/Library/Android/sdk/platform-tools/adb` by full path; `npm run setup` prints the right lines for your OS |
| I edited `android/.../assets/public/` but my change vanished | that folder is regenerated output | Edit `www/` instead, then `npx cap copy android` |
| Changed `www/` but the app still shows old content | assets not re-copied / stale APK | Run `npx cap copy android` then `npx cap run android` (reinstalls the APK); force-stop the app first |
| `cap` / `capacitor: command not found` | local binaries not on PATH | Use `npx cap ...` (resolves the local `node_modules/.bin`) |
| App shows wrong liturgy after my date logic edit | liturgical engine is deterministic — test via the year | Open `www/index.html` directly in Chrome and use DevTools console around `LiturgicalEngine` to probe dates |
| Old backups confuse me | `sala za kikatoliki v2*` + `.zip` are stale artifacts | Ignore them; only `www/` and `android/` matter |
| `bundleRelease` output can't install | AAB is for the Play Store, and this repo has no signing keystore | Test with `assembleDebug` / `installDebug`; sign the AAB with your own keystore before publishing |
| Capacitor version mismatch after npm update | `cap sync` must re-wire the native project | `npx cap sync android` (re-runs `update`); avoid mixing Capacitor majors (8.x) |

---

## 9. Optional (recommended) — convenience npm scripts

`package.json` currently has only a stub `test` script. Adding these makes the
daily loop one word instead of `npx cap ...`:

```json
"scripts": {
  "copy":           "cap copy android",
  "sync":           "cap sync android",
  "build:android":  "cd android && ./gradlew assembleDebug",
  "run:android":    "cap run android",
  "open:android":   "cap open android",
  "live":           "cap run android --livereload --external"
}
```

> Applied in `package.json` as of Aug 2026 (including the portable `npm run setup`).
> The table in [§0](#0-quick-start--get-running-fast-cross-platform) shows the
> explicit `npx cap ...` / `gradlew` equivalents alongside each npm script, so
> they keep working even without npm.

---

*Last audited against: Capacitor 8.1.0 (CLI source at
`node_modules/@capacitor/cli/dist/tasks/copy.js` & `sync.js`), Capacitor Android
8.1.0 runtime (`Bridge.java` / `JSExport.java`), AGP 9.0.1 / Gradle 9.1.0, SDK 36.*
