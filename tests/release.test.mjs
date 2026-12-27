import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('regular release manifest points to published latest release and version-matched archive', () => {
  const module = JSON.parse(readFileSync(new URL('../module.json', import.meta.url)));
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
  const repo = 'https://github.com/OCDrummer/Symbaroum-Encounter-Console';
  assert.equal(module.version, pkg.version);
  assert.match(module.version, /^\d+\.\d+\.\d+$/);
  assert.equal(module.manifest, repo + '/releases/latest/download/module.json');
  assert.equal(module.download, repo + '/releases/download/v' + module.version + '/symbaroum-encounter-console.zip');
  assert.equal(module.compatibility.verified, '13');
});
