#!/usr/bin/env node
/**
 * setup.js — one-shot, CROSS-PLATFORM project setup for Sala Za Kikatoliki.
 *
 * Run from the project root (works on macOS / Linux / Windows):
 *   node scripts/setup.js     (or   npm run setup   /   ./setup.sh   /   setup.bat)
 *
 * What it does:
 *   1. Locates the Android SDK (ANDROID_HOME / ANDROID_SDK_ROOT / common OS paths)
 *      and regenerates android/local.properties so the SDK path is always correct
 *      — no machine-specific file needs to travel with the project.
 *   2. Locates a Java runtime >= 21 (JAVA_HOME / Android Studio JBR / Adoptium /
 *      system JVMs / `java` on PATH) and exports JAVA_HOME for the build.
 *   0. Shows the "What's New" notice in www/release.js: use it, or write new points
 *      (scripts/release.js).
 *   3. Runs `npm install`, sets the gradlew executable bit (macOS/Linux),
 *      runs `cap sync android`, then asks what to build:
 *        1) APK   (debug — quick install & test)
 *        2) AAB   (signed release — upload to Play Store)
 *        3) Both
 *        4) None  (just install deps & sync)
 *   4. Builds the chosen artifact(s). The release AAB is signed with
 *      ./sala-za-kikatoliki-key; the keystore password is prompted for if
 *      ANDROID_KEYSTORE_PASSWORD is not already set.
 *   5. Prints any env vars you should add to your shell profile for convenience.
 *
 * Non-interactive use (CI / scripts):
 *   node scripts/setup.js --apk | --aab | --both | --none
 *   SETUP_BUILD=aab node scripts/setup.js      (same as --aab)
 */
'use strict';

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ANDROID_DIR = path.join(ROOT, 'android');
const PLATFORM = process.platform; // 'darwin' | 'linux' | 'win32'
const HOME = process.env.HOME || process.env.USERPROFILE || '';

const log = (m) => console.log(m);
const ok = (m) => console.log('  [OK]    ' + m);
const warn = (m) => console.log('  [WARN]  ' + m);
const fail = (m) => { console.error('  [ERROR] ' + m); process.exit(1); };

const exists = (p) => { try { fs.accessSync(p); return true; } catch { return false; } };
const has = (v) => v !== undefined && v !== null && String(v).trim() !== '';

const wasAndroidHomeSet = has(process.env.ANDROID_HOME) || has(process.env.ANDROID_SDK_ROOT);
const wasJavaHomeSet = has(process.env.JAVA_HOME);

/* ---------------- 1. Android SDK detection ---------------- */

function sdkCandidates() {
  const list = [];
  if (has(process.env.ANDROID_HOME)) list.push(process.env.ANDROID_HOME);
  if (has(process.env.ANDROID_SDK_ROOT)) list.push(process.env.ANDROID_SDK_ROOT);
  if (PLATFORM === 'darwin') {
    if (HOME) list.push(path.join(HOME, 'Library/Android/sdk'));
  } else if (PLATFORM === 'win32') {
    if (process.env.LOCALAPPDATA) list.push(path.join(process.env.LOCALAPPDATA, 'Android/Sdk'));
    list.push('C:/Android/Sdk');
  } else {
    if (HOME) list.push(path.join(HOME, 'Android/Sdk'));
    list.push('/opt/android-sdk', '/usr/local/android-sdk', '/usr/lib/android-sdk');
  }
  return [...new Set(list.filter(Boolean))];
}

function findSdk() {
  for (const dir of sdkCandidates()) {
    const platforms = path.join(dir, 'platforms');
    const tools = path.join(dir, 'platform-tools');
    if (exists(dir) && (exists(platforms) || exists(tools))) return path.normalize(dir);
  }
  return null;
}

/* ---------------- 2. Java (>= 21) detection ---------------- */

function javaMajor(bin) {
  const r = spawnSync(bin, ['-version'], { encoding: 'utf8' });
  const out = (r.stderr || '') + ' ' + (r.stdout || '');
  const m = out.match(/(?:openjdk|java) version "([0-9._]+)"/i);
  if (!m) return 0;
  const parts = m[1].split('.');
  const first = parseInt(parts[0], 10);
  return first === 1 ? parseInt(parts[1], 10) : first; // "1.8" -> 8
}

function dirsMatching(parent, startsWith, endsWith) {
  const out = [];
  if (!exists(parent)) return out;
  for (const name of fs.readdirSync(parent)) {
    if (name.startsWith(startsWith) && name.endsWith(endsWith)) out.push(path.join(parent, name));
  }
  return out;
}

function javaCandidates() {
  const javaBinName = PLATFORM === 'win32' ? 'java.exe' : 'java';
  const list = [];
  if (has(process.env.JAVA_HOME)) list.push(path.join(process.env.JAVA_HOME, 'bin', javaBinName));
  if (PLATFORM === 'darwin') {
    list.push('/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin/java');
    for (const vm of dirsMatching('/Library/Java/JavaVirtualMachines', '', '')) {
      list.push(path.join(vm, 'Contents/Home/bin/java'));
    }
    if (HOME) for (const vm of dirsMatching(path.join(HOME, 'Library/Java/JavaVirtualMachines'), '', '')) {
      list.push(path.join(vm, 'Contents/Home/bin/java'));
    }
    const brew = spawnSync('brew', ['--prefix', 'openjdk@21'], { encoding: 'utf8' });
    if (!brew.error && brew.status === 0 && brew.stdout.trim()) {
      list.push(path.join(brew.stdout.trim(), 'bin', javaBinName));
    }
  } else if (PLATFORM === 'linux') {
    list.push('/opt/android-studio/jbr/bin/java');
    for (const jvm of dirsMatching('/usr/lib/jvm', '', '')) list.push(path.join(jvm, 'bin', javaBinName));
  } else {
    list.push('C:/Program Files/Android/Android Studio/jbr/bin/java.exe');
    for (const d of dirsMatching('C:/Program Files/Eclipse Adoptium', '', '')) list.push(path.join(d, 'bin', javaBinName));
    for (const d of dirsMatching('C:/Program Files/Java', '', '')) list.push(path.join(d, 'bin', javaBinName));
  }
  list.push(javaBinName); // last resort: whatever `java` already resolves to on PATH
  return [...new Set(list.filter(Boolean))];
}

function findJava() {
  let best = null;
  for (const bin of javaCandidates()) {
    const isPathLookup = !bin.includes('/') && !bin.includes('\\');
    if (!isPathLookup && !exists(bin)) continue;
    const major = javaMajor(bin);
    if (major >= 21) { best = { bin, major }; break; }
  }
  return best;
}

/* ---------------- command runner ---------------- */

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {
    stdio: 'inherit',
    shell: opts.shell === true,
    cwd: opts.cwd || ROOT,
    env: Object.assign({}, process.env, opts.env || {}),
  });
  return r.status === null ? 1 : r.status;
}

/* ---------------- interactive prompts & build-target selection ---------------- */

const readline = require('readline');

function question(query) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(query, (ans) => { rl.close(); resolve(ans.trim()); });
  });
}

function promptHidden(query) {
  return new Promise((resolve) => {
    process.stdout.write(query);
    const stdin = process.stdin;
    if (!stdin.isTTY) { resolve(''); return; }
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let buf = '';
    // A pasted password arrives in one piece, so it is read letter by letter
    let done = false;
    const onData = (piece) => { for (const char of String(piece)) if (!done) onChar(char); };
    const onChar = (char) => {
      if (char === '\n' || char === '\r' || char === '\u0004') {
        done = true;
        stdin.setRawMode(false); stdin.pause(); stdin.removeListener('data', onData);
        process.stdout.write('\n');
        resolve(buf);
      } else if (char === '\u0003') { // Ctrl+C
        stdin.setRawMode(false); stdin.pause(); stdin.removeListener('data', onData);
        process.exit(130);
      } else if (char === '\u007f' || char === '\b') { // backspace
        if (buf) process.stdout.write('\b \b');
        buf = buf.slice(0, -1);
      } else {
        buf += char; process.stdout.write('*');
      }
    };
    stdin.on('data', onData);
  });
}

const KEYSTORE = path.join(ROOT, 'sala-za-kikatoliki-key');
const KEYSTORE_EXISTS = exists(KEYSTORE);

function resolveBuildTarget() {
  const arg = process.argv.slice(2).find((a) => /^--(apk|aab|both|none)$/.test(a));
  if (arg) return arg.slice(2);
  const env = (process.env.SETUP_BUILD || '').toLowerCase();
  if (['apk', 'aab', 'both', 'none'].includes(env)) return env;
  return null;
}

async function askBuildTarget() {
  const pre = resolveBuildTarget();
  if (pre) return pre;
  if (process.stdin.isTTY) {
    const ans = await question(
      '\nWhat would you like to build?\n' +
      '  1) APK  (debug — quick install & test on device/emulator)\n' +
      '  2) AAB  (signed release — upload to Play Store)\n' +
      '  3) Both\n' +
      '  4) None (just install deps & sync)\n' +
      'Enter 1-4 [1]: '
    );
    return ({ '1': 'apk', '2': 'aab', '3': 'both', '4': 'none' })[ans] || 'apk';
  }
  return 'apk';
}

async function ensureSigningEnv() {
  if (process.env.ANDROID_KEYSTORE_PASSWORD) return true;
  if (process.stdin.isTTY) {
    const pw = await promptHidden('Enter keystore password for sala-za-kikatoliki-key: ');
    if (pw) { process.env.ANDROID_KEYSTORE_PASSWORD = pw; process.env.ANDROID_KEY_PASSWORD = pw; return true; }
    warn('No password entered — release build will be skipped.');
    return false;
  }
  warn('ANDROID_KEYSTORE_PASSWORD not set and terminal is not interactive — cannot sign the release build.');
  warn('Set ANDROID_KEYSTORE_PASSWORD (and optionally ANDROID_KEY_ALIAS) then re-run, or run interactively.');
  return false;
}

/* ---------------- main ---------------- */

(async () => {

  // 1) Android SDK -> android/local.properties
  log('==================================================================');
  log('  Sala Za Kikatoliki — project setup (cross-platform)');
  log('==================================================================\n');

  log('[1/4] Android SDK\n');
  const sdk = findSdk();
  if (sdk) {
    const sdkFwd = sdk.replace(/\\/g, '/');
    fs.writeFileSync(
      path.join(ANDROID_DIR, 'local.properties'),
      '# Generated by scripts/setup.js on ' + new Date().toISOString().slice(0, 10) + '\n' +
      'sdk.dir=' + sdkFwd + '\n'
    );
    ok('Found SDK at: ' + sdkFwd);
    ok('android/local.properties regenerated with sdk.dir=' + sdkFwd);
  } else {
    warn('Android SDK not found in the usual places.');
    warn('Install Android Studio (or set ANDROID_HOME) and re-run — the build below will fail without it.');
  }

  // 2) Java >= 21
  log('\n[2/4] Java runtime (needs >= 21)\n');
  const java = findJava();
  if (!java) {
    fail('No Java 21+ found. Install a JDK 21+ (or Android Studio), set JAVA_HOME, then re-run.');
  }
  process.env.JAVA_HOME = path.dirname(path.dirname(java.bin)); // .../bin/java -> <home>
  ok('Using Java ' + java.major + ' at: ' + java.bin);
  ok('JAVA_HOME=' + process.env.JAVA_HOME + ' (exported for this session only)');

  // Before the sync, so the new notice and version go into this build
  if (process.stdin.isTTY && !resolveBuildTarget()) {
    await require('./release')().catch((e) => fail(e.message));
  }

  // 3) npm install + gradlew exec bit + cap sync
  log('\n[3/4] Dependencies & native sync\n');
  if (PLATFORM !== 'win32') {
    try { fs.chmodSync(path.join(ANDROID_DIR, 'gradlew'), 0o755); ok('android/gradlew made executable'); }
    catch { warn('Could not chmod android/gradlew — using `sh gradlew` anyway'); }
  }
  if (run('npm', ['install', '--no-audit', '--no-fund']) !== 0) fail('npm install failed.');
  const capBin = path.join(ROOT, 'node_modules', '@capacitor', 'cli', 'bin', 'capacitor');
  if (exists(capBin)) {
    if (run('node', [capBin, 'sync', 'android']) !== 0) fail('cap sync android failed.');
  } else {
    if (run('npx', ['cap', 'sync', 'android'], { shell: true }) !== 0) fail('cap sync android failed.');
  }
  ok('www/ copied into the Android project (assets/public)');

  // 4) Build target choice
  const target = await askBuildTarget();
  log('\n[4/4] Build target: ' + target.toUpperCase() + '\n');

// 5) Build what the user chose
  if (target === 'apk' || target === 'both') {
    log('Building debug APK (assembleDebug)...\n');
    const status = PLATFORM === 'win32'
      ? run('gradlew.bat', ['assembleDebug'], { cwd: ANDROID_DIR, shell: true })
      : run('sh', ['gradlew', 'assembleDebug'], { cwd: ANDROID_DIR });
    const apk = path.join(ANDROID_DIR, 'app/build/outputs/apk/debug/app-debug.apk');
    if (status !== 0) warn('Debug APK build failed — see the Gradle output above.');
    else if (exists(apk)) ok('DEBUG APK: ' + apk);
  }

  if (target === 'aab' || target === 'both') {
    if (!KEYSTORE_EXISTS) {
      warn('Keystore not found: ' + KEYSTORE + ' — cannot produce a signed AAB. Skipping.');
    } else if (await ensureSigningEnv()) {
      log('Building signed release AAB (bundleRelease)...\n');
      const status = PLATFORM === 'win32'
        ? run('gradlew.bat', ['bundleRelease'], { cwd: ANDROID_DIR, shell: true })
        : run('sh', ['gradlew', 'bundleRelease'], { cwd: ANDROID_DIR });
      const aab = path.join(ANDROID_DIR, 'app/build/outputs/bundle/release/app-release.aab');
      if (status !== 0) warn('Release AAB build failed — see the Gradle output above.');
      else if (exists(aab)) ok('SIGNED RELEASE AAB: ' + aab);
    }
  }

  if (target === 'none') log('Sync complete — nothing built.\n');

  // 6) Report
  log('\n==================================================================');
  log('  Done! Next steps');
  log('==================================================================');
  if (!wasAndroidHomeSet) {
    log('\nAdd these to your shell profile once (so `adb`, `emulator` etc. work in every terminal):');
    log('  macOS/Linux (~/.zshrc or ~/.bashrc):');
    log('    export ANDROID_HOME=' + (sdk ? '"' + sdk.replace(/\\/g, '/') + '"' : '<your-sdk-path>'));
    log('    export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator"');
    log('  Windows (Settings -> Environment Variables):');
    log('    ANDROID_HOME=' + (sdk ? sdk.replace(/\\/g, '/') : '<your-sdk-path>'));
    log('    add %ANDROID_HOME%\\platform-tools to PATH');
  }
  if (!wasJavaHomeSet) {
    log('\nJava is auto-detected by scripts/setup.js, but for plain `gradlew` in a terminal:');
    log('  export JAVA_HOME=' + process.env.JAVA_HOME + '   (add to ~/.zshrc / ~/.bashrc; on Windows set the user env var)');
  }
  if (!process.env.ANDROID_KEYSTORE_PASSWORD) {
    log('\nRelease signing is ready (keystore: ./sala-za-kikatoliki-key, alias key0).');
    log('  The password is read from ANDROID_KEYSTORE_PASSWORD or prompted when you build an AAB.');
  }
  log('\nEveryday commands (from the project root):');
  log('  npm run copy          # copy edited www/ files into the Android project');
  log('  npm run run:android   # build + install + launch on your device/emulator');
  log('  npm run build:release # signed release AAB (prompts for keystore password)');
  log('  npm run live          # same, with live-reload from a dev server');
  log('\nNon-interactive build targets:  npm run setup -- --apk | --aab | --both | --none');
  log('                                (or set the env var  SETUP_BUILD=aab)');
  log('\nOn a fresh machine, everything above is a single command:');
  log('  macOS/Linux: ./setup.sh      Windows: setup.bat      Anywhere: npm run setup');
  log('==================================================================\n');

})().catch((e) => { console.error(e); process.exit(1); });
module.exports = { ROOT, ANDROID_DIR, PLATFORM, log, ok, warn, fail, exists, has, findSdk, findJava, run };