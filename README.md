# Amer Karim — Dimensional Analysis

Every unit in the syllabus broken into the seven base dimensions, the two sides of a formula compared
against each other, and the dimension of the quantities the course keeps using. Written for Thanawiya
Amma physics, maths and chemistry, where a wrong unit in the answer costs marks even when the number is right.

Live page: <https://amerkarim996.github.io/Amer-Karim-Dimensional-Analysis/>

Repo: <https://github.com/amerkarim996/Amer-Karim-Dimensional-Analysis>

Every number and every dimension string on the page comes from `lib.js`, the same file the test suite runs,
so the page and the tests cannot drift apart.

## What it does

- **Two sides of a formula.** Type `N` on one side and `kg*m/s^2` on the other and the page says whether the
  dimensions agree, prints the dimension of each side, and when they disagree prints the difference, so the
  missing power is visible instead of just "wrong". For example `J` against `N` gives a difference of `L`.
- **One unit, unpacked.** `J/(kg*K)` comes back as `L^2 T^-2 K^-1`, in base units as `m^2·s^-2·K^-1`, and
  named as the specific heat capacity, which is the quantity the exam asks about.
- **A quantity by name.** Type the Arabic name (`المقاومة النوعية`) or the English one (`resistivity`) and the
  page gives its unit and its dimensions.
- **The table.** Forty quantities the syllabus uses, each with its unit and its base dimensions.

## The seven base dimensions

| Symbol | Base quantity | Unit |
| --- | --- | --- |
| M | mass | kg |
| L | length | m |
| T | time | s |
| I | electric current | A |
| K | temperature | K |
| N | amount of substance | mol |
| J | luminous intensity | cd |

So a force is `M L T^-2`, energy is `M L^2 T^-2`, and the gravitational constant is `M^-1 L^3 T^-2`.

## The rules the library follows, written down so nobody has to guess

- **Prefixes are stripped, not measured.** `km`, `mA`, `kJ`, `µF` and `MW` carry the dimension of the unit
  behind them. This tool checks dimensions, not magnitudes, so `km` and `m` are both `L`.
- **A run of letters is tried whole first.** `Nm` is read as `N*m`, and `kgm` as `kg*m`, because students write
  units that way. `kWh` and `mmHg` are known units of their own and win over any splitting.
- **`/` applies to the factor after it, left to right.** `kg*m/s^2` is `kg*m*s^-2`, and `J/(kg*K)` needs its
  brackets to mean what it says, exactly as in ordinary arithmetic. The page says this above the input.
- **Nothing is guessed.** An unknown unit, an unbalanced bracket, a bare `^`, or a stray symbol gives a clear
  Arabic message instead of a made-up dimension.

## One expectation of mine that was wrong

I wrote the test for `N*m^2/kg^2` expecting `L^3 T^-2`, having dropped the mass from the newton in my head.
The library said `M^-1 L^3 T^-2`, and the library is right: that is the dimension of the gravitational
constant, and it is what the syllabus writes for `G`. The test now asserts the correct value, and `G` is in
the table with the same dimension, so the two cannot disagree again.

## Tests

```bash
npm test
```

Eight groups, no dependencies:

1. the base units and the prefixes in front of them
2. the derived units that carry a name of their own
3. compound units, spaces, powers and brackets
4. the two sides of a formula, the ones that agree and the ones that do not
5. the quantities the syllabus uses, by Arabic name and by English name, with every entry checked against
   its own unit
6. naming a set of dimensions back into a quantity
7. what the tool refuses instead of guessing
8. the library on its own in a bare context with no module around it, and the page wired to the functions
   it actually calls

CI runs the suite on Node 18, 20 and 22, syntax-checks the library, and checks that the page still loads
`lib.js` and still calls the library.

## Files

- `lib.js` — the whole tool: the unit table, the parser, the quantity table. No DOM, usable from Node.
- `index.html` — the page. Arabic right to left, with every Latin and numeric value isolated in its own
  left-to-right span so a unit and its number never get reordered on screen.
- `test/dimensional.test.mjs` — the suite.

## Licence

MIT, Amer Karim, 2026.