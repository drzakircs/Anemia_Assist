import assert from 'node:assert/strict';
import { interpretHaemoglobin, morphologyHeuristics, mlScope } from '../docs/assets/js/clinical.js';

assert.equal(interpretHaemoglobin(13.0, 'adult_man', false).severity, 'No anaemia by WHO haemoglobin cutoff');
assert.equal(interpretHaemoglobin(12.9, 'adult_man', false).severity, 'Mild anaemia');
assert.equal(interpretHaemoglobin(9.0, 'adult_woman', false).severity, 'Moderate anaemia');
assert.equal(interpretHaemoglobin(7.9, 'adult_woman', false).severity, 'Severe anaemia');
assert.equal(interpretHaemoglobin(10.5, 'pregnancy_t2', false).severity, 'No anaemia by WHO haemoglobin cutoff');
assert.equal(interpretHaemoglobin(9.4, 'pregnancy_t2', false).severity, 'Moderate anaemia');
assert.equal(mlScope({population:'adult_woman'}).inScope, true);
assert.equal(mlScope({population:'pregnancy_t1'}).inScope, false);
const h = morphologyHeuristics({MCV:68,MCH:22,MCHC:30,RBC:4.5}, true);
assert.equal(h.size, 'Microcytic pattern');
assert.equal(h.chromia, 'Hypochromic tendency');
console.log('Clinical rule tests passed.');
