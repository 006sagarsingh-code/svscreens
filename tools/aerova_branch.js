/* ===== Aerova Home Systems: 3 branches, 3 alag hisaab (Sagar, 15 Dec 2026) =====
   Delhi = "Aerova", Jhansi = "Aerova Jhansi", Punjab = "Aerova Punjab".
   An Aerova entry whose party / site / note / order says PUNJAB (or JHANSI) belongs to that branch — its ledger, statement and Kaam-wise report.
   Lump-sum Aerova payments with no branch written stay with Delhi. Amounts are never changed; only which branch book shows them. */
const SV_AEROVA_BR=[{acc:"Aerova Punjab",rx:/PUNJAB/,c:{id:"c_aerova_pb",name:"Aerova Home Systems - (Punjab)",accounts:["Aerova Punjab"],aliases:["aerova punjab","aerova home systems punjab","aerova home system punjab","punjab aerova"],phone:""}},
  {acc:"Aerova Jhansi",rx:/JHANSI/,c:null}];
function svAerovaBranch(e){if(!e)return "";const acc=String(e.account||"");const br=SV_AEROVA_BR.find(b=>b.acc===acc);if(br)return br.acc;
  let jt="";try{const j=e.jobId&&jobs.get(e.jobId);if(j)jt=[j.customer,j.address,j.dealer,j.account].join(" ")}catch(_){}
  const t=String([e.party,e.partyKey,e.site,e.customer,e.dealer,e.address,e.note,acc,jt].join(" ")).toUpperCase();if(!/AEROVA/.test(t))return "";
  const b=SV_AEROVA_BR.find(b=>b.rx.test(t));return b?b.acc:""}
/* make sure the Punjab branch exists in Clients ledger and Kaam kiska (in memory; saved with the owner's next Clients save) */
function svAerovaEnsure(){try{for(const b of SV_AEROVA_BR){if(!settings.accounts.includes(b.acc))settings.accounts=[...settings.accounts,b.acc];
    if(b.c&&clients&&Array.isArray(clients.list)&&clientsReady&&!clients.list.some(c=>(c.accounts||[]).includes(b.acc))){clients.list=[...clients.list,{...b.c}];_cliIdx=null}}}catch(_){}}
