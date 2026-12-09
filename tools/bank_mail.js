// GitHub Action: reads bank alert e-mails (Gmail, IMAP) and drops them into Lekha (lk/bankmail) for automatic hisaab.
// Needs repo secrets GMAIL_USER (e.g. 006sagarsingh@gmail.com) and GMAIL_APP_PASS (Google Account → Security → App passwords) + FIREBASE_SA.
const admin=require("firebase-admin");const {ImapFlow}=require("imapflow");const {simpleParser}=require("mailparser");const crypto=require("crypto");
const sa=JSON.parse(process.env.FIREBASE_SA||"{}"),U=String(process.env.GMAIL_USER||"").trim(),P=String(process.env.GMAIL_APP_PASS||"").replace(/\s+/g,"");
if(!sa.private_key||!U||!P){console.log("FIREBASE_SA / GMAIL_USER / GMAIL_APP_PASS not set – skipping bank e-mail");process.exit(0)}
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});const db=admin.database();
const BANK=/hdfcbank|icicibank|axisbank|axis\.bank|sbi\.co\.in|onlinesbi|kotak|yesbank|idfcfirst|indusind|pnb|bankofbaroda|bobibanking|aubank|federalbank|canarabank|unionbank|idbibank|rblbank|paytmbank|airtelbank|bandhan|dbs\.com|sc\.com|citi|hsbc|jkbank|iob\.in|centralbank|ucobank|bankofindia|indianbank|equitas|ujjivan|slice|jupiter|fi\.money/i;
const TXN=/debited|credited|withdrawn|spent|deposited|received|transaction|transferred|payment/i;
const clean=s=>String(s||"").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&#8377;|₹/g,"Rs ").replace(/\s+/g," ").trim();
function snip(t){const i=t.search(/(?:rs\.?|inr)\s*[\d,]+/i);if(i<0)return t.slice(0,500);return t.slice(Math.max(0,i-160),i+340)}
(async()=>{const c=new ImapFlow({host:"imap.gmail.com",port:993,secure:true,auth:{user:U,pass:P},logger:false});await c.connect();let n=0,seen=0;const UNK={};
  const lock=await c.getMailboxLock("INBOX");try{const since=new Date(Date.now()-(Number(process.env.BM_DAYS)||3)*864e5);
    for await(const m of c.fetch({since},{envelope:true,source:true,internalDate:true})){const from=(m.envelope.from||[]).map(a=>a.address||"").join(",");if(!BANK.test(from)){if(/debit|credit|txn|transaction|upi|neft|imps/i.test(m.envelope.subject||""))UNK[from.split("@").pop()]=(UNK[from.split("@").pop()]||0)+1;continue}
      const subj=m.envelope.subject||"";const id=crypto.createHash("sha1").update(String(m.envelope.messageId||from+subj+m.internalDate)).digest("hex").slice(0,20);
      const ref=db.ref("lk/bankmail/"+id);if((await ref.get()).exists()){seen++;continue}
      const p=await simpleParser(m.source);const txt=clean(p.text||p.html||"");if(!TXN.test(subj+" "+txt))continue;
      const d={id,from,subject:clean(subj),body:snip(txt),date:+new Date(m.internalDate||p.date||Date.now()),at:Date.now()};
      await ref.set({j:JSON.stringify(d),m:null,t:Date.now()});n++}}
  finally{lock.release()}await c.logout();
  const old=(await db.ref("lk/bankmail").get()).val()||{};for(const k in old){if((old[k].t||0)<Date.now()-30*864e5)await db.ref("lk/bankmail/"+k).remove()}
  console.log(`bank mails added ${n}, already had ${seen}`);if(Object.keys(UNK).length)console.log("txn-like mails from other domains:",JSON.stringify(UNK));process.exit(0)})().catch(e=>{console.error("bankmail",e.message,e.authenticationFailed?"(Gmail login failed – app password galat)":"",e.responseText||"");process.exit(0)});
