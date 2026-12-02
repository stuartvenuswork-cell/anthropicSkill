const fs = require('fs');
try {
  const raw = fs.readFileSync('vitest-results.json', 'utf8');
  const j = JSON.parse(raw);
  const fails = [];
  for (const tr of j.testResults || []) {
    for (const a of tr.assertionResults || []) {
      if (a.status === 'failed') {
        fails.push({ file: tr.name, fullName: a.fullName, message: a.failureMessages });
      }
    }
  }
  if (fails.length === 0) {
    console.log('NO FAILS');
  } else {
    console.log(JSON.stringify(fails, null, 2));
  }
} catch (e) {
  console.error('ERROR', e && e.message);
  process.exit(2);
}
