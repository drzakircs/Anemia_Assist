<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="anemia-assist-build" content="1.2.0-branch-pages">
  <meta name="theme-color" content="#0f766e">
  <meta name="description" content="AnemiaAssist: offline CBC-based clinical decision-support assistant for doctors.">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'">
  <title>AnemiaAssist — CBC Clinical Decision Support</title>
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="assets/icons/icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>
<div class="app-shell">
  <header class="topbar">
    <div class="brand"><img src="assets/icons/icon.svg" alt=""><div><div class="brand-title">AnemiaAssist</div><div class="brand-subtitle">CBC clinical decision support</div></div></div>
    <div class="status-pills"><span id="modelStatus" class="pill warn">● Loading model</span><span class="pill good">🔒 Browser-only</span><span class="pill">No patient data transmitted</span></div>
  </header>

  <section class="hero">
    <div class="hero-grid">
      <div>
        <div class="eyebrow">Clinician-facing research prototype</div>
        <h1>Structured anemia assessment from CBC data—without sending data to a server.</h1>
        <p>Combines WHO 2024 haemoglobin categories, a calibrated morphology-risk ensemble, uncertainty referral, conformal prediction, morphology heuristics and printable clinical review prompts.</p>
        <div class="actions"><button class="btn btn-primary" data-go="assessment">Start assessment</button><button class="btn btn-secondary" data-go="model">Review model evidence</button></div>
      </div>
      <aside class="hero-card"><h2>Safe-use boundary</h2><ul><li>Decision support—not diagnosis or treatment.</li><li>ML target: abnormal/anemic RBC morphology pattern.</li><li>Clinical haemoglobin interpretation is a separate WHO rule layer.</li><li>Uncertain cases are referred rather than forced into a class.</li><li>Local validation and governance are required before clinical deployment.</li></ul></aside>
    </div>
  </section>

  <div class="layout">
    <nav class="sidebar" aria-label="Application sections">
      <button class="nav-btn active" data-panel="assessment"><span class="nav-icon">🩸</span>Assessment</button>
      <button class="nav-btn" data-panel="results"><span class="nav-icon">📋</span>Current result</button>
      <button class="nav-btn" data-panel="batch"><span class="nav-icon">📁</span>Batch CSV</button>
      <button class="nav-btn" data-panel="model"><span class="nav-icon">🧠</span>Model & evidence</button>
      <button class="nav-btn" data-panel="safety"><span class="nav-icon">🛡️</span>Safety & privacy</button>
    </nav>

    <main class="content">
      <section id="panel-assessment" class="panel active">
        <div class="card">
          <div class="section-head"><div><h2>1. Patient context</h2><p>Used for WHO haemoglobin interpretation and scope checks. It is not an ML predictor.</p></div></div>
          <div class="form-grid">
            <div class="field"><label for="patientId">Patient/reference ID</label><input id="patientId" autocomplete="off" placeholder="Optional local reference"><small>Not stored after page refresh.</small></div>
            <div class="field"><label for="population">WHO population category</label><select id="population">
              <option value="adult_woman">Woman 15–65 years, nonpregnant</option><option value="adult_man">Man 15–65 years</option>
              <option value="pregnancy_t1">Pregnancy — first trimester</option><option value="pregnancy_t2">Pregnancy — second trimester</option><option value="pregnancy_t3">Pregnancy — third trimester</option>
              <option value="adolescent_girl">Girl 12–14 years, nonpregnant</option><option value="adolescent_boy">Boy 12–14 years</option>
              <option value="child_5_11">Child 5–11 years</option><option value="child_24_59">Child 24–59 months</option><option value="child_6_23">Child 6–23 months</option>
            </select></div>
            <div class="field"><label for="encounterDate">Encounter date</label><input id="encounterDate" type="date"></div>
            <div class="field"><label for="clinician">Clinician</label><input id="clinician" autocomplete="off" placeholder="Optional"></div>
          </div>
          <div class="check" style="margin-top:14px"><input id="adjusted" type="checkbox"><label for="adjusted"><strong>Haemoglobin has already been adjusted where relevant.</strong><br><small>WHO cutoffs may require adjustment for altitude and smoking. This application does not calculate those adjustments.</small></label></div>
        </div>

        <div class="card">
          <div class="section-head"><div><h2>2. Core CBC measurements</h2><p>All eight fields are required by the browser model. Verify units against the analyzer report.</p></div><button id="loadExample" class="btn btn-secondary">Load example</button></div>
          <form id="cbcForm" novalidate>
            <div class="form-grid">
              <div class="field"><label for="WBC">WBC</label><div class="input-wrap"><input id="WBC" name="WBC" type="number" step="0.01" min="0.1" max="100"><span class="unit">10⁹/L</span></div></div>
              <div class="field"><label for="RBC">RBC</label><div class="input-wrap"><input id="RBC" name="RBC" type="number" step="0.01" min="0.5" max="9"><span class="unit">10¹²/L</span></div></div>
              <div class="field"><label for="HGB">Haemoglobin</label><div class="input-wrap"><input id="HGB" name="HGB" type="number" step="0.1" min="1" max="25"><span class="unit">g/dL</span></div></div>
              <div class="field"><label for="HCT">Haematocrit</label><div class="input-wrap"><input id="HCT" name="HCT" type="number" step="0.1" min="5" max="75"><span class="unit">%</span></div></div>
              <div class="field"><label for="MCV">MCV</label><div class="input-wrap"><input id="MCV" name="MCV" type="number" step="0.1" min="30" max="160"><span class="unit">fL</span></div></div>
              <div class="field"><label for="MCH">MCH</label><div class="input-wrap"><input id="MCH" name="MCH" type="number" step="0.1" min="5" max="60"><span class="unit">pg</span></div></div>
              <div class="field"><label for="MCHC">MCHC</label><div class="input-wrap"><input id="MCHC" name="MCHC" type="number" step="0.1" min="15" max="50"><span class="unit">g/dL</span></div></div>
              <div class="field"><label for="PLT">Platelets</label><div class="input-wrap"><input id="PLT" name="PLT" type="number" step="1" min="1" max="2000"><span class="unit">10⁹/L</span></div></div>
            </div>
            <div id="formMessages" aria-live="polite"></div>
            <div class="actions"><button class="btn btn-primary" type="submit">Analyze CBC</button><button id="clearForm" class="btn btn-secondary" type="button">Clear patient data</button></div>
          </form>
        </div>
        <div class="notice warning"><strong>Important clinical boundary</strong>The model predicts similarity to morphology-derived target labels in the development cohort. Anaemia diagnosis and severity must be based on validated haemoglobin measurement, patient context, laboratory reference intervals and clinician judgment.</div>
      </section>

      <section id="panel-results" class="panel">
        <div id="emptyResult" class="card"><h2>No assessment yet</h2><p>Enter a patient context and eight CBC measurements, then select <strong>Analyze CBC</strong>.</p><button class="btn btn-primary" data-go="assessment">Open assessment</button></div>
        <div id="resultContent" class="hidden">
          <div id="safetyFlags"></div>
          <div class="result-grid">
            <div class="card risk-card"><div class="metric-label">ML morphology-risk probability</div><div id="riskGauge" class="gauge"><div id="riskValue" class="gauge-value">—</div></div><div id="riskLabel" class="risk-label">—</div><div id="riskTag" class="tag mid">—</div><p id="scopeMessage" class="metric-note"></p></div>
            <div class="card"><h2>Clinical summary</h2><div class="metrics">
              <div class="metric"><div class="metric-label">WHO HGB category</div><div id="hbSeverity" class="metric-value" style="font-size:1.1rem">—</div><div id="hbDetail" class="metric-note"></div></div>
              <div class="metric"><div class="metric-label">Morphology heuristic</div><div id="morphPattern" class="metric-value" style="font-size:1.1rem">—</div><div id="morphDetail" class="metric-note"></div></div>
              <div class="metric"><div class="metric-label">Uncertainty action</div><div id="referralAction" class="metric-value" style="font-size:1.1rem">—</div><div id="referralDetail" class="metric-note"></div></div>
              <div class="metric"><div class="metric-label">Conformal set</div><div id="conformalSet" class="metric-value" style="font-size:1rem">—</div><div id="conformalDetail" class="metric-note"></div></div>
            </div><div class="notice warning" id="hbAdjustmentNote"></div></div>
          </div>
          <div class="grid-2">
            <div class="card"><h3>Top model contributions</h3><p class="metric-note">Signed logistic-component contributions; useful for transparency, not causal interpretation.</p><div id="contributions" class="contrib-list"></div></div>
            <div class="card"><h3>Clinical review prompts</h3><ul id="clinicalPrompts" class="list-clean"></ul></div>
          </div>
          <div class="card"><h3>Derived indices</h3><div id="derivedMetrics" class="metrics"></div></div>
          <div class="card"><div class="section-head"><div><h3>Report actions</h3><p>Reports are generated locally in your browser.</p></div></div><div class="actions"><button id="printReport" class="btn btn-primary">Print / Save PDF</button><button id="downloadText" class="btn btn-secondary">Download text</button><button id="downloadJson" class="btn btn-secondary">Download JSON</button><button id="copyReport" class="btn btn-secondary">Copy summary</button></div></div>
        </div>
      </section>

      <section id="panel-batch" class="panel">
        <div class="card"><div class="section-head"><div><h2>Batch CSV analyzer</h2><p>Client-side processing for de-identified datasets. No file is uploaded.</p></div><button id="downloadTemplate" class="btn btn-secondary">Download template</button></div>
          <div class="dropzone"><input id="batchFile" type="file" accept=".csv,text/csv"><p>Required columns: <code>WBC,RBC,HGB,HCT,MCV,MCH,MCHC,PLT</code>. Optional: <code>patient_id,population,adjusted</code>.</p></div>
          <div id="batchMessages"></div><div id="batchResults" class="hidden"><div class="actions"><button id="downloadBatch" class="btn btn-primary">Download analyzed CSV</button></div><div class="table-wrap"><table><thead><tr><th>ID</th><th>HGB category</th><th>ML probability</th><th>ML result</th><th>Referral</th></tr></thead><tbody id="batchBody"></tbody></table></div></div>
        </div>
      </section>

      <section id="panel-model" class="panel">
        <div class="card"><div class="section-head"><div><h2>Model architecture and evidence</h2><p>Versioned browser model exported from the corrected 744-record CBC–morphology dataset.</p></div><span id="modelVersion" class="pill">—</span></div>
          <div id="modelMetrics" class="model-banner"></div>
          <h3 style="margin-top:24px">Architecture</h3><div class="code">Core CBC → engineered indices → logistic component + gradient-boosting component → validation-derived weighted blend → Platt calibration → clinical threshold + uncertainty referral + class-conditional conformal set</div>
          <div class="grid-2" style="margin-top:18px"><div><h3>Model target</h3><p>Probability that the CBC pattern is consistent with an abnormal/anemic RBC morphology report in the research dataset. It is not the same as a clinical diagnosis of anaemia or its cause.</p></div><div><h3>Internal validation</h3><p>Five-fold cross-fitted base predictions, cross-fitted calibration, 1,000 stratified bootstrap resamples, and thresholds selected without a separate patient input.</p></div></div>
          <h3>Known limitations</h3><ul class="list-clean"><li>No age, sex, pregnancy, ethnicity, analyzer, site or altitude metadata were available for model development.</li><li>Labels were generated from paired morphology report wording and require expert adjudication.</li><li>No external or prospective clinical validation has been performed.</li><li>Probability estimates may require recalibration in a new laboratory or patient population.</li><li>The model may underperform in normocytic abnormal patterns and unusual aetiologies.</li></ul>
        </div>
      </section>

      <section id="panel-safety" class="panel">
        <div class="card"><h2>Safety, privacy and governance</h2><div class="grid-2"><div><h3>Privacy by design</h3><ul class="list-clean"><li>All calculations run in the browser.</li><li>No API, analytics service, database or external CDN is used.</li><li>Patient values are not placed in the URL.</li><li>Only the disclaimer acknowledgement is stored locally.</li></ul></div><div><h3>Required local governance</h3><ul class="list-clean"><li>Validate against your laboratory population and analyzer.</li><li>Define clinical owners, change control and incident reporting.</li><li>Review WHO cutoff adjustments and local critical-value policies.</li><li>Audit subgroup performance and referral outcomes.</li></ul></div></div>
          <div class="notice danger"><strong>Do not use as an autonomous diagnostic system</strong>This prototype must remain under qualified clinician supervision. Do not use it to prescribe treatment, delay urgent care, or override laboratory/clinical findings.</div>
          <h3>References included in the implementation</h3><ul><li>World Health Organization. Guideline on haemoglobin cutoffs to define anaemia in individuals and populations. 2024.</li><li>GitHub Pages official documentation for static site deployment.</li></ul>
        </div>
      </section>
    </main>
  </div>

  <nav class="mobile-nav" aria-label="Mobile navigation">
    <button class="nav-btn active" data-panel="assessment"><span class="nav-icon">🩸</span>Assess</button><button class="nav-btn" data-panel="results"><span class="nav-icon">📋</span>Result</button><button class="nav-btn" data-panel="batch"><span class="nav-icon">📁</span>Batch</button><button class="nav-btn" data-panel="model"><span class="nav-icon">🧠</span>Model</button><button class="nav-btn" data-panel="safety"><span class="nav-icon">🛡️</span>Safety</button>
  </nav>
  <footer class="footer">AnemiaAssist v1.1 · Browser-only research clinical decision support · Model and source code included in this repository.</footer>
</div>

<div id="disclaimerModal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="disclaimerTitle"><div class="modal"><h2 id="disclaimerTitle">Clinical safety acknowledgement</h2><p>AnemiaAssist is a research clinical decision-support prototype. It does not diagnose anaemia, determine aetiology, recommend medication or replace physician judgment.</p><ul><li>Verify CBC values, units and reference ranges.</li><li>Use WHO haemoglobin categories only with appropriate population and adjustment context.</li><li>Review uncertain, discordant or severe cases directly.</li><li>Do not enter identifying data on shared devices.</li><li>Local validation and governance are required before clinical use.</li></ul><div class="check"><input id="acknowledge" type="checkbox"><label for="acknowledge">I understand these limitations and will use the system only as supervised decision support.</label></div><div class="actions"><button id="acceptDisclaimer" class="btn btn-primary" disabled>Continue</button></div></div></div>
<script type="module" src="assets/js/app.js"></script>
</body>
</html>
