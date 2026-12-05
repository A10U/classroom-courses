// run: node test.js
const assert = require('assert');
const html = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
const logic = html.match(/\/\/ <logic>([\s\S]*?)\/\/ <\/logic>/)[1];
const { TIERS, summarize } = new Function(logic + 'return { TIERS, summarize };')();

assert.deepStrictEqual(TIERS.map(t => t.price), [10000, 3000, 800]);
assert.deepStrictEqual(summarize([]), { total: 0, message: '' });
assert.deepStrictEqual(summarize([{ group: 'Collection', name: '   ', price: 3000 }]), { total: 0, message: '' });

const r = summarize([
  { group: 'ปี 2026', name: ' A ', price: 10000 },
  { group: 'เกิน 10 คลิป', name: 'B', price: 800 },
]);
assert.strictEqual(r.total, 10800);
assert.strictEqual(r.message, [
  'ต้องการเรียน:',
  '- A (ปี 2026) 10,000 บาท',
  '- B (เกิน 10 คลิป) 800 บาท',
  'รวม 10,800 บาท',
  'อีเมล Google ที่ใช้เรียน: ',
  '(แนบสลิปโอนเงิน)',
].join('\n'));
console.log('ok');
