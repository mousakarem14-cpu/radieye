// Execute the real index.html switch helper against a mocked URL location.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('function switchBody(');
assert.notEqual(start, -1, 'switchBody helper exists');
const brace = html.indexOf('{', start);
let depth = 0, end = -1;
for (let i = brace; i < html.length; i++) {
  if (html[i] === '{') depth++;
  else if (html[i] === '}' && --depth === 0) { end = i + 1; break; }
}
assert.ok(end > brace, 'switchBody helper has balanced braces');
const helper = html.slice(start, end);

function run(search, to, returnToLab) {
  const location = { search };
  const invoke = new Function('location', 'URLSearchParams', 'to', 'returnToLab',
    `${helper}; switchBody(to, returnToLab); return location.search;`);
  return new URLSearchParams(invoke(location, URLSearchParams, to, returnToLab));
}

const femaleLab = run('?foo=bar&lab=1&sex=male', 'female', true);
assert.equal(femaleLab.get('sex'), 'female');
assert.equal(femaleLab.get('rig'), '1');
assert.equal(femaleLab.get('lab'), '1');
assert.equal(femaleLab.get('foo'), 'bar');
console.log('[OK] female Body Lab switch opts into rig and preserves the lab route');

const male = run('?foo=bar&lab=1&sex=female&rig=1', 'male', false);
assert.equal(male.get('sex'), 'male');
assert.equal(male.has('rig'), false);
assert.equal(male.has('lab'), false);
assert.equal(male.get('foo'), 'bar');
console.log('[OK] male switch clears female rig and lab flags while preserving unrelated parameters');

const femaleMain = run('?foo=bar&sex=male', 'female', false);
assert.equal(femaleMain.get('sex'), 'female');
assert.equal(femaleMain.get('rig'), '1');
assert.equal(femaleMain.has('lab'), false);
assert.equal(femaleMain.get('foo'), 'bar');
console.log('[OK] main female switch opts into rig without forcing Body Lab');
