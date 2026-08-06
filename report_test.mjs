# Release checklist

- [ ] Review model version and SHA-256 hash.
- [ ] Run `npm test`.
- [ ] Run `python tests/static_validation.py`.
- [ ] Serve locally and test one healthy and one abnormal example.
- [ ] Test child/pregnancy scope suppression.
- [ ] Test severe-haemoglobin warning.
- [ ] Test report print, text, JSON and clipboard functions.
- [ ] Test batch template and analyzed CSV export.
- [ ] Test mobile layout.
- [ ] Confirm no patient data or training CSV is committed.
- [ ] Confirm model card and validation report are current.
- [ ] Obtain clinical and governance approval.
- [ ] Deploy to a staging Pages URL.
- [ ] Complete user acceptance testing.
- [ ] Tag the release and document rollback commit.
