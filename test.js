// run: node test.js
const assert = require('assert');
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const logic = html.match(/\/\/ <logic>([\s\S]*?)\/\/ <\/logic>/)[1];
const { TIERS, LEVELS, SAMPLES, summarize } = new Function(logic + 'return { TIERS, LEVELS, SAMPLES, summarize };')();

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
// Every class needs a level and its own standalone YouTube preview.
assert.deepStrictEqual(LEVELS, ['ประถมต้น', 'ประถมปลาย', 'มัธยมต้น', 'มัธยมปลาย', 'รวมข้อสอบ/อื่นๆ']);
const classes = TIERS.flatMap(t => t.classes);
const previewIds = new Set();
for (const [name, level, videoId] of classes) {
  assert.ok(name && LEVELS.includes(level), `no level: ${name}`);
  assert.match(videoId, /^[\w-]{11}$/, `missing or invalid preview: ${name}`);
  assert.ok(!previewIds.has(videoId), `duplicate class preview: ${name}`);
  previewIds.add(videoId);
}
const all = classes.map(([name]) => name);
assert.deepStrictEqual(TIERS.map(t => t.classes.length), [5, 10, 161]);
assert.strictEqual(new Set(all).size, all.length, 'duplicate class name');
const collection = TIERS.find(t => t.name === 'Collection');
assert.strictEqual(collection.price, 3000);
assert.ok(collection.classes.some(([name, level]) => name === 'สอวน. Collection 2' && level === 'มัธยมปลาย'));
const standard = TIERS.find(t => t.price === 800);
for (const name of [
  'สพฐ. ม.ต้น รอบที่ 1 ชุดที่ 9 ปี 2556-2557',
  'ข้อสอบสมาคมคณิต MATH - ENG ระดับประถมศึกษาปีที่ 5',
  'ข้อสอบสมาคมคณิตศาสตร์ มัธยมศึกษาตอนปลาย ปี 2545',
  'A-Level',
  'PLK ปี 2550 ชุดที่ 2',
]) {
  assert.ok(standard.classes.some(([course]) => course === name), `missing 800 baht class: ${name}`);
}
// classes named with a leading '-' have fewer than 10 clips and are not for sale
assert.deepStrictEqual(all.filter((n) => n.trim().startsWith('-')), []);
// Link previews must work from the static HTML, including for apps that use the first image.
const site = 'https://a10u.github.io/classroom-courses/';
const preview = 'promo/classroom-share.jpg';
function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/\s([\w-]+)\s*=\s*(["'])(.*?)\2/gs)]
    .map(([, key, , value]) => [key, value]));
}
const head = html.split('</head>')[0];
const links = head.match(/<link\b[^>]*>/g).map(attributes);
assert.strictEqual(links.find(link => link.rel === 'canonical')?.href, site);
const meta = head.match(/<meta\b[^>]*>/g).map(attributes);
for (const [key, value] of Object.entries({
  'og:image': site + preview, 'og:image:width': '1200', 'og:image:height': '630',
  'twitter:image': site + preview, 'twitter:card': 'summary_large_image',
})) {
  const values = meta.filter(m => (m.property || m.name) === key).map(m => m.content);
  assert.deepStrictEqual(values, [value], key);
}
const images = html.match(/<img\b[^>]*>/g);
assert.ok(html.match(/<header\b[\s\S]*?<\/header>/)[0].includes(images[0]));
assert.strictEqual(attributes(images[0]).src, 'promo/math-wizard.webp');
const pay = html.match(/<section\b[^>]*\sid=["']pay["'][^>]*>[\s\S]*?<\/section>/)[0];
assert.match(pay, /<img\b[^>]*\ssrc=["']qr\.jpg["']/);
for (const src of [preview, ...images.map(tag => attributes(tag).src)]) {
  if (src.startsWith('promo/')) assert.ok(fs.statSync(__dirname + '/' + src).size > 0, src);
}
// view counter: same GoatCounter site as learn-with-Math-Wizard, loaded async so a blocked tracker never breaks the page
assert.match(html, /<script[^>]*data-goatcounter="https:\/\/learnmathwizard\.goatcounter\.com\/count"[^>]*async[^>]*src="https:\/\/gc\.zgo\.at\/count\.js"/);
// sample videos: every level has some, ids look like YouTube ids and are not repeated
assert.deepStrictEqual(SAMPLES.map(([level]) => level), LEVELS);
const vids = SAMPLES.flatMap(([, v]) => v);
for (const [id, title] of vids) assert.ok(/^[\w-]{11}$/.test(id) && title.trim(), `bad sample: ${id}`);
assert.ok(SAMPLES.every(([, v]) => v.length > 0));
assert.strictEqual(new Set(vids.map(([id]) => id)).size, vids.length, 'duplicate sample video');
// free game promo links to the Math Wizard Quest site and opens safely in a new tab
assert.match(html, /<a[^>]*href="https:\/\/a10u\.github\.io\/learn-with-Math-Wizard\/"[^>]*target="_blank"[^>]*rel="noopener"/);
// header shortcuts reach the samples and game sections
for (const id of ['samples', 'game']) assert.ok(html.includes(`<a href="#${id}">`) && html.includes(`id="${id}"`), `no shortcut: ${id}`);
// order and LINE-click events carry no personal data and tolerate a blocked tracker
assert.ok(html.includes("window.goatcounter?.count?.({ path, event: true })"));
assert.ok(html.includes("track(`classroom/order/${$('total')") && html.includes("track('classroom/line-click')"));
assert.ok(!/track\([^)]*email/.test(html), 'email must never be tracked');
console.log('ok');
