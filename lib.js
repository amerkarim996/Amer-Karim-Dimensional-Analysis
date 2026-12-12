// Amer Karim Dimensional Analysis - the base dimensions behind any SI unit, whether the two sides of a
// formula agree, and the dimension of the quantities the syllabus uses (no DOM)
(function (root) {
  'use strict';

  var BASE = ['M', 'L', 'T', 'I', 'K', 'N', 'J'];
  var BASE_AR = ['الكتلة', 'الطول', 'الزمن', 'شدة التيار', 'درجة الحرارة', 'كمية المادة', 'شدة الإضاءة'];
  var BASE_UNIT = ['kg', 'm', 's', 'A', 'K', 'mol', 'cd'];
  var DIM = BASE.length;

  function vec(m, l, t, i, k, n, j) {
    return [m || 0, l || 0, t || 0, i || 0, k || 0, n || 0, j || 0];
  }
  function zero() { return vec(); }

  function addDim(a, b, sign) {
    var s = sign === -1 ? -1 : 1, out = [], i;
    for (i = 0; i < DIM; i++) out.push(a[i] + s * b[i]);
    return out;
  }
  function scaleDim(a, k) {
    var out = [], i;
    for (i = 0; i < DIM; i++) out.push(a[i] * k);
    return out;
  }
  function isZero(a) {
    var i;
    for (i = 0; i < DIM; i++) if (a[i] !== 0) return false;
    return true;
  }

  var UNITS = {
    kg: vec(1), g: vec(1), m: vec(0, 1), s: vec(0, 0, 1), A: vec(0, 0, 0, 1),
    K: vec(0, 0, 0, 0, 1), mol: vec(0, 0, 0, 0, 0, 1), cd: vec(0, 0, 0, 0, 0, 0, 1),
    N: vec(1, 1, -2), J: vec(1, 2, -2), W: vec(1, 2, -3), Pa: vec(1, -1, -2),
    C: vec(0, 0, 1, 1), V: vec(1, 2, -3, -1), 'Ω': vec(1, 2, -3, -2), ohm: vec(1, 2, -3, -2),
    F: vec(-1, -2, 4, 2), H: vec(1, 2, -2, -2), T: vec(1, 0, -2, -1), Wb: vec(1, 2, -2, -1),
    Hz: vec(0, 0, -1), S: vec(-1, -2, 3, 2), Bq: vec(0, 0, -1), Gy: vec(0, 2, -2),
    Sv: vec(0, 2, -2), kat: vec(0, 0, -1, 0, 0, 1), lm: vec(0, 0, 0, 0, 0, 0, 1),
    lx: vec(0, -2, 0, 0, 0, 0, 1), rad: vec(), sr: vec(),
    min: vec(0, 0, 1), h: vec(0, 0, 1), L: vec(0, 3), l: vec(0, 3), t: vec(1),
    eV: vec(1, 2, -2), bar: vec(1, -1, -2), atm: vec(1, -1, -2), mmHg: vec(1, -1, -2),
    cal: vec(1, 2, -2), kcal: vec(1, 2, -2), Wh: vec(1, 2, -2), kWh: vec(1, 2, -2),
    '°C': vec(0, 0, 0, 0, 1), degC: vec(0, 0, 0, 0, 1), u: vec(1), Da: vec(1)
  };

  var PREFIXES = ['da', 'Y', 'Z', 'E', 'P', 'T', 'G', 'M', 'k', 'h', 'd', 'c', 'm', 'µ', 'u', 'n', 'p', 'f', 'a', 'z', 'y'];

  function unitDim(sym) {
    var d = resolve(sym, 0);
    if (!d) throw new Error('وحدة غير معروفة: ' + sym);
    return d;
  }

  // a run of letters may be one unit (Nm, kWh), a prefix plus a unit (mA, kJ, µF), or several units
  // written together (kgm), so try the whole run first and only then start splitting it
  function resolve(sym, depth) {
    if (!sym) return null;
    if (UNITS[sym]) return UNITS[sym].slice();
    var i, p, rest;
    for (i = 0; i < PREFIXES.length; i++) {
      p = PREFIXES[i];
      if (sym.length > p.length && sym.slice(0, p.length) === p) {
        rest = sym.slice(p.length);
        if (UNITS[rest]) return UNITS[rest].slice();
      }
    }
    if (depth < 3) {
      for (i = sym.length - 1; i >= 1; i--) {
        var left = resolve(sym.slice(0, i), depth + 1);
        if (!left) continue;
        var right = resolve(sym.slice(i), depth + 1);
        if (right) return addDim(left, right, 1);
      }
    }
    return null;
  }

  var SYMCHAR = /[A-Za-zµΩ°]/;

  function tokenize(src) {
    var s = String(src === null || src === undefined ? '' : src).replace(/\s+/g, ' ').trim();
    if (!s) throw new Error('اكتب وحدة أولاً');
    var toks = [], i = 0, ch, st;
    while (i < s.length) {
      ch = s.charAt(i);
      if (ch === ' ') { i++; continue; }
      if ('*·.×'.indexOf(ch) >= 0) { toks.push({ t: 'op', v: '*' }); i++; continue; }
      if (ch === '/') { toks.push({ t: 'op', v: '/' }); i++; continue; }
      if (ch === '(' || ch === ')') { toks.push({ t: ch }); i++; continue; }
      if (ch === '^') {
        i++;
        var sign = 1;
        if (s.charAt(i) === '-') { sign = -1; i++; } else if (s.charAt(i) === '+') { i++; }
        st = i;
        while (i < s.length && /[0-9]/.test(s.charAt(i))) i++;
        if (i === st) throw new Error('الأس بعد ^ لازم يكون عدد صحيح');
        toks.push({ t: 'pow', v: sign * parseInt(s.slice(st, i), 10) });
        continue;
      }
      if (/[0-9]/.test(ch)) {
        st = i;
        while (i < s.length && /[0-9]/.test(s.charAt(i))) i++;
        toks.push({ t: 'num', v: parseInt(s.slice(st, i), 10) });
        continue;
      }
      if (SYMCHAR.test(ch)) {
        st = i;
        while (i < s.length && SYMCHAR.test(s.charAt(i))) i++;
        toks.push({ t: 'unit', v: s.slice(st, i) });
        continue;
      }
      throw new Error('رمز غير مفهوم في الوحدة: ' + ch);
    }
    return toks;
  }

  function dimension(text) {
    var toks = tokenize(text), pos = 0;

    function factor() {
      var tk = toks[pos];
      if (!tk) throw new Error('الوحدة ناقصة عند النهاية');
      if (tk.t === '(') {
        pos++;
        var d = expr();
        if (!toks[pos] || toks[pos].t !== ')') throw new Error('قوس مفتوح بدون إغلاق');
        pos++;
        return power(d);
      }
      if (tk.t === 'unit') { pos++; return power(unitDim(tk.v)); }
      if (tk.t === 'num') { pos++; return power(zero()); }
      throw new Error('ترتيب غير صحيح في الوحدة: ' + (tk.v === undefined ? tk.t : tk.v));
    }
    function power(d) {
      if (toks[pos] && toks[pos].t === 'pow') {
        var e = toks[pos].v;
        pos++;
        return scaleDim(d, e);
      }
      return d;
    }
    function expr() {
      var d = factor(), tk, r;
      while (pos < toks.length) {
        tk = toks[pos];
        if (tk.t === 'op') {
          pos++;
          r = factor();
          d = addDim(d, r, tk.v === '/' ? -1 : 1);
        } else if (tk.t === 'unit' || tk.t === 'num' || tk.t === '(') {
          r = factor();
          d = addDim(d, r, 1);
        } else {
          break;
        }
      }
      return d;
    }

    var out = expr();
    if (pos < toks.length) throw new Error('في الوحدة جزء زيادة في الآخر');
    return out;
  }

  function format(d) {
    var parts = [], i, e;
    for (i = 0; i < DIM; i++) {
      e = d[i];
      if (e === 0) continue;
      parts.push(e === 1 ? BASE[i] : BASE[i] + '^' + e);
    }
    return parts.length ? parts.join(' ') : '1';
  }

  function siString(d) {
    var parts = [], i, e;
    for (i = 0; i < DIM; i++) {
      e = d[i];
      if (e === 0) continue;
      parts.push(e === 1 ? BASE_UNIT[i] : BASE_UNIT[i] + '^' + e);
    }
    return parts.length ? parts.join('·') : '1';
  }

  var SPEC = [
    ['مساحة', 'area', 'm^2'],
    ['حجم', 'volume', 'm^3'],
    ['سرعة', 'velocity', 'm/s'],
    ['عجلة', 'acceleration', 'm/s^2'],
    ['قوة', 'force', 'N'],
    ['وزن', 'weight', 'N'],
    ['شغل', 'work', 'J'],
    ['طاقة', 'energy', 'J'],
    ['حرارة', 'heat', 'J'],
    ['عزم', 'torque', 'N*m'],
    ['قدرة', 'power', 'W'],
    ['ضغط', 'pressure', 'Pa'],
    ['كثافة', 'density', 'kg/m^3'],
    ['كمية الحركة', 'momentum', 'kg*m/s'],
    ['الدفع', 'impulse', 'N*s'],
    ['تردد', 'frequency', 'Hz'],
    ['شدة الصوت', 'sound intensity', 'W/m^2'],
    ['الحرارة النوعية', 'specific heat capacity', 'J/(kg*K)'],
    ['الحرارة الكامنة', 'latent heat', 'J/kg'],
    ['ثابت النابض', 'spring constant', 'N/m'],
    ['معامل المرونة', 'Young modulus', 'N/m^2'],
    ['اللزوجة', 'dynamic viscosity', 'Pa*s'],
    ['التوتر السطحي', 'surface tension', 'N/m'],
    ['التوصيل الحراري', 'thermal conductivity', 'W/(m*K)'],
    ['المقاومة النوعية', 'resistivity', 'Ω*m'],
    ['شحنة كهربية', 'electric charge', 'C'],
    ['فرق الجهد', 'potential difference', 'V'],
    ['شدة المجال الكهربي', 'electric field', 'V/m'],
    ['مقاومة كهربية', 'resistance', 'Ω'],
    ['سعة المكثف', 'capacitance', 'F'],
    ['معامل الحث', 'inductance', 'H'],
    ['الفيض المغناطيسي', 'magnetic flux', 'Wb'],
    ['كثافة الفيض', 'flux density', 'T'],
    ['ثابت الجذب العام', 'gravitational constant', 'N*m^2/kg^2'],
    ['ثابت بلانك', 'Planck constant', 'J*s'],
    ['ثابت الغازات', 'molar gas constant', 'J/(mol*K)'],
    ['ثابت بولتزمان', 'Boltzmann constant', 'J/K'],
    ['السرعة الزاوية', 'angular velocity', 'rad/s'],
    ['كمية المادة', 'amount of substance', 'mol'],
    ['نشاط إشعاعي', 'radioactivity', 'Bq']
  ];

  var QUANTITIES = [], i, q, d;
  for (i = 0; i < SPEC.length; i++) {
    q = SPEC[i];
    try {
      d = dimension(q[2]);
    } catch (e) {
      continue;
    }
    QUANTITIES.push({ ar: q[0], en: q[1], unit: q[2], dim: d, text: format(d), si: siString(d) });
  }

  function quantities() {
    var out = [], i;
    for (i = 0; i < QUANTITIES.length; i++) out.push(QUANTITIES[i]);
    return out;
  }

  function describe(d) {
    var i;
    if (isZero(d)) return 'كمية بلا وحدة (عدد)';
    for (i = 0; i < QUANTITIES.length; i++) {
      if (format(QUANTITIES[i].dim) === format(d)) return QUANTITIES[i].ar;
    }
    return 'كمية مركبة غير مسماة';
  }

  function quantity(name) {
    var key = String(name === null || name === undefined ? '' : name).trim().toLowerCase(), i;
    if (!key) throw new Error('اكتب اسم الكمية');
    for (i = 0; i < QUANTITIES.length; i++) {
      if (QUANTITIES[i].ar === key || QUANTITIES[i].en.toLowerCase() === key) {
        return {
          ar: QUANTITIES[i].ar,
          en: QUANTITIES[i].en,
          unit: QUANTITIES[i].unit,
          text: QUANTITIES[i].text,
          si: QUANTITIES[i].si,
          dim: QUANTITIES[i].dim.slice()
        };
      }
    }
    throw new Error('كمية غير معروفة: ' + name);
  }

  function report(text) {
    var d = dimension(text);
    return {
      input: String(text),
      dim: d,
      text: format(d),
      si: siString(d),
      name: describe(d),
      dimensionless: isZero(d)
    };
  }

  function check(left, right) {
    var l = dimension(left), r = dimension(right);
    var diff = addDim(l, r, -1);
    return {
      left: format(l),
      right: format(r),
      difference: format(diff),
      consistent: isZero(diff),
      leftSi: siString(l),
      rightSi: siString(r),
      leftName: describe(l),
      rightName: describe(r)
    };
  }

  var api = {
    BASE: BASE,
    BASE_AR: BASE_AR,
    BASE_UNIT: BASE_UNIT,
    dimension: dimension,
    report: report,
    check: check,
    format: format,
    siString: siString,
    describe: describe,
    quantity: quantity,
    quantities: quantities,
    unitInfo: function (sym) {
      var d = unitDim(String(sym).trim());
      return { symbol: String(sym).trim(), dim: d, text: format(d), si: siString(d), name: describe(d) };
    }
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.DimensionalAnalysis = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);