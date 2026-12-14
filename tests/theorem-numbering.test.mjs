import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

// Quarto recognises def-* and thm-* before a regular Pandoc filter sees them.
// Render a short chapter to exercise that step as well as our numbering pass.
test('custom definitions and theorems have one shared sequence and matching references', t => {
  const dir = mkdtempSync(join(tmpdir(), 'theorem-numbering-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  copyFileSync(new URL('../theorem-numbering.lua', import.meta.url), join(dir, 'theorem-numbering.lua'));
  writeFileSync(join(dir, '03-example.qmd'), `---
filters: [theorem-numbering.lua, quarto]
format:
  html:
    theme: none
---
# יחסים {chapter="3"}

## יחסי שקילות

לפי [](#def-eq).

::: {#ex-coins .thmexm}
מטבעות
:::

::: {#def-eq .thmdef title="יחס שקילות"}
הגדרה
:::

::: {#thm-eq .thmthm title="שקילות"}
משפט
:::

לפי [](#thm-eq).

::: {#def-native}
הגדרה רגילה
:::
`);
  const result = spawnSync('quarto', ['render', '03-example.qmd'], {
    cwd:dir, encoding:'utf8', env:{...process.env, HOME:dir}
  });
  if (result.error?.code === 'ENOENT') return t.skip('Quarto is unavailable');
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  const html = readFileSync(join(dir, '03-example.html'), 'utf8');
  assert.match(html, /<p><strong>הגדרה 3\.1\.2 — יחס שקילות\.<\/strong><\/p>/);
  assert.match(html, /<p><strong>משפט 3\.1\.3 — שקילות\.<\/strong><\/p>/);
  for (const [id, label] of [['def-eq','הגדרה 3.1.2'], ['thm-eq','משפט 3.1.3']]) {
    assert.equal(html.split('id="' + id + '"').length, 2);
    assert.ok(html.includes('href="#' + id + '">' + label + '</a>'));
  }
  assert.equal(html.match(/class="theorem-title"/g)?.length, 1, 'only the native definition has a Quarto heading');
});
