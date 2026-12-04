(function () {
  "use strict";
  const MAX_FILE_BYTES = 1024 * 1024;
  const MAX_TOTAL_BYTES = 2 * 1024 * 1024;
  const MAX_FILES = 5;
  const SAMPLE_FEATURE = "Build an international customer account feature for an e-commerce application. Customers in Northland and Southland can register, update profiles, and request deletion of personal data. Support regulatory audits while following data-storage, cross-border access, retention, and erasure requirements.";
  const DEMO_CORPUS = `NORTHLAND PERSONAL DATA ACT (FICTIONAL DEMO LAW)
Section 12 — Local storage
A controller shall store personal data of Northland residents on approved infrastructure located in Northland.

Section 13 — Erasure requests
A controller shall provide a process for a data subject to request erasure of personal data, subject to the exceptions stated in this Act.

Section 14 — Regulatory audit
A controller shall provide the competent authority with access to relevant records for a lawful regulatory audit, subject to appropriate safeguards.

SOUTHLAND DIGITAL ACCOUNTABILITY ACT (FICTIONAL DEMO LAW)
Section 21 — Cross-border access
A controller shall document and assess remote access to personal data from outside Southland before such access is enabled.

Section 22 — Retention
A controller shall define and document retention periods for personal data and securely dispose of data when the applicable retention period ends.

Section 23 — Breach notification
A controller shall notify the competent authority of a qualifying personal data breach within the period prescribed by this Act.`;
  const TOPICS = [
    {id:"storage", name:"Data localization / storage", keys:["local storage","located in","data residency","store personal data","infrastructure located"], action:"Keep the relevant resident data in the required approved region; verify hosting, backups, logs, and disaster-recovery copies."},
    {id:"crossborder", name:"Cross-border access", keys:["cross-border","remote access","outside","transfer","international access"], action:"Use a documented access assessment, least-privilege access, regional access controls, and auditable approvals before remote access."},
    {id:"erasure", name:"Erasure / deletion", keys:["erasure","delete","deletion","right to be forgotten"], action:"Build a traceable erasure workflow across active systems and processors, while separately handling any legally required exceptions or holds."},
    {id:"retention", name:"Retention / disposal", keys:["retention","retention period","dispose","disposal","retain"], action:"Create a data-category retention schedule and automated disposal controls; document narrowly scoped legal holds."},
    {id:"audit", name:"Regulatory audit access", keys:["audit","authority","regulatory access","records"], action:"Provide a controlled audit interface with scoped permissions, access logging, secure evidence export, and review."},
    {id:"breach", name:"Breach notification", keys:["breach","notify","notification","within the period"], action:"Maintain an incident workflow, escalation owner, evidence log, and deadline tracker for the statutory notification period."}
  ];

  function cleanText(value) {
    return String(value == null ? "" : value).replace(/\u0000/g, "").trim();
  }
  function parseSections(text, sourceName) {
    const lines = cleanText(text).split(/\r?\n/);
    const sections = [];
    let current = {heading: sourceName || "Uploaded source", body: []};
    function flush() {
      const body = current.body.join("\n").trim();
      if (body) sections.push({source: sourceName || "Uploaded source", heading: current.heading, text: body});
    }
    for (const line of lines) {
      const m = line.match(/^\s*(Section|Sec\.?|Article|Art\.?)\s+([A-Za-z0-9.-]+)\s*(?:[—:.-]\s*)?(.*)$/i);
      if (m) {
        flush();
        current = {heading: (m[1] + " " + m[2] + (m[3] ? " — " + m[3] : "")).trim(), body: []};
      } else if (/^\s*[A-Z][A-Z0-9\s&()'-]{5,}\s*$/.test(line) && line.trim()) {
        if (current.body.length) flush();
        current = {heading: line.trim(), body: []};
      } else {
        current.body.push(line);
      }
    }
    flush();
    return sections;
  }
  function retrieveEvidence(feature, sections) {
    const featureLower = cleanText(feature).toLowerCase();
    const tokens = featureLower.split(/[^a-z0-9]+/).filter(t => t.length > 3);
    return sections.map(section => {
      const hay = (section.heading + " " + section.text).toLowerCase();
      const hits = [];
      for (const topic of TOPICS) {
        const matched = topic.keys.filter(k => hay.includes(k) && (featureLower.includes(k) || topic.keys.some(x => featureLower.includes(x))));
        if (matched.length) hits.push({topic: topic.id, matched: Array.from(new Set(matched))});
      }
      const score = tokens.reduce((n, token) => n + (hay.includes(token) ? 1 : 0), 0);
      return {section, hits, score};
    }).filter(item => item.hits.length || item.score >= 2);
  }
  function analyze(feature, sourceDocs) {
    const normalizedFeature = cleanText(feature);
    if (normalizedFeature.length < 20) throw new Error("Please describe the product feature in at least 20 characters.");
    if (!sourceDocs || !sourceDocs.length) throw new Error("Please upload regulatory source text or load the demo corpus.");
    const sections = sourceDocs.flatMap(doc => parseSections(doc.text, doc.name));
    const evidence = retrieveEvidence(normalizedFeature, sections);
    const byTopic = new Map();
    for (const item of evidence) for (const hit of item.hits) {
      if (!byTopic.has(hit.topic)) byTopic.set(hit.topic, []);
      byTopic.get(hit.topic).push(item);
    }
    const conflicts = [];
    for (const topic of TOPICS) {
      const matches = byTopic.get(topic.id) || [];
      if (matches.length) {
        conflicts.push({
          topic: topic.name,
          evidenceCount: matches.length,
          evidence: matches.map(m => m.section.heading + " (" + m.section.source + ")"),
          tension: "Potential design tension to review. The supplied source text contains relevant requirements, but the text alone does not establish that the provisions legally conflict.",
          action: topic.action
        });
      }
    }
    const actions = conflicts.map(c => c.action);
    if (!actions.length) actions.push("No rule-based topic match was found. Review the feature manually and provide more complete, authoritative source text.");
    actions.push("Have qualified counsel validate jurisdiction, scope, exceptions, definitions, effective dates, and the complete statutory context before implementation.");
    return {evidence, conflicts, actions, sourceCount: sourceDocs.length, sectionCount: sections.length};
  }
  function exportText(feature, report) {
    const out = ["LEXFORGE — COMPLIANCE-ENGINEERING DRAFT", "Generated locally in browser", "", "FEATURE", feature, "", "IMPORTANT: Not formal legal counsel. Candidate matches are not legal conclusions.", "", "RETRIEVED EVIDENCE"];
    report.evidence.forEach(e => out.push("", e.section.heading + " | " + e.section.source, e.section.text));
    out.push("", "CANDIDATE TOPICS");
    report.conflicts.forEach(c => out.push("", c.topic, "Potential tension: " + c.tension, "Suggested control: " + c.action));
    out.push("", "ACTIONS", ...report.actions.map((a, i) => (i+1) + ". " + a));
    return out.join("\n");
  }

  const core = {parseSections, retrieveEvidence, analyze, exportText, cleanText, DEMO_CORPUS, TOPICS};
  if (typeof globalThis !== "undefined") globalThis.LexForgeCore = core;
  if (typeof document === "undefined") return;

  const $ = id => document.getElementById(id);
  let documents = [];
  let lastReport = null;
  let amendmentAdded = false;
  const feature = $("feature");
  const fileInput = $("corpus-files");

  function setStatus(message, good) {
    $("corpus-status").textContent = message;
    $("corpus-status").className = good ? "status-good" : "status-warn";
  }
  function updateFeatureCount() { $("feature-count").textContent = feature.value.length + " / 5000"; }
  function renderFiles() {
    const list = $("file-list");
    list.replaceChildren();
    if (!documents.length) {
      const p = document.createElement("p"); p.className = "empty"; p.textContent = "No source files loaded yet."; list.append(p); return;
    }
    documents.forEach(doc => {
      const row = document.createElement("div"); row.className = "file-item";
      const name = document.createElement("strong"); name.textContent = doc.name;
      const size = document.createElement("span"); size.textContent = (doc.bytes / 1024).toFixed(1) + " KB";
      row.append(name, size); list.append(row);
    });
  }
  async function loadFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    if (documents.length + incoming.length > MAX_FILES) { setStatus("Maximum 5 source files allowed.", false); return; }
    let total = documents.reduce((n, d) => n + d.bytes, 0);
    const additions = [];
    for (const file of incoming) {
      if (!/\.(txt|md)$/i.test(file.name)) { setStatus("Unsupported file: " + file.name + ". Please use .txt or .md.", false); return; }
      if (file.size > MAX_FILE_BYTES) { setStatus(file.name + " exceeds the 1 MB per-file limit.", false); return; }
      total += file.size;
      if (total > MAX_TOTAL_BYTES) { setStatus("Total source text exceeds 2 MB.", false); return; }
      additions.push({name: file.name, text: await file.text(), bytes: file.size});
    }
    documents = documents.concat(additions);
    renderFiles(); setStatus(documents.length + " source file(s) ready for local analysis.", true);
  }
  function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }
  function renderReport(report) {
    $("results").hidden = false;
    const cards = $("summary-cards"); cards.replaceChildren();
    [["Source files", report.sourceCount], ["Sections parsed", report.sectionCount], ["Candidate topics", report.conflicts.length]].forEach(([label, value]) => {
      const card = make("div", "metric"); card.append(make("strong", "", String(value)), make("span", "", label)); cards.append(card);
    });
    const evidenceList = $("evidence-list"); evidenceList.replaceChildren();
    if (!report.evidence.length) evidenceList.append(make("p", "muted", "No relevant section was retrieved. Add more complete source text or revise the feature description."));
    report.evidence.forEach(item => {
      const card = make("article", "evidence-card");
      card.append(make("div", "source-label", item.section.source));
      card.append(make("h4", "", item.section.heading));
      card.append(make("blockquote", "quote", item.section.text));
      if (item.hits.length) card.append(make("p", "small muted", "Matched topics: " + item.hits.map(h => h.topic).join(", ")));
      evidenceList.append(card);
    });
    const rows = $("conflict-rows"); rows.replaceChildren();
    report.conflicts.forEach(c => {
      const tr = document.createElement("tr");
      [c.topic, c.evidence.join("; "), c.tension, c.action].forEach(value => { const td = document.createElement("td"); td.textContent = value; tr.append(td); });
      rows.append(tr);
    });
    if (!report.conflicts.length) {
      const tr = document.createElement("tr"); const td = make("td", "", "No candidate topic matched the supplied text. This does not mean the feature is legally compliant."); td.colSpan = 4; tr.append(td); rows.append(tr);
    }
    const actions = $("actions-list"); actions.replaceChildren();
    report.actions.forEach(a => actions.append(make("li", "", a)));
  }
  function runAnalysis() {
    try {
      lastReport = analyze(feature.value, documents);
      renderReport(lastReport);
      $("amendment-status").textContent = amendmentAdded ? "Amendment is included in this run. Compare the evidence and candidate topics above." : "";
      $("results").scrollIntoView({behavior: "smooth", block: "start"});
    } catch (err) { setStatus(err.message, false); }
  }

  feature.addEventListener("input", updateFeatureCount);
  $("sample-feature").addEventListener("click", () => { feature.value = SAMPLE_FEATURE; updateFeatureCount(); });
  fileInput.addEventListener("change", async e => { await loadFiles(e.target.files); fileInput.value = ""; });
  $("load-demo").addEventListener("click", () => {
    documents = [{name:"fictional_demo_regulations.txt", text:DEMO_CORPUS, bytes:new Blob([DEMO_CORPUS]).size}];
    amendmentAdded = false; renderFiles(); setStatus("Fictional demo corpus loaded. These are not real laws.", true);
  });
  $("clear-files").addEventListener("click", () => { documents = []; amendmentAdded = false; renderFiles(); setStatus("Sources cleared.", true); $("results").hidden = true; lastReport = null; });
  $("analyze").addEventListener("click", runAnalysis);
  $("amendment").addEventListener("click", () => {
    const amendment = "\n\nSOUTHLAND DIGITAL ACCOUNTABILITY AMENDMENT (FICTIONAL SIMULATION)\nSection 24 — Regional audit access\nA controller shall provide audit records through an approved Southland access gateway. Remote access outside Southland shall be assessed and documented before it is enabled.";
    if (!documents.length) { setStatus("Load source text before injecting an amendment.", false); return; }
    documents = documents.concat([{name:"fictional_amendment_simulation.txt", text:amendment, bytes:new Blob([amendment]).size}]);
    amendmentAdded = true; renderFiles(); setStatus("Fictional amendment added. Select Analyze feature again to re-evaluate.", true);
    $("amendment-status").textContent = "Amendment added. Rerun the analysis to refresh the report.";
  });
  $("export-report").addEventListener("click", () => {
    if (!lastReport) return;
    const blob = new Blob([exportText(feature.value, lastReport)], {type:"text/plain;charset=utf-8"});
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "lexforge-analysis-report.txt"; document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  });
  updateFeatureCount(); renderFiles();
})();