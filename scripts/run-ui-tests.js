#!/usr/bin/env node
// Runs the four browser test suites in test/ and fails if any of them fails.
// Needs Python 3 with Playwright (pip install -r test/requirements.txt) and a browser:
// either Google Chrome at CHROME_PATH (default /usr/bin/google-chrome) or Playwright's own
// Chromium (python -m playwright install chromium). Set PYTHON if your Python command differs.
const { spawnSync } = require('child_process');
const path = require('path');

const root = path.join(__dirname, '..');
const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const suites = ['ui_test.py', 'ui_test2.py', 'ui_test3.py', 'ui_test4.py'];
const failed = [];

for (const suite of suites) {
  console.log(`\n==== ${suite} ====`);
  const run = spawnSync(python, [path.join(root, 'test', suite)], { stdio: 'inherit', cwd: root });
  if (run.error) {
    console.error(`Could not start "${python}": ${run.error.message}. Set PYTHON to your Python 3 command.`);
    process.exit(1);
  }
  if (run.status !== 0) failed.push(suite);
}

console.log(failed.length ? `\nFailed: ${failed.join(', ')}` : '\nAll browser suites passed.');
process.exitCode = failed.length ? 1 : 0;
