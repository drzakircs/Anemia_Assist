# Security policy

## Supported version

Version 1.0.x is the current supported research prototype.

## Reporting a vulnerability

Contact: drzakircs@gmail.com

Do not include patient data, clinical reports, access tokens, private repository links, or screenshots containing identifiers in a vulnerability report.

## Security design

- No server-side code
- No database
- No API keys
- No remote analytics
- Restrictive Content Security Policy
- Same-origin model loading
- Public model hash
- Local-only report generation

## Public hosting warning

Everything committed to a GitHub Pages repository may become publicly accessible. Never commit clinical datasets or generated patient reports.
