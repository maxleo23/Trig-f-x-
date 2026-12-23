// Ponytail check: one small saved test for the risky logic (quiz flow +
// anti-cheat lock + question pool). Run: node tests/app.test.js
'use strict';
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const root = __dirname + '/..';

class El {
  constructor(id = '') {
    this.id = id; this.children = []; this.dataset = {}; this.style = {};
    this._html = ''; this.textContent = ''; this.disabled = false;
    this.classList = {
      _s: new Set(),
      add: c => this.classList._s.add(c),
      remove: c => this.classList._s.delete(c),
      contains: c => this.classList._s.has(c),
      toggle: (c, on) => { on ? this.classList._s.add(c) : this.classList._s.delete(c); return !!on; }
    };
  }
  set innerHTML(v) {
    this._html = v; this.children = [];
    for (const m of String(v).matchAll(/data-i="(\d+)"/g)) {
      const b = new El(); b.dataset.i = m[1]; b.className = 'optionBtn';
      this.children.push(b);
    }
  }
  get innerHTML() { return this._html; }
  setAttribute(k, v) { this[k] = v; }
  appendChild(c) { this.children.push(c); return c; }
  append(...cs) { this.children.push(...cs); }
  querySelector() { return new El(); }
  querySelectorAll(sel) {
    return this.children.filter(c => sel === '.optionBtn' && c.className === 'optionBtn');
  }
  remove() {}
}
const els = {};
const tabBtns = ['formulas', 'flashcards', 'practice'].map(t => {
  const b = new El(); b.dataset.tab = t; return b;
});
const store = new Map();
const ctx = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  alert: () => {}, confirm: () => true,
  navigator: { clipboard: { writeText: async () => {} } },
  localStorage: {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  },
  document: {
    body: new El('body'),
    getElementById: id => (els[id] ??= new El(id)),
    createElement: () => new El(),
    querySelector: () => null,
    querySelectorAll: sel =>
      sel === '.tabBtn' ? tabBtns : sel === '.tab' ? [new El(), new El(), new El()] : []
  }
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(root + '/formulas.js', 'utf8') +
  '\n;globalThis.QUESTIONS = QUESTIONS; globalThis.FORMULAS = FORMULAS;', ctx);
vm.runInContext(fs.readFileSync(root + '/app.js', 'utf8'), ctx);

// Question pool: honest counts, valid answer keys, no duplicate options.
assert.strictEqual(ctx.QUESTIONS.length, 25);
for (const q of ctx.QUESTIONS) {
  assert.ok(q.ans >= 0 && q.ans < q.options.length, 'ans in range: ' + q.q);
  assert.strictEqual(new Set(q.options).size, q.options.length, 'dup options: ' + q.q);
}
assert.ok(Object.values(ctx.FORMULAS).flat().length >= 20, 'formula pool');

// Start 10-Q quiz: anti-cheat lock on, formulas wiped from DOM.
els.startQuiz.onclick();
assert.strictEqual(els.formulasTab.disabled, true, 'formulas locked');
assert.strictEqual(els.flashTab.disabled, true, 'flashcards locked');
assert.strictEqual(els.formulas.innerHTML, '', 'formulas wiped');
assert.strictEqual(els.progress.textContent, 'Q 1/10');

// Answer all 10 (first option each time) -> results + unlock + PB saved.
for (let i = 0; i < 10; i++) {
  const opts = els.optionsBox.querySelectorAll('.optionBtn');
  assert.ok(opts.length >= 2, 'options rendered Q' + (i + 1));
  opts[0].onclick();
  els.submitBtn.onclick();
}
assert.match(els.scoreText.textContent, /^Score: \d+\/10 \(\d+%\)$/);
assert.strictEqual(els.formulasTab.disabled, false, 'unlocked after finish');
assert.ok(JSON.parse(store.get('pb')).quiz, 'PB saved');
assert.ok(els.reviewBox.innerHTML.includes('Review'), 'review rendered');

// Icon sizing regression (v1.0.4 chevrons rendered 324px: svg with no
// width/height defaults to 300x150). CSS must guard every svg + chevron.
const css = fs.readFileSync(root + '/style.css', 'utf8');
assert.match(css, /^svg \{ width: 20px; height: 20px;/m, 'global svg size guard');
assert.match(css, /\.card-header \.chev \{ width: 20px; height: 20px;/, 'chevron sized');

console.log('app.test.js: all checks passed');

// Responsive regression (v1.0.6): fluid tokens + breakpoints must stay.
for (const needle of [
  '--page-pad: clamp(', 'overflow-x: clip', 'env(safe-area-inset-left)',
  '@media (max-width: 380px)', '@media (max-width: 340px)',
  '@media (min-width: 600px)', '@media (min-width: 768px)',
  '@media (max-height: 500px) and (orientation: landscape)',
  'grid-template-columns: repeat(3, minmax(0, 1fr))', '.tabBtn { min-width: 0;'
]) assert.ok(css.includes(needle), 'responsive rule missing: ' + needle);
// No fixed pixel width wider than the smallest supported screen (320px),
// except the 720px max-width column cap.
for (const m of css.replace(/@media[^}]+/g,'').matchAll(/(?<![-\w])width:\s*(\d+)px/g))
  assert.ok(+m[1] <= 320, 'fixed width too wide for 320px: ' + m[0]);
console.log('responsive checks passed');

// Tab-label truncation regression (v1.0.7): at 381-440px the fluid tab
// font outgrew the tab once full chrome (20px icon, 8px gap/padding)
// returned at 381, clipping "Flashcards" to "Flashca…". Compact tab
// chrome must cover the whole band up to 440px, subtitle included.
const band440 = css.match(/@media \(max-width: 440px\) \{([\s\S]*?)\n\}/);
assert.ok(band440, '440px compact-tab band missing (Flashcards truncation)');
for (const needle of [
  'nav { gap: var(--space-1); }',
  '.tabBtn { gap: 4px; padding-left: 4px; padding-right: 4px; }',
  '.tabBtn .icon { width: 16px; height: 16px; }',
  '.brandSub { font-size: 12px; }'
]) assert.ok(band440[1].includes(needle), '440px band rule missing: ' + needle);
console.log('tab truncation checks passed');
