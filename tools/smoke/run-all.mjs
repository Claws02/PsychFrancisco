// Runs every scenario against the repo root. Exit code 1 if any check or unexpected error fails.
import { execFileSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const runs = [
  { name: 'default playthrough', env: {} },
  { name: 'foundation', env: { SCENARIO: 'scenarios/foundation.mjs', KEYS: '' } },
  { name: 'vision + sniffer + notebook', env: { SCENARIO: 'scenarios/vision.mjs', KEYS: '' } },
  { name: 'corkboard + interrogation + reveal', env: { SCENARIO: 'scenarios/cases.mjs', KEYS: '' } },
  { name: 'districts + interiors', env: { SCENARIO: 'scenarios/districts.mjs', KEYS: '' } },
  { name: 'episode 02 + challenges', env: { SCENARIO: 'scenarios/episodes.mjs', KEYS: '', URLQ: '&ep=ep2', PRESEED: JSON.stringify({ psych_sb_save_v3: { version: 3, currentEpisode: 'ep1', episodes: {}, global: { pineapples: ['p1'], timeModeIdx: 0, activeChar: 'shawn' } } }) } },
  { name: 'driving + radio + city', env: { SCENARIO: 'scenarios/driving.mjs', KEYS: '' } },
  { name: 'adaptive audio', env: { SCENARIO: 'scenarios/audio.mjs', KEYS: '' } },
  { name: 'episode 03', env: { SCENARIO: 'scenarios/episodes.mjs', KEYS: '', URLQ: '&ep=ep3', PRESEED: JSON.stringify({ psych_sb_save_v3: { version: 3, currentEpisode: 'ep1', episodes: {}, global: { pineapples: ['p1'], timeModeIdx: 0, activeChar: 'shawn' } } }) } },
  {
    name: 'v2 save migration',
    env: {
      SCENARIO: 'scenarios/migrate.mjs', CLICKS: '', KEYS: '',
      PRESEED: JSON.stringify({ psych_sb_save_v2: { foundClues: ['railing', 'thread'], foundPineapples: ['p1', 'p2'], solvedDeductions: [], caseSolved: false, activeChar: 'gus', timeModeIdx: 1 } })
    }
  },
  { name: 'no WebGL', env: { NOGL: '1', SCENARIO: 'scenarios/nogl.mjs', CLICKS: '', KEYS: '' }, expectImportFail: 'WebGL unavailable' },
  { name: 'crash banner', env: { SCENARIO: 'scenarios/crash.mjs' }, expectError: 'boom' }
];
let bad = 0;
for (const r of runs) {
  let out = '';
  try {
    out = execFileSync('node', ['smoke.mjs', root, '30'], { cwd: here, env: { ...process.env, ...r.env }, encoding: 'utf8' });
  } catch (e) {
    out = e.stdout || String(e);
  }
  let res;
  try { res = JSON.parse(out.slice(out.indexOf('{'))); } catch { res = { ok: false, errors: [out] }; }
  const errs = (res.errors || []).filter((x) => !(r.expectImportFail && x.includes(r.expectImportFail)) && !(r.expectError && x.includes(r.expectError)));
  const failedChecks = (res.checks || []).filter((c) => c.startsWith('FAIL'));
  const ok = !errs.length && !failedChecks.length;
  if (!ok) bad++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.name}  (${(res.checks || []).length} checks, ${res.calls ? res.calls.renders : 0} frames rendered)`);
  [...failedChecks, ...errs].forEach((x) => console.log('      ' + String(x).split('\n')[0]));
}
process.exit(bad ? 1 : 0);
