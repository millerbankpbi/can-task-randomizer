// Run: node test.js
const assert = require('assert');
const R = require('./randomizer.js');

let n = 0;
for (let seed = 1; seed <= 5000; seed++) {
  for (const endMode of ['same', 'random']) {
    const t = R.makeTask({ points: 8, cans: 3, start: null, endMode, plates: true }, R.rng(seed));
    const used = [t.start, ...t.moves.map(m => m.from), ...t.moves.map(m => m.to)];
    assert.strictEqual(new Set(used).size, 7, 'all points distinct');
    used.forEach(p => assert.ok(p >= 1 && p <= 8));
    t.moves.forEach(m => assert.ok(R.PLATES.includes(m.plate)));
    if (endMode === 'same') assert.strictEqual(t.end, t.start);
    else assert.ok(!t.moves.some(m => m.to === t.end), 'end not on a placed can');
    n++;
  }
}
// Same seed gives the same task.
const a = R.toText(R.makeTask({ points: 8, cans: 3, start: 1, endMode: 'same', plates: false }, R.rng(42)));
const b = R.toText(R.makeTask({ points: 8, cans: 3, start: 1, endMode: 'same', plates: false }, R.rng(42)));
assert.strictEqual(a, b);
assert.ok(a.startsWith('เริ่มที่ 1') && a.endsWith('กลับ 1'));
// Fixed start honoured; too few points rejected.
assert.strictEqual(R.makeTask({ points: 8, cans: 3, start: 5, endMode: 'same' }, R.rng(7)).start, 5);
assert.throws(() => R.makeTask({ points: 6, cans: 3, start: null, endMode: 'same' }, R.rng(1)));
console.log(`ok: ${n} random tasks checked\n\nexample:\n${a}`);
