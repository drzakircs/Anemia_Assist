from pathlib import Path
from html.parser import HTMLParser
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'docs'

required_public = [
    'index.html', '404.html', 'health.html', 'manifest.webmanifest', 'service-worker.js', '.nojekyll',
    'assets/css/styles.css', 'assets/js/app.js', 'assets/js/model.js',
    'assets/js/clinical.js', 'assets/js/report.js', 'assets/js/health.js',
    'assets/icons/icon.svg', 'model/model.json'
]
required_repo = [
    'README.md', 'DEPLOYMENT_BRANCH_MODE.md', 'OLD_WORKFLOW_MUST_BE_DELETED.txt',
    'source/training/training_results.json', 'source/training/consistency_cases.json',
    'tests/model_consistency_test.mjs', 'tests/clinical_rules_test.mjs', 'tests/report_test.mjs'
]
errors = []
for rel in required_public:
    if not (PUBLIC / rel).exists():
        errors.append(f'Missing public file: docs/{rel}')
for rel in required_repo:
    if not (ROOT / rel).exists():
        errors.append(f'Missing repository file: {rel}')

# V3 must not contain a custom Pages deployment workflow.
workflow_dir = ROOT / '.github' / 'workflows'
if workflow_dir.exists() and any(workflow_dir.iterdir()):
    errors.append('V3 must not include .github/workflows; branch deployment is required.')

class Parser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.refs = []
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if 'id' in d:
            self.ids.add(d['id'])
        for key in ('src', 'href'):
            if key in d:
                self.refs.append(d[key])

html = (PUBLIC / 'index.html').read_text(encoding='utf-8')
parser = Parser(); parser.feed(html)
app = (PUBLIC / 'assets/js/app.js').read_text(encoding='utf-8')
used_ids = set(re.findall(r"\$\('([^']+)'\)", app))
missing_ids = sorted(used_ids - parser.ids)
if missing_ids:
    errors.append('JS references missing HTML IDs: ' + ', '.join(missing_ids))

# No remote runtime dependencies in main application HTML.
for ref in parser.refs:
    if ref.startswith(('http://', 'https://', '//')):
        errors.append(f'External runtime reference: {ref}')
if "connect-src 'self'" not in html:
    errors.append("Main CSP does not restrict connect-src to 'self'.")

# All direct HTML references resolve within docs/.
for ref in parser.refs:
    if ref.startswith(('#', 'data:', 'mailto:', 'tel:')):
        continue
    clean = ref.split('#', 1)[0].split('?', 1)[0]
    if not clean or clean.startswith('/'):
        continue
    if not (PUBLIC / clean).exists():
        errors.append(f'Broken index.html asset reference: {ref}')

# Service worker pre-cache entries exist and cache version is current.
sw = (PUBLIC / 'service-worker.js').read_text(encoding='utf-8')
if "anemia-assist-v1.2.0" not in sw:
    errors.append('Unexpected service-worker cache version.')
assets = re.findall(r"'\./([^']*)'", sw)
for asset in assets:
    if not asset:
        continue
    if not (PUBLIC / asset).exists():
        errors.append(f'Service-worker asset missing: {asset}')

# Model structure.
model = json.loads((PUBLIC / 'model/model.json').read_text(encoding='utf-8'))
for key in ('model_version', 'training', 'logistic', 'gradient_boosting', 'calibration',
            'thresholds', 'referral_policy', 'conformal', 'sha256'):
    if key not in model:
        errors.append(f'Model key missing: {key}')
if model.get('training', {}).get('records') != 744:
    errors.append('Unexpected training record count')
if len(model.get('gradient_boosting', {}).get('trees', [])) != 180:
    errors.append('Unexpected gradient-boosting tree count')
if not (0 < model['thresholds']['balanced']['threshold'] < 1):
    errors.append('Invalid balanced threshold')
if not (0 < model['referral_policy']['low'] < model['referral_policy']['high'] < 1):
    errors.append('Invalid referral band')

# Public /docs folder must not include source data or common clinical-document exports.
for pattern in ('*.csv', '*.xlsx', '*.xls', '*.pdf', '*.mat', '*.zip'):
    found = list(PUBLIC.rglob(pattern))
    if found:
        errors.append(f'Public docs contains prohibited files ({pattern}): ' + ', '.join(str(p.relative_to(ROOT)) for p in found))

# JavaScript syntax and unit tests.
for js in ['docs/assets/js/app.js', 'docs/assets/js/model.js', 'docs/assets/js/clinical.js',
           'docs/assets/js/report.js', 'docs/assets/js/health.js', 'docs/service-worker.js']:
    result = subprocess.run(['node', '--check', js], cwd=ROOT, text=True, capture_output=True)
    if result.returncode != 0:
        errors.append(f'JS syntax check failed for {js}: {result.stderr}')
for test in ['tests/model_consistency_test.mjs', 'tests/clinical_rules_test.mjs', 'tests/report_test.mjs']:
    result = subprocess.run(['node', test], cwd=ROOT, text=True, capture_output=True)
    if result.returncode != 0:
        errors.append(f'{test} failed: {result.stdout}\n{result.stderr}')

report = {
    'package_version': '1.2.0',
    'deployment_mode': 'GitHub Pages: Deploy from a branch, main /docs',
    'custom_pages_workflow_present': False,
    'status': 'PASS' if not errors else 'FAIL',
    'public_files_checked': len(required_public),
    'repository_files_checked': len(required_repo),
    'html_ids': len(parser.ids),
    'javascript_id_references': len(used_ids),
    'service_worker_precache_assets': len(assets),
    'model_records': model.get('training', {}).get('records'),
    'model_trees': len(model.get('gradient_boosting', {}).get('trees', [])),
    'errors': errors,
}
(ROOT / 'PACKAGE_VALIDATION_REPORT_V3.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(json.dumps(report, indent=2))
sys.exit(1 if errors else 0)
