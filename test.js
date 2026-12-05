// run: node test.js
const assert = require('assert');
const html = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
const logic = html.match(/\/\/ <logic>([\s\S]*?)\/\/ <\/logic>/)[1];
const { TIERS, LEVELS, summarize } = new Function(logic + 'return { TIERS, LEVELS, summarize };')();

assert.deepStrictEqual(TIERS.map(t => t.price), [10000, 3000, 800]);
assert.deepStrictEqual(summarize([]), { total: 0, message: '' });
assert.deepStrictEqual(summarize([{ group: 'Collection', name: '   ', price: 3000 }]), { total: 0, message: '' });

const r = summarize([
  { group: 'ปี 2026', name: ' A ', price: 10000 },
  { group: 'เกิน 10 คลิป', name: 'B', price: 800 },
], ' student@gmail.com ');
assert.strictEqual(r.total, 10800);
assert.strictEqual(r.message, [
  'ต้องการเรียน:',
  '- A (ปี 2026) 10,000 บาท',
  '- B (เกิน 10 คลิป) 800 บาท',
  'รวม 10,800 บาท',
  'อีเมล Google ที่ใช้เรียน: student@gmail.com',
  '(แนบสลิปโอนเงิน)',
].join('\n'));
// every listed class must be reachable through the level filter
assert.deepStrictEqual(LEVELS, ['ประถมต้น', 'ประถมปลาย', 'มัธยมต้น', 'มัธยมปลาย', 'รวมข้อสอบ/อื่นๆ']);
for (const [name, level] of TIERS.flatMap((t) => t.classes)) {
  assert.ok(name && LEVELS.includes(level), `no level: ${name}`);
}
console.log('ok');
