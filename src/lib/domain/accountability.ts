import type { UnifiedCase, CommunitySnapshot } from "../ledger";
import { caseParticipation } from "../review-scope";
import { reviewStanding } from "./result-check";
import { caseReading } from "./case-reading";
import { articleBody } from "./article-body";
import { discussion } from "./disputes";

export function scopeOfFinding(c:UnifiedCase) {
  const reading = caseReading(c);
  const inactive = ["withdrawn","overturned"].includes(c.baseStatus);
  const medical = ["clinical-guideline","drug-or-diagnostics","public-health-policy"].includes(c.triage?.downstreamImpact.domainRisk || "") ||
    /\b(vaccin\w*|patients?|mortality|clinical|treatment|cancer|diagnos\w*|therap\w*|medication|covid|randomi[sz]ed|nutrition|safety)\b/i.test([c.paperTitle,c.summary,reading.lead].join(" "));
  const caution = inactive ? "PubBug no longer stands behind this finding." :
    medical ? "This check alone cannot establish safety, effectiveness or a change in care." :
    "This check alone cannot establish intent or invalidate the whole paper.";
  const limit = inactive ? c.revisionNote || caution : c.investigationPacket.whatStillStands ||
    c.proofStandard?.impactTest.whatStillStands || articleBody(reading.articleId,c.claimRevisionHash).at(-1) || c.assumption || caution;
  return { inactive, medical, caution, limit, observation:inactive ? caution : reading.lead || reading.title,
    paper:c.paperTitle, source:c.source, location:c.location, revision:c.claimRevisionHash ?? null,
    origin:c.origin, revisionNote:c.revisionNote ?? null, prior:c.history ?? [], response:c.response ?? null,
    current:"https://pubbug.org"+c.canonicalPath };
}

export function evidenceRecord(c:UnifiedCase,data:CommunitySnapshot|null) {
  const participation=caseParticipation(c,data);
  const authors=participation.comments.filter(r=>r.status==="published" && (r.comment.authorDeclared || r.comment.kind==="author-response"));
  const debate=data ? discussion(c,participation) : null;
  const reports=participation.assessments.filter(r=>r.entry.status==="published" && r.outcome==="Verify");
  return { ...scopeOfFinding(c), standing:reviewStanding(c,data),
    matches:data ? reports.length : null, agentMatches:data ? reports.filter(r=>r.entry.agentMeta || (r.entry.comment ? r.entry.comment.agent : r.entry.agent)).length : null,
    challenges:data ? c.challenges : null, challengesBySubject:debate?.questions ?? null,
    authorResponses:data ? authors.map(r=>({number:r.number,body:r.comment.body,declared:true,anonymous:r.anonymous})) : null,
    next:debate?.summary?.next || c.investigationPacket.question || c.question };
}
