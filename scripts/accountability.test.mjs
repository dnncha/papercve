import test from "node:test";
import assert from "node:assert/strict";
import { require } from "./load-engine.mjs";
const { STATIC_CASES, toInvestigationPacket }=require("../src/lib/ledger.ts");
const { evidenceRecord }=require("../src/lib/domain/accountability.ts");
const { toClearinghouseRecord }=require("../src/lib/domain/clearinghouse.ts");
const { matchesAuthor }=require("../src/lib/domain/authorship.ts");
const { decisionSchema }=require("../src/lib/domain/decisions.ts");
const { score,campaigns }=require("../src/lib/domain/campaigns.ts");
const { deriveCaseImpact }=require("../src/lib/impact.ts");
test("a calculation, document or workbook alone cannot establish a reversal or synthetic origin",()=>{
  for (const epistemicClass of ["documented-record","artifact-anomaly","mathematical-contradiction"]){
    const c={...STATIC_CASES[0],epistemicClass,triage:undefined,impactOutcome:undefined,proofStandard:undefined,evidenceBlocks:[{kind:"data_workbook"}]};
    c.impact=deriveCaseImpact(c);
    assert.equal(c.impact.coreOverturn,false);
    const record=toClearinghouseRecord(c);
    assert.equal(record.triage.xEligible,false);
    assert.equal(record.triage.structuralSeverity,"panel-or-table-integrity");
    assert.equal(record.proofStandard.impactTest.present,false);
    assert.equal(record.proofStandard.impactTest.outcome,"untestable-without-raw-data");
  }
});
test("scope travels with every case and unavailable reviews never imply zero challenges",()=>{
  for(const c of STATIC_CASES){
    const e=toInvestigationPacket(c).scope;
    assert.ok(e.limit && e.caution && e.current && e.observation,c.slug);
    assert.equal(evidenceRecord(c,null).challenges,null);
    assert.equal(evidenceRecord({...c,baseStatus:"withdrawn"},null).observation,"PubBug no longer stands behind this finding.");
  }
});
test("authorship requires exact reciprocal links, including response ID",()=>{
  const id="0000-0000-0000-0001",authors=[{ORCID:"https://orcid.org/"+id}],links=[{url:{value:"https://pubbug.org/records/12"}}];
  assert.ok(matchesAuthor(id,12,authors,links));
  assert.ok(!matchesAuthor(id,1,authors,links));
  assert.ok(!matchesAuthor(id,12,[],links));
  assert.ok(!matchesAuthor(id,12,authors,[]));
});
test("a reviewer cannot decide their own dispute",()=>{
  const reviewer={name:"Alex",affiliation:"A",disclosure:"none",conflictFree:true,statement:"https://example.org/a"};
  const decision={caseId:"test",revision:"original",subject:"impact",target:"test",records:[1],date:"2026-12-19",editor:"Alex",reason:"test",sources:["https://example.org"],investigator:"Bunsen",disposition:"retained",reviewers:[reviewer,{...reviewer,name:"Jo",statement:"https://example.org/b"}]};
  assert.equal(decisionSchema.safeParse(decision).success,false);
  assert.equal(decisionSchema.safeParse({...decision,editor:"Kim"}).success,true);
});
test("unresolved and unreviewed cases are excluded from the error rate",()=>{
  assert.equal(campaigns[0].sample.length,18);
  assert.equal(score([{outcome:"unresolved"}]).interval,null);
  assert.deepEqual(score([{outcome:"material error"},{outcome:"excluded"},{outcome:"supported"}]),{n:2,errors:1,interval:"9.5–90.5%"});
});
test("medical impact requires a distinct specialist, sources and all assessment fields",()=>{
  const {specialistSchema}=require("../src/lib/domain/specialist.ts");
  const c=STATIC_CASES.find(row=>row.impact.domainRisk==="clinical-guideline");
  assert.equal(evidenceRecord(c,null).clinicalInterpretation,"unassessed");
  const r={caseId:c.caseId,revision:"original",reviewer:"A",investigator:"B",affiliation:"Public",expertise:"Trials",disclosure:"none",conflictFree:true,statement:"https://example.org/a",comparator:"standard care",endpoints:"mortality",statistics:"counts",corrections:"none found",widerEvidence:"indeterminate",interpretation:"unresolved",date:"2026-12-19"};
  assert.ok(specialistSchema.safeParse(r).success);
  assert.ok(!specialistSchema.safeParse({...r,reviewer:"B"}).success);
  assert.ok(!specialistSchema.safeParse({...r,comparator:""}).success);
});
