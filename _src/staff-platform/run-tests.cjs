// Run one isolated process per suite. Never use production credentials.
const { readdirSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const env = {
  ...process.env,
  CANVAS_MODULE: process.env.CANVAS_MODULE || require.resolve('@napi-rs/canvas'),
  PGLITE_MODULE: process.env.PGLITE_MODULE || require.resolve('@electric-sql/pglite'),
};
const tests = readdirSync(__dirname).filter(name => name.endsWith('-test.cjs')).sort();
const failures = [];
for (const test of tests) {
  const result = spawnSync(process.execPath, [path.join(__dirname, test)], {
    env, cwd: path.resolve(__dirname,'../..'), timeout: 120000, encoding: 'utf8'
  });
  if (result.status !== 0) {
    failures.push(test);
    console.error('FAIL', test, result.error?.message || result.stderr.slice(-1800));
  } else console.log('PASS', test);
}
console.log(tests.length-failures.length, 'of', tests.length, 'suites passed');
if (failures.length || !tests.length) process.exitCode = 1;
