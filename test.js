// run: node test.js
const assert = require('assert');
const html = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
const logic = html.match(/\/\/ <logic>([\s\S]*?)\/\/ <\/logic>/)[1];
const { TIERS, LEVELS, summarize } = new Function(logic + 'return { TIERS, LEVELS, summarize };')();

assert.deepStrictEqual(TIERS.map(t => t.price), [6000, 3000, 800]);
assert.deepStrictEqual(summarize([]), { total: 0, message: '' });
assert.deepStrictEqual(summarize([{ group: 'Collection', name: '   ', price: 3000 }]), { total: 0, message: '' });

const r = summarize([
  { group: 'ปี 2026', name: ' A ', price: 6000 },
  { group: 'เกิน 10 คลิป', name: 'B', price: 800 },
], ' student@gmail.com ');
assert.strictEqual(r.total, 6800);
assert.strictEqual(r.message, [
  'ต้องการเรียน:',
  '- A (ปี 2026) 6,000 บาท',
  '- B (เกิน 10 คลิป) 800 บาท',
  'รวม 6,800 บาท',
  'อีเมล Google ที่ใช้เรียน: student@gmail.com',
  '(แนบสลิปโอนเงิน)',
].join('\n'));
// every listed class must be reachable through the level filter
assert.deepStrictEqual(LEVELS, ['ประถมต้น', 'ประถมปลาย', 'มัธยมต้น', 'มัธยมปลาย', 'รวมข้อสอบ/อื่นๆ']);
for (const [name, level] of TIERS.flatMap((t) => t.classes)) {
  assert.ok(name && LEVELS.includes(level), `no level: ${name}`);
}
const all = TIERS.flatMap((t) => t.classes.map(([name]) => name));
assert.strictEqual(all.length, 60);
assert.strictEqual(new Set(all).size, all.length, 'duplicate class name');
// classes named with a leading '-' have fewer than 10 clips and are not for sale
assert.deepStrictEqual(all.filter((n) => n.trim().startsWith('-')), []);
// view counter: same GoatCounter site as learn-with-Math-Wizard, loaded async so a blocked tracker never breaks the page
assert.match(html, /<script[^>]*data-goatcounter="https:\/\/learnmathwizard\.goatcounter\.com\/count"[^>]*async[^>]*src="https:\/\/gc\.zgo\.at\/count\.js"/);
console.log('ok');
