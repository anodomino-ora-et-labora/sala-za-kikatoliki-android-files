#!/usr/bin/env node
/**
 * release.js — asks about the next update and applies it:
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
    let gradle = fs.readFileSync(GRADLE, 'utf8');
    const nameLine = /versionName\s+"Toleo la ([^"]+)"/;
    const codeLine = /versionCode\s+(\d+)/;
    if (!nameLine.test(gradle) || !codeLine.test(gradle)) {
      throw new Error('Could not find the version in ' + GRADLE);
    }
    const current = gradle.match(nameLine)[1];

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
      const code = Number(gradle.match(codeLine)[1]) + 1;
      gradle = gradle
        .replace(codeLine, 'versionCode ' + code)
        .replace(nameLine, 'versionName "Toleo la ' + version + '"');
      fs.writeFileSync(GRADLE, gradle);
      console.log('\nVersion is now ' + version + ' (code ' + code + ').');
    } else {
      console.log('\nVersion stays ' + version + '. Phones that already showed the ' +
        version + ' notice will not show it again.');
    }
    console.log('Update notice saved for: ' +
      { en: 'English users', sw: 'Swahili users', both: 'all users' }[audience]);
  } finally {
    rl.close();
  }
}

module.exports = release;

if (require.main === module) {
  release().catch((e) => { console.error(e.message); process.exit(1); });
}
