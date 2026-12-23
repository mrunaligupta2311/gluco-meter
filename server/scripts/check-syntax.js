import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = 'src';
const files = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);

    if (entry.isDirectory()) walk(file);
    else if (entry.name.endsWith('.js')) files.push(file);
  }
}

walk(root);

let failures = 0;

for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], {
    encoding: 'utf8'
  });

  if (result.status !== 0) {
    failures++;
    console.error(`\\nSyntax error: ${file}`);
    console.error(result.stderr);
  }
}

console.log(`\\nBackend files checked: ${files.length}`);
console.log(`Syntax errors: ${failures}`);

if (failures > 0) process.exitCode = 1;
else console.log('Backend syntax validation passed.');
