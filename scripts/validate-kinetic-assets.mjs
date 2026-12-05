import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';

for (const name of ['assets/github-snake.svg','assets/github-snake-dark.svg']) {
  const text = readFileSync(name, 'utf8');
  assert.ok(statSync(name).size >= 300 && statSync(name).size < 2_000_000, name + ': implausible SVG size');
  assert.match(text, /^<svg\b/);
  assert.match(text, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.doesNotMatch(text, /<script\b|<!DOCTYPE|onload\s*=|onerror\s*=/i);
}
for (const [name,label] of [
  ['assets/quality-latency.json','quality latency'],
  ['assets/zero-defect-gate.json','zero-defect gate'],
  ['assets/kinetic-refresh.json','kinetic refresh']
]) {
  const raw=readFileSync(name,'utf8');
  assert.ok(raw.length > 40 && raw.length < 5000, name+': unexpected payload size');
  const data=JSON.parse(raw);
  assert.equal(data.schemaVersion,1,name+': schemaVersion');
  assert.equal(data.label,label,name+': label');
  assert.match(data.color,/^[0-9A-Fa-f]{6}$/,name+': color');
  assert.ok(typeof data.message==='string' && data.message.length > 0 && data.message.length < 90,name+': message');
  assert.equal(data.cacheSeconds,3600,name+': cacheSeconds');
}
console.log('PASS: five generated README assets match safe expected shapes');
