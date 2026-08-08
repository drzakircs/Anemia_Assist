import assert from 'node:assert/strict';
import { buildReportText } from '../docs/assets/js/report.js';
const state = {
  patient:{id:'test',population:'adult_woman'},
  input:{WBC:7,RBC:4,HGB:10,HCT:30,MCV:75,MCH:25,MCHC:33,PLT:250},
  hb:{group:'Woman 15–65 years, nonpregnant',severity:'Moderate anaemia'},
  mlScope:{inScope:true,message:'test'},
  prediction:{probability:.8,predictedClass:'Anemic/abnormal morphology pattern',referral:false,conformal:{predictionSet:['Anemic/abnormal morphology pattern']}},
  heuristics:{text:'Microcytic pattern.'},
  prompts:{flags:[],prompts:['Review clinically.']},
};
const text=buildReportText(state);
assert.match(text,/ANEMIAASSIST/);
assert.match(text,/Moderate anaemia/);
assert.match(text,/Decision support only|decision-support/i);
console.log('Report tests passed.');
