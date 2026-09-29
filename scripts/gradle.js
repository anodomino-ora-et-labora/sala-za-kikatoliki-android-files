#!/usr/bin/env node
/**
 * gradle.js — cross-platform runner for the Android Gradle wrapper.
 *
 * Usage (from the project root):
 *   node scripts/gradle.js <task> [task...]      e.g. assembleDebug, installDebug, bundleRelease
 *
 * This exists so npm scripts ("build:android", "install:android", ...) work
 * identically on macOS, Linux and Windows without the `./gradlew` vs
 * `gradlew.bat` difference (and without requiring the exec bit). It also
 * auto-detects a Java 21+ runtime (like scripts/setup.js) when JAVA_HOME is
 * not set, so the scripts work on a fresh machine.
 */
'use strict';

const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ANDROID_DIR = path.join(ROOT, 'android');
const WIN = process.platform === 'win32';
const tasks = process.argv.slice(2);

if (tasks.length === 0) {
  console.error('Usage: node scripts/gradle.js <task> [task...]');
  process.exit(1);
}

/* ---------------- Java >= 21 auto-detection (portability) ---------------- */

function javaMajor(bin) {
  const r = spawnSync(bin, ['-version'], { encoding: 'utf8' });
  const out = (r.stderr || '') + ' ' + (r.stdout || '');
  const m = out.match(/(?:openjdk|java) version "([0-9._]+)"/i);
  if (!m) return 0;
  const p = m[1].split('.');
  const f = parseInt(p[0], 10);
  return f === 1 ? parseInt(p[1], 10) : f; // "1.8" -> 8
}

function exists(p) { try { fs.accessSync(p); return true; } catch { return false; } }
function dirs(parent) { if (!exists(parent)) return []; return fs.readdirSync(parent).map((n) => path.join(parent, n)); }

function findJava() {
  const binName = WIN ? 'java.exe' : 'java';
  const cands = [];
  if (process.env.JAVA_HOME) cands.push(path.join(process.env.JAVA_HOME, 'bin', binName));
  if (process.platform === 'darwin') {
    cands.push('/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin/java');
    for (const vm of dirs('/Library/Java/JavaVirtualMachines')) {
      cands.push(path.join(vm, 'Contents/Home/bin/java'));
    }
  } else if (process.platform === 'linux') {
    cands.push('/opt/android-studio/jbr/bin/java');
    for (const jvm of dirs('/usr/lib/jvm')) cands.push(path.join(jvm, 'bin', binName));
  } else {
    cands.push('C:/Program Files/Android/Android Studio/jbr/bin/java.exe');
    for (const d of dirs('C:/Program Files/Eclipse Adoptium')) cands.push(path.join(d, 'bin', binName));
  }
  for (const bin of cands) {
    if (!bin.includes('/') && !bin.includes('\\')) continue; // skip bare 'java' lookups
    if (!exists(bin)) continue;
    if (javaMajor(bin) >= 21) return bin;
  }
  return null;
}

if (!process.env.JAVA_HOME) {
  const java = findJava();
  if (java) {
    process.env.JAVA_HOME = path.dirname(path.dirname(java)); // .../bin/java -> <home>
    console.log('[gradle.js] JAVA_HOME not set — using ' + process.env.JAVA_HOME);
  }
}

/* ---------------- run ---------------- */

const child = WIN
  ? spawn('gradlew.bat', tasks, { cwd: ANDROID_DIR, stdio: 'inherit', shell: true })
  : spawn('sh', ['gradlew', ...tasks], { cwd: ANDROID_DIR, stdio: 'inherit' });

const done = (code) => process.exit(code == null ? 1 : code);
child.on('exit', done);
child.on('error', (err) => { console.error('Failed to start Gradle:', err.message); process.exit(1); });