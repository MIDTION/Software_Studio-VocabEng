const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

function open() {
  const path = join(__dirname, 'index.html');
  assert.ok(existsSync(path), 'Learning Map prototype has not been created');
  const html = readFileSync(path, 'utf8');
  const elements = [...html.matchAll(/id="([\w-]+)"/g)].map(([, id]) => [id, {
    hidden: false, textContent: '', dataset: {}, attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(type, fn) { this[type] = fn; },
  }]);
  const dom = Object.fromEntries(elements);
  runInNewContext(html.match(/<script>([\s\S]+)<\/script>/)[1], {
    document: { getElementById: id => dom[id] },
  });
  return dom;
}

test('new learner starts on Present simple', () => {
  const d = open();
  assert.equal(d.lesson.textContent, 'Present simple');
  assert.equal(d['lesson-action'].textContent, 'เริ่มบทแรก →');
  assert.equal(d['grammar-status'].textContent, 'แนะนำให้เริ่ม');
  assert.equal(d.progress.textContent, '0 / 2 บท');
});

test('returning learner sees Campus calls and the completed lesson', () => {
  const d = open();
  d.returning.click();
  assert.equal(d.returning.attributes['aria-pressed'], 'true');
  assert.equal(d.lesson.textContent, 'Campus calls');
  assert.equal(d['lesson-action'].textContent, 'เริ่มฝึกฟัง →');
  assert.equal(d['grammar-status'].textContent, 'จบแล้ว');
  assert.equal(d.progress.textContent, '1 / 2 บท');
});

test('primary action opens a lesson handoff and can return to the map', () => {
  const d = open();
  d.returning.click();
  d['lesson-action'].click();
  assert.equal(d.handoff.hidden, false);
  assert.match(d['handoff-title'].textContent, /Campus calls/);
  d['back-map'].click();
  assert.equal(d.handoff.hidden, true);
});
