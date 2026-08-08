export const WHO_GROUPS = {
  child_6_23: { label: 'Child 6–23 months', noAnaemia: 10.5, mildMin: 9.5, moderateMin: 7.0, severeBelow: 7.0 },
  child_24_59: { label: 'Child 24–59 months', noAnaemia: 11.0, mildMin: 10.0, moderateMin: 7.0, severeBelow: 7.0 },
  child_5_11: { label: 'Child 5–11 years', noAnaemia: 11.5, mildMin: 11.0, moderateMin: 8.0, severeBelow: 8.0 },
  adolescent_girl: { label: 'Girl 12–14 years, nonpregnant', noAnaemia: 12.0, mildMin: 11.0, moderateMin: 8.0, severeBelow: 8.0 },
  adolescent_boy: { label: 'Boy 12–14 years', noAnaemia: 12.0, mildMin: 11.0, moderateMin: 8.0, severeBelow: 8.0 },
  adult_woman: { label: 'Woman 15–65 years, nonpregnant', noAnaemia: 12.0, mildMin: 11.0, moderateMin: 8.0, severeBelow: 8.0 },
  adult_man: { label: 'Man 15–65 years', noAnaemia: 13.0, mildMin: 11.0, moderateMin: 8.0, severeBelow: 8.0 },
  pregnancy_t1: { label: 'Pregnancy — first trimester', noAnaemia: 11.0, mildMin: 10.0, moderateMin: 7.0, severeBelow: 7.0 },
  pregnancy_t2: { label: 'Pregnancy — second trimester', noAnaemia: 10.5, mildMin: 9.5, moderateMin: 7.0, severeBelow: 7.0 },
  pregnancy_t3: { label: 'Pregnancy — third trimester', noAnaemia: 11.0, mildMin: 10.0, moderateMin: 7.0, severeBelow: 7.0 },
};

export function interpretHaemoglobin(hgb, groupKey, adjusted) {
  const group = WHO_GROUPS[groupKey];
  if (!group || !Number.isFinite(hgb)) return null;
  let severity;
  if (hgb >= group.noAnaemia) severity = 'No anaemia by WHO haemoglobin cutoff';
  else if (hgb >= group.mildMin) severity = 'Mild anaemia';
  else if (hgb >= group.moderateMin) severity = 'Moderate anaemia';
  else severity = 'Severe anaemia';
  return {
    group: group.label,
    severity,
    threshold: group.noAnaemia,
    hgb,
    severe: severity === 'Severe anaemia',
    adjusted,
    note: adjusted
      ? 'Clinician indicated that haemoglobin has been appropriately adjusted where relevant.'
      : 'WHO interpretation may require adjustment for altitude and smoking; this app does not calculate those adjustments.',
  };
}

export function morphologyHeuristics(input, adultContext) {
  const mcv = Number(input.MCV);
  const mch = Number(input.MCH);
  const mchc = Number(input.MCHC);
  const rbc = Number(input.RBC);
  const rd = [];
  let size = 'Indeterminate';
  if (mcv < 80) size = 'Microcytic pattern';
  else if (mcv <= 100) size = 'Normocytic pattern';
  else size = 'Macrocytic pattern';
  let chromia = 'Chromia not clearly reduced';
  if (mch < 27 || mchc < 32) chromia = 'Hypochromic tendency';
  const mentzer = rbc > 0 ? mcv / rbc : null;
  if (adultContext) rd.push(`${size}; ${chromia}.`);
  else rd.push('Adult MCV/MCH heuristic suppressed because age/pregnancy-specific reference ranges may differ.');
  if (mentzer !== null) rd.push(`Mentzer index: ${mentzer.toFixed(2)} (supportive research index only, not a diagnosis).`);
  return { size, chromia, mentzer, text: rd.join(' ') };
}

export function clinicalPrompts(input, hbInterpretation, patient) {
  const prompts = [];
  const flags = [];
  const hgb = Number(input.HGB);
  const mcv = Number(input.MCV);
  if (hbInterpretation?.severe) {
    flags.push('Severe anaemia by the selected WHO haemoglobin category — urgent clinical assessment is required.');
  }
  if (hgb < 5) flags.push('Extremely low haemoglobin entry — immediately verify the result and follow local critical-value protocol.');
  if (mcv < 60 || mcv > 120) flags.push('Markedly abnormal MCV — verify analyzer output and evaluate causes in clinical context.');
  prompts.push('Review symptoms, bleeding history, diet, medications, chronic disease, infection/inflammation and family history.');
  if (mcv < 80) prompts.push('For a microcytic pattern, consider ferritin/iron studies and haemoglobinopathy evaluation when clinically appropriate.');
  else if (mcv > 100) prompts.push('For a macrocytic pattern, consider B12/folate status, reticulocytes, liver/thyroid factors and medication review when clinically appropriate.');
  else prompts.push('For a normocytic pattern, consider reticulocyte response, renal/inflammatory causes, blood loss and marrow processes when clinically appropriate.');
  prompts.push('Correlate with peripheral smear, reticulocyte count and the laboratory reference interval.');
  if (!patient.adjusted) prompts.push('Apply appropriate altitude/smoking haemoglobin adjustment outside this application when relevant.');
  return { prompts, flags };
}

export function mlScope(patient) {
  const adult = patient.population === 'adult_woman' || patient.population === 'adult_man';
  return {
    inScope: adult,
    adult,
    message: adult
      ? 'Adult, nonpregnant context selected. The ML model remains internally validated only and requires local/external validation.'
      : 'The clinical haemoglobin rule is displayed, but the ML score is out-of-scope because the research cohort lacked age, sex and pregnancy metadata.',
  };
}
