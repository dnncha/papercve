import type { UnifiedCase, CommunitySnapshot } from "@/lib/ledger";
import { evidenceRecord } from "@/lib/domain/accountability";
import { ReviewActions } from "./ReviewActions";
import { Authorship } from "./Authorship";
export function EvidenceRecord({item:c,data}:{item:UnifiedCase;data:CommunitySnapshot|null}) {
  const e=evidenceRecord(c,data);
  return <section className="result-check" id="evidence-record" aria-label="Evidence and limits">
    <strong>{c.origin==="bunsen"?"Bunsen investigation":c.origin==="community"?"Community submission":"Curated example"} · {e.standing ? e.standing.independent ? "Independent human reproduction recorded" : "Independent human reproduction unconfirmed" : "Review data unavailable"}</strong>
    <p>{e.caution}</p>
    {e.challenges ? <p><a href="#discussion">{e.challenges} {e.challenges===1?"challenge":"challenges"} on this version</a> · {e.next}</p>:null}
    {e.revisionNote && <p><a href="#revision">Revision</a> · {e.revisionNote}</p>}
    {e.response && <p>Recorded response · {e.response}</p>}
    {e.authorResponses?.map(r=><blockquote key={r.number} style={{overflowWrap:"anywhere"}}><a href={"/records/"+r.number}>Author response · self-declared</a><p>{r.body}</p>{!r.anonymous && <Authorship number={r.number}/>}</blockquote>)}
    <details><summary>What does this check establish?</summary>
      <p><strong>Paper</strong> · <a href={c.source}>{c.paperTitle}</a> · {c.location}</p>
      <p><strong>Observation</strong> · {e.observation}</p>
      <p><strong>What remains open or unchanged</strong> · {e.limit}</p>
      <p><strong>Question for reviewers</strong> · {e.next}</p>
      {e.standing && <p>{e.matches} reported matches, including {e.agentMatches} with disclosed agent use. Human review of {e.standing.human} reports. Independent human reproduction of {e.standing.independent} matching reports. Undeclared tools, separate model runs and votes cannot establish independence.</p>}
      {e.medical && <p>Before drawing clinical conclusions, check the comparator, endpoint, denominator, uncertainty, corrections and evidence from other studies. A domain specialist should assess the clinical interpretation separately.</p>}
      <a href="/accountability">Who reviews these checks?</a> · <a href={"/api/changes?case="+encodeURIComponent(c.caseId)}>Follow changes as JSON</a>
    </details>
    {data && <><ReviewActions/><details><summary>Are you an author or appealing a decision?</summary>
      <p>Reply with a source and your reasoning. To request a withdrawal or appeal, identify the statement, decision and proposed change. Public replies can use a name or appear anonymously. Keep private information out.</p>
      <p>For public authorship evidence, include your ORCID URL in a named response. Add the published PubBug record URL to your public ORCID websites. Readers can then check it against the paper’s Crossref author list.</p>
      <ReviewActions authorOnly/></details></>}
  </section>;
}
