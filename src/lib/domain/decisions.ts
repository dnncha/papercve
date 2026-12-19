import { z } from "zod";
import log from "../../../data/decisions.json";

const text=z.string().trim().min(1);
const url=z.string().url().startsWith("https://");
const reviewer=z.object({name:text,affiliation:text,disclosure:text,conflictFree:z.literal(true),statement:url});
export const decisionSchema=z.object({
  caseId:text,revision:text,subject:z.enum(["observation","impact"]),target:text,
  records:z.array(z.number().int().positive()).min(1),date:z.string().date(),
  editor:text,reason:text,sources:z.array(url).min(1),
  disposition:z.enum(["retained","amended","withdrawn","reopened"]),
  investigator:text,reviewers:z.array(reviewer).min(2)
}).refine(d=>{
  const names=[d.investigator,d.editor,...d.reviewers.map(r=>r.name)].map(n=>n.toLowerCase().replace(/^@/,""));
  return new Set(names).size===names.length && new Set(d.reviewers.map(r=>r.statement)).size===d.reviewers.length &&
    !names.slice(1).some(n=>["dnncha","donncha o’toole","donncha o'toole","bunsen"].includes(n));
},"A decision needs separate investigators, editors and two disclosed reviewers");
export const decisions=z.array(decisionSchema).parse(log).toSorted((a,b)=>a.date.localeCompare(b.date));
