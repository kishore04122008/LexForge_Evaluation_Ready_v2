// Run: node tests/test_core.js
const fs = require("fs");
const vm = require("vm");
const assert = require("assert");
const source = fs.readFileSync(require("path").join(__dirname, "..", "app.js"), "utf8");
const context = {console};
vm.runInNewContext(source, context);
const core = context.LexForgeCore;
let passed = 0;
function test(name, fn) { try { fn(); passed++; console.log("PASS " + name); } catch (e) { console.error("FAIL " + name + ": " + e.message); process.exitCode = 1; } }

const sample = core.DEMO_CORPUS;
const docs = [{name:"demo.txt", text:sample}];

test("parses numbered statutory sections", () => {
  const sections = core.parseSections(sample, "demo.txt");
  assert(sections.length >= 6, "expected at least six sections");
  assert(sections.some(s => s.heading.includes("Section 12")));
});
test("retrieves evidence from supplied source text", () => {
  const report = core.analyze("Customer accounts need local storage, erasure, audits and cross-border access.", docs);
  assert(report.evidence.length > 0);
  assert(report.evidence.some(e => e.section.text.includes("Northland")));
});
test("candidate topics include storage and erasure", () => {
  const report = core.analyze("Provide local storage and an erasure request workflow for customer data.", docs);
  const topics = report.conflicts.map(c => c.topic).join("|");
  assert(topics.includes("storage"));
  assert(topics.includes("Erasure"));
});
test("rejects missing feature description", () => {
  assert.throws(() => core.analyze("short", docs));
});
test("rejects missing regulatory source", () => {
  assert.throws(() => core.analyze("A sufficiently detailed product feature description.", []));
});
test("amendment source can be re-evaluated", () => {
  const amended = sample + "\n\nSection 24 — Regional audit access\nA controller shall provide audit records through an approved access gateway.";
  const before = core.analyze("Support regulatory audits and cross-border access.", docs);
  const after = core.analyze("Support regulatory audits and cross-border access.", [{name:"amended.txt", text:amended}]);
  assert(after.sectionCount > before.sectionCount);
});
test("export includes disclaimer and source excerpt", () => {
  const report = core.analyze("Support customer data erasure requests.", docs);
  const exported = core.exportText("Support customer data erasure requests.", report);
  assert(exported.includes("Not formal legal counsel"));
  assert(exported.includes("Section 13"));
});
console.log(`\\n${passed}/7 tests passed.`);
