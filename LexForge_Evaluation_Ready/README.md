# LexForge — Evaluation-Ready Prototype

**Version:** 2.0  
**Run requirement:** A modern web browser. No Python, installation, server, API key, or internet connection is required.

## Run it
1. Download and extract the ZIP.
2. Open the `LexForge_Evaluation_Ready` folder.
3. Double-click `index.html`.
4. Click **Load fictional demo corpus**.
5. Keep or edit the sample product feature.
6. Click **Analyze feature**.
7. Review evidence, candidate topic matrix, and engineering actions.
8. Click **Inject demo amendment**, then click **Analyze feature** again to re-evaluate.
9. Use **Export report (.txt)** to save the result.

To use your own corpus, upload `.txt` or `.md` files. This version does not parse PDF/DOCX. Use authoritative, complete, current source text and preserve section headings.

## Mapping to the platform evaluation framework

| Criterion | Implementation in this prototype | How to verify |
|---|---|---|
| Code Quality | Separate HTML, CSS, JS; small reusable functions; strict mode; clear naming; no external runtime dependencies | Inspect `app.js`, `styles.css`, `index.html` |
| Security | Local-only processing; no network requests; file extension and size checks; bounded file count; DOM `textContent` rendering; no `eval` or dynamic HTML injection | Open browser DevTools Network tab and run demo; no requests should be made |
| Efficiency | Small client-side rule engine; parse once per analysis; bounded input/file sizes; no large libraries | Load demo corpus and analyze; review size limits |
| Testing | Node built-in automated tests and manual test checklist | Run `node tests/test_core.js` if Node.js is installed |
| Accessibility | Semantic landmarks, labels, heading hierarchy, keyboard-operable controls, skip link, live status, focus indicators, responsive layout, reduced-motion support | Navigate using Tab and test at narrow browser width |
| Problem Statement Alignment | Feature intake, source-section retrieval, verbatim evidence display, candidate conflict matrix, engineering controls, amendment injection and re-evaluation, legal-draft disclaimer | Follow the demo steps above |

## Testing
Automated tests require Node.js only for the test command; the application itself does not require Node.js.
```bash
node tests/test_core.js
```
The test suite checks section parsing, evidence retrieval, source-grounded output, missing-input validation, and amendment re-evaluation behavior.

## Important technical and legal limitations
- This is a **rule-based prototype**, not a production multi-agent legal system and not an autonomous legal reasoner.
- A keyword match is a candidate issue for human review, not proof of a legal conflict or legal applicability.
- The prototype does not determine jurisdictional scope, statutory definitions, exceptions, effective dates, case law, regulator guidance, or hierarchy of laws.
- It displays the complete text of retrieved sections from the uploaded corpus. It does not invent section numbers or paraphrase statutory text as a quote.
- The demo corpus and simulated amendment are entirely fictional. Do not present them as real laws.
- The prototype does not automatically decide which conflicting rule prevails. Human legal review is required.
- Do not weaken or omit mandatory statutory rights or notification deadlines for business convenience.
- Outputs are compliance-engineering drafts, not formal legal counsel.

## Security notes
Files are read locally in the browser. The prototype does not transmit uploaded documents. It accepts only `.txt` and `.md`, with a 1 MB per-file limit, 2 MB total limit, and five-file limit. Uploaded content is inserted as text, not interpreted as HTML. For real deployment, add independent security review, dependency governance, robust document parsing, audit logging, access control, and threat modelling.

## Suggested GitHub repository description
Evidence-linked regulatory conflict analysis prototype with local source ingestion, candidate conflict matrix, engineering controls, and amendment re-evaluation.
