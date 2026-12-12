import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import D from '../lib.js';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const libSource = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');

test('the base units and the prefixes in front of them', () => {
  assert.equal(D.report('m').text, 'L');
  assert.equal(D.report('km').text, 'L');
  assert.equal(D.report('cm').text, 'L');
  assert.equal(D.report('mm').text, 'L');
  assert.equal(D.report('kg').text, 'M');
  assert.equal(D.report('g').text, 'M');
  assert.equal(D.report('s').text, 'T');
  assert.equal(D.report('ms').text, 'T');
  assert.equal(D.report('min').text, 'T');
  assert.equal(D.report('A').text, 'I');
  assert.equal(D.report('mA').text, 'I');
  assert.equal(D.report('K').text, 'K');
  assert.equal(D.report('mol').text, 'N');
  assert.equal(D.report('cd').text, 'J');
  assert.equal(D.report('L').text, 'L^3');
  assert.equal(D.report('kJ').text, 'M L^2 T^-2');
  assert.equal(D.report('MW').text, 'M L^2 T^-3');
  assert.equal(D.report('µF').text, 'M^-1 L^-2 T^4 I^2');
});

test('the derived units that carry a name of their own', () => {
  assert.equal(D.report('N').text, 'M L T^-2');
  assert.equal(D.report('J').text, 'M L^2 T^-2');
  assert.equal(D.report('W').text, 'M L^2 T^-3');
  assert.equal(D.report('Pa').text, 'M L^-1 T^-2');
  assert.equal(D.report('C').text, 'T I');
  assert.equal(D.report('V').text, 'M L^2 T^-3 I^-1');
  assert.equal(D.report('Ω').text, 'M L^2 T^-3 I^-2');
  assert.equal(D.report('ohm').text, 'M L^2 T^-3 I^-2');
  assert.equal(D.report('F').text, 'M^-1 L^-2 T^4 I^2');
  assert.equal(D.report('H').text, 'M L^2 T^-2 I^-2');
  assert.equal(D.report('T').text, 'M T^-2 I^-1');
  assert.equal(D.report('Wb').text, 'M L^2 T^-2 I^-1');
  assert.equal(D.report('Hz').text, 'T^-1');
  assert.equal(D.report('S').text, 'M^-1 L^-2 T^3 I^2');
  assert.equal(D.unitInfo('Wb').si, 'kg·m^2·s^-2·A^-1');
});

test('compound units, spaces, powers and brackets', () => {
  assert.equal(D.report('kg*m/s^2').text, 'M L T^-2');
  assert.equal(D.report('kg m s^-2').text, 'M L T^-2');
  assert.equal(D.report('m/s^2').text, 'L T^-2');
  assert.equal(D.report('J/(kg*K)').text, 'L^2 T^-2 K^-1');
  assert.equal(D.report('(m/s)^2').text, 'L^2 T^-2');
  assert.equal(D.report('N*m').text, 'M L^2 T^-2');
  assert.equal(D.report('Nm').text, 'M L^2 T^-2');
  assert.equal(D.report('kgm').text, 'M L');
  assert.equal(D.report('W/(m*K)').text, 'M L T^-3 K^-1');
  assert.equal(D.report('1/s').text, 'T^-1');
  assert.equal(D.report('V/m').text, 'M L T^-3 I^-1');
  assert.equal(D.report('N*m^2/kg^2').text, 'M^-1 L^3 T^-2');
  assert.equal(D.report('kg·m/s²'.replace('²', '^2')).text, 'M L T^-2');
});

test('the two sides of a formula: the ones that agree and the ones that do not', () => {
  const same = [['N', 'kg*m/s^2'], ['J', 'N*m'], ['W', 'J/s'], ['Pa', 'N/m^2'], ['V', 'W/A'],
    ['Ω', 'V/A'], ['F', 'C/V'], ['T', 'Wb/m^2'], ['J/(kg*K)', 'm^2/s^2/K'], ['J*s', 'kg*m^2/s'],
    ['W/m^2', 'kg/s^3'], ['C', 'A*s'], ['Hz', '1/s']];
  for (const [a, b] of same) {
    const r = D.check(a, b);
    assert.equal(r.consistent, true, `${a} should match ${b}, difference ${r.difference}`);
    assert.equal(r.difference, '1');
  }
  const no = D.check('J', 'N');
  assert.equal(no.consistent, false);
  assert.equal(no.difference, 'L');
  assert.equal(no.leftName, 'شغل');
  assert.equal(no.rightName, 'قوة');
  const no2 = D.check('N', 'kg*m');
  assert.equal(no2.consistent, false);
  assert.equal(no2.difference, 'T^-2');
  const no3 = D.check('V', 'A*Ω^2');
  assert.equal(no3.consistent, false);
});

test('the quantities the syllabus uses, by Arabic name and by English name', () => {
  assert.equal(D.quantity('المقاومة النوعية').unit, 'Ω*m');
  assert.equal(D.quantity('resistivity').unit, 'Ω*m');
  assert.equal(D.quantity('  المقاومة النوعية  ').text, 'M L^3 T^-3 I^-2');
  assert.equal(D.quantity('force').text, 'M L T^-2');
  assert.equal(D.quantity('الحرارة الكامنة').text, 'L^2 T^-2');
  assert.equal(D.quantity('ثابت بولتزمان').text, 'M L^2 T^-2 K^-1');
  const all = D.quantities();
  assert.ok(all.length >= 35, `only ${all.length} quantities`);
  for (const q of all) {
    assert.equal(D.format(D.dimension(q.unit)), q.text, `${q.ar} disagrees with its own unit`);
    assert.ok(q.si.length > 0);
  }
});

test('naming a set of dimensions back into a quantity', () => {
  assert.equal(D.describe(D.dimension('N')), 'قوة');
  assert.equal(D.describe(D.dimension('m^3')), 'حجم');
  assert.equal(D.describe(D.dimension('kg*m/s')), 'كمية الحركة');
  assert.equal(D.describe(D.dimension('1')), 'كمية بلا وحدة (عدد)');
  assert.equal(D.describe(D.dimension('kg*m^5')), 'كمية مركبة غير مسماة');
  assert.equal(D.format(D.dimension('1')), '1');
  assert.equal(D.siString(D.dimension('N')), 'kg·m·s^-2');
  assert.equal(D.siString(D.dimension('1')), '1');
  assert.equal(D.report('1').dimensionless, true);
  assert.equal(D.report('N').dimensionless, false);
});

test('what the tool refuses instead of guessing', () => {
  assert.throws(() => D.dimension(''), /اكتب وحدة/);
  assert.throws(() => D.dimension('   '), /اكتب وحدة/);
  assert.throws(() => D.dimension('xyz'), /وحدة غير معروفة/);
  assert.throws(() => D.dimension('m/'), /ناقصة/);
  assert.throws(() => D.dimension('(m/s'), /قوس مفتوح/);
  assert.throws(() => D.dimension('m)'), /جزء زيادة/);
  assert.throws(() => D.dimension('m^'), /الأس/);
  assert.throws(() => D.dimension('m%'), /رمز غير مفهوم/);
  assert.throws(() => D.quantity(''), /اكتب اسم الكمية/);
  assert.throws(() => D.quantity('سرعة الضوء'), /كمية غير معروفة/);
});

test('the library on its own, with no module around it, and the page wired to it', () => {
  const sandbox = {};
  vm.runInNewContext(libSource, sandbox);
  assert.ok(sandbox.DimensionalAnalysis, 'the global was not defined in a bare context');
  const bare = sandbox.DimensionalAnalysis;
  assert.equal(bare.check('N', 'kg*m/s^2').consistent, true);
  assert.equal(bare.check('J', 'N').consistent, false);
  assert.equal(bare.quantities().length, D.quantities().length);

  assert.match(page, /src="lib\.js"/);
  assert.match(page, /Amer Karim/);
  assert.match(page, /DimensionalAnalysis/);
  assert.match(page, /class="ltr"/);
  assert.match(page, /unicode-bidi/);
  assert.match(page, /dir="rtl"/);
  const used = new Set();
  for (const m of page.matchAll(/\bD\.([A-Za-z]+)\(/g)) used.add(m[1]);
  assert.ok(used.size >= 4, 'the page barely calls the library');
  for (const name of used) {
    assert.equal(typeof D[name], 'function', `the page calls D.${name} and the library has no such function`);
  }
  assert.match(page, /id="checkout"/);
  assert.match(page, /id="unitout"/);
  assert.match(page, /id="qtable"/);
});