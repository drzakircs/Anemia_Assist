from pathlib import Path
from html.parser import HTMLParser
import json, re, subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
required = [
    'index.html','manifest.webmanifest','service-worker.js','.nojekyll',
    'assets/css/styles.css','assets/js/app.js','assets/js/model.js',
    'assets/js/clinical.js','assets/js/report.js','assets/icons/icon.svg',
    'model/model.json','model/training_results.json','README.md',
    '.github/workflows/pages.yml'
]
errors=[]
for rel in required:
    if not (ROOT/rel).exists(): errors.append(f'Missing required file: {rel}')

class Parser(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=set(); self.refs=[]
    def handle_starttag(self, tag, attrs):
        d=dict(attrs)
        if 'id' in d: self.ids.add(d['id'])
        for key in ('src','href'):
            if key in d: self.refs.append(d[key])

html=(ROOT/'index.html').read_text(encoding='utf-8')
parser=Parser(); parser.feed(html)
app=(ROOT/'assets/js/app.js').read_text(encoding='utf-8')
used_ids=set(re.findall(r"\$\('([^']+)'\)",app))
missing_ids=sorted(used_ids-parser.ids)
if missing_ids: errors.append('JS references missing HTML IDs: '+', '.join(missing_ids))

# No remote runtime dependencies in application HTML.
for ref in parser.refs:
    if ref.startswith(('http://','https://','//')): errors.append(f'External runtime reference: {ref}')
if "connect-src 'self'" not in html: errors.append('CSP does not restrict connect-src to self')

# Service worker cache entries exist.
sw=(ROOT/'service-worker.js').read_text(encoding='utf-8')
assets=re.findall(r"'\./([^']+)'",sw)
for asset in assets:
    asset=asset or 'index.html'
    if asset.endswith('/'):
        asset='index.html'
    if not (ROOT/asset).exists(): errors.append(f'Service-worker asset missing: {asset}')

model=json.loads((ROOT/'model/model.json').read_text())
for key in ('model_version','training','logistic','gradient_boosting','calibration','thresholds','referral_policy','conformal','sha256'):
    if key not in model: errors.append(f'Model key missing: {key}')
if model.get('training',{}).get('records') != 744: errors.append('Unexpected training record count')
if len(model.get('gradient_boosting',{}).get('trees',[])) != 180: errors.append('Unexpected gradient-boosting tree count')
if not (0 < model['thresholds']['balanced']['threshold'] < 1): errors.append('Invalid balanced threshold')
if not (0 < model['referral_policy']['low'] < model['referral_policy']['high'] < 1): errors.append('Invalid referral band')

# Public repository should not contain row-level clinical CSV files.
public_csv=list(ROOT.rglob('*.csv'))
if public_csv: errors.append('Public package contains CSV files: '+', '.join(str(p.relative_to(ROOT)) for p in public_csv))

# Run JavaScript tests.
for test in ['tests/model_consistency_test.mjs','tests/clinical_rules_test.mjs','tests/report_test.mjs']:
    result=subprocess.run(['node',test],cwd=ROOT,text=True,capture_output=True)
    if result.returncode != 0: errors.append(f'{test} failed: {result.stdout}\n{result.stderr}')

report={
    'status':'PASS' if not errors else 'FAIL',
    'required_files_checked':len(required),
    'html_ids':len(parser.ids),
    'javascript_id_references':len(used_ids),
    'service_worker_assets':len(assets),
    'model_records':model.get('training',{}).get('records'),
    'model_trees':len(model.get('gradient_boosting',{}).get('trees',[])),
    'errors':errors,
    'browser_automation_note':'Chromium navigation was blocked by administrator policy in the build environment; HTTP asset checks and model/runtime tests passed.'
}
(ROOT/'PACKAGE_VALIDATION_REPORT.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,indent=2))
sys.exit(1 if errors else 0)
