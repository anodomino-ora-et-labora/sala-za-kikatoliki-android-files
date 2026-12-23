#!/usr/bin/env node
/**
 * release.js — shows the "What's New" notice in www/release.js and asks whether to
 * use it as it is, or to write new points. Then it applies the update:
 *   - www/release.js             the "What's New" notice and who sees it
 *   - android/app/build.gradle   versionName, and versionCode + 1 for a new version
 *
 * Run with `npm run release`; `npm run setup` also offers it.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const ROOT = path.resolve(__dirname, '..');
const NOTICE = path.join(ROOT, 'www', 'release.js');
const GRADLE = path.join(ROOT, 'android', 'app', 'build.gradle');

const USERS = { en: 'English users', sw: 'Swahili users', both: 'all users' };
const nameLine = /versionName\s+"Toleo la ([^"]+)"/;
const codeLine = /versionCode\s+(\d+)/;

// The notice as it is now. Stops with a clear message when a hand-made change broke it.
function readNotice() {
  const page = {};
  try {
    new Function('window', fs.readFileSync(NOTICE, 'utf8'))(page);
  } catch (e) {
    throw new Error('www/release.js has a mistake: ' + e.message + '. Look for a missing comma or quote mark.');
  }
  const { version, audience, notes } = page.RELEASE || {};
  if (!/^\d+(\.\d+)*$/.test(version)) throw new Error('www/release.js needs a "version" such as "5.0".');
  if (!USERS[audience]) throw new Error('The "audience" in www/release.js must be "en", "sw" or "both".');
  if (!Array.isArray(notes) || !notes.length || notes.some(n => !n.en || !n.sw)) {
    throw new Error('Every point in www/release.js needs both "en" and "sw".');
  }
  return { version, audience, notes };
}

// Gives build.gradle this version; a new version also gets the next version code
function setVersion(version) {
  let gradle = fs.readFileSync(GRADLE, 'utf8');
  let code = Number(gradle.match(codeLine)[1]);
  if (gradle.match(nameLine)[1] !== version) {
    code++;
    gradle = gradle.replace(codeLine, 'versionCode ' + code)
      .replace(nameLine, 'versionName "Toleo la ' + version + '"');
    fs.writeFileSync(GRADLE, gradle);
  }
  console.log('Version ' + version + ', version code ' + code +
    '. (Google Play needs a higher code for every upload; change it in android/app/build.gradle.)');
}

async function release() {
  const rl = readline.createInterface({ input: process.stdin });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (q) => {
    process.stdout.write(q);
    const next = await lines.next();
    if (next.done) throw new Error('No answer given. Nothing was changed.');
    return next.value.trim();
  };

  try {
    const gradle = fs.readFileSync(GRADLE, 'utf8');
    if (!nameLine.test(gradle) || !codeLine.test(gradle)) {
      throw new Error('Could not find the version in ' + GRADLE);
    }
    const current = gradle.match(nameLine)[1];

    const now = readNotice();
    console.log('\nThe "What\'s New" notice in www/release.js: version ' + now.version +
      ', for ' + USERS[now.audience]);
    now.notes.forEach((note, i) => {
      if (now.audience !== 'en') console.log('  ' + (i + 1) + '. ' + note.sw);
      if (now.audience !== 'sw') console.log('  ' + (now.audience === 'en' ? i + 1 + '. ' : '   ') + note.en);
    });
    let choice;
    do {
      choice = (await ask('\n  1) Use these points\n  2) Write new points\nEnter 1 or 2 [1]: ')) || '1';
    } while (choice !== '1' && choice !== '2');
    if (choice === '1') return setVersion(now.version);

    let version;
    do {
      version = (await ask('\nVersion of this update [' + current + ']: ')) || current;
    } while (!/^\d+(\.\d+)*$/.test(version));

    let audience;
    do {
      const a = await ask('Who is this update for?\n  1) English users\n  2) Swahili users\n  3) Both\nEnter 1-3: ');
      audience = { '1': 'en', '2': 'sw', '3': 'both' }[a];
    } while (!audience);

    console.log('\nWhat is new? One point at a time; leave empty to finish.');
    const notes = [];
    for (;;) {
      const n = notes.length + 1;
      let en = '', sw = '';
      if (audience !== 'sw') en = await ask('  Point ' + n + ' in English: ');
      else sw = await ask('  Point ' + n + ' in Swahili: ');
      if (!en && !sw) {
        if (notes.length) break;
        console.log('  Write at least one point.');
        continue;
      }
      if (audience === 'both') {
        do { sw = await ask('  Point ' + n + ' in Swahili: '); } while (!sw);
      }
      notes.push({ en: en || sw, sw: sw || en });
    }

    const header = fs.readFileSync(NOTICE, 'utf8').split('window.RELEASE')[0];
    fs.writeFileSync(NOTICE, header + 'window.RELEASE = ' +
      JSON.stringify({ version, audience, notes }, null, 2) + ';\n');

    if (version !== current) {
      console.log('');
      setVersion(version);
    } else {
      console.log('\nVersion stays ' + version + '. Phones that already showed the ' +
        version + ' notice will not show it again.');
    }
    console.log('Update notice saved for: ' + USERS[audience]);
  } finally {
    rl.close();
  }
}

module.exports = release;

if (require.main === module) {
  release().catch((e) => { console.error(e.message); process.exit(1); });
}
