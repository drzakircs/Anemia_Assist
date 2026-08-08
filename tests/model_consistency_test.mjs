import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { predictWithModel } from '../docs/assets/js/model.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const model = JSON.parse(fs.readFileSync(path.join(here, '..', 'docs', 'model', 'model.json'), 'utf8'));
const cases = JSON.parse(fs.readFileSync(path.join(here, '..', 'source', 'training', 'consistency_cases.json'), 'utf8'));
let failures = 0;
for (const item of cases) {
  const actual = predictWithModel(model, item.input).probability;
  const delta = Math.abs(actual - item.expected_probability);
  const ok = delta < 1e-9;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${item.report_id}: expected=${item.expected_probability.toFixed(12)} actual=${actual.toFixed(12)} delta=${delta}`);
  if (!ok) failures += 1;
}
if (failures) process.exit(1);
console.log(`All ${cases.length} exported-model consistency cases passed.`);
