import { STATIC_CASES } from "@/lib/ledger";
export const dynamic="force-dynamic";
export async function GET(req:Request) {
  const id=new URL(req.url).searchParams.get("case");
  const c=STATIC_CASES.find(row=>row.caseId===id && row.origin==="bunsen");
  if(!c) return Response.json({message:"No linked Bunsen record."},{status:404});
  try {
    const res=await fetch("https://bunsen.science/audits/ledger.json",{signal:AbortSignal.timeout(7000),next:{revalidate:600}});
    if(!res.ok) throw Error();
    const ledger=await res.json();
    if(ledger.schema!=="bunsen.case.ledger.v1") throw Error();
    const source=ledger.cases.find((r:{caseId:string})=>r.caseId===id);
    const same=Boolean(source && source.claimRevisionHash && source.claimRevisionHash===c.claimRevisionHash && source.doi?.toLowerCase()===c.doi.toLowerCase());
    const changed=!same || ["withdrawn","overturned","corrected","retracted"].some(status=>(source?.status===status)!==(c.baseStatus===status));
    return Response.json({changed,revision:source?.claimRevisionHash??null,message:changed?"The Bunsen version or publication status differs or is missing. Check the original before relying on this copy.":"The claim revision and publication status agree with Bunsen."});
  }catch{return Response.json({message:"Bunsen source status could not be checked."},{status:503});}
}
