# Manual Testing Checklist

- [ ] Open `index.html` directly with internet disconnected.
- [ ] Load fictional demo corpus and confirm the status says it is fictional.
- [ ] Run analysis with the default feature.
- [ ] Confirm retrieved evidence displays section headings and verbatim source text.
- [ ] Confirm candidate matrix contains topics and engineering controls.
- [ ] Inject demo amendment and rerun analysis.
- [ ] Export the report and open the `.txt` file.
- [ ] Try analysis with no source files; an understandable validation message should appear.
- [ ] Try a `.pdf` or `.exe`; the app should reject unsupported formats.
- [ ] Try keyboard-only navigation with Tab and Enter.
- [ ] Resize browser to mobile width and confirm content remains readable.
- [ ] Open browser DevTools Network tab; the app should not make external requests.
