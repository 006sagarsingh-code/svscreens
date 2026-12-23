/* Bridge for the Ghar design: exposes Lekha's own data and functions, and lets the new screens draw in place of the old ones.
   Calculations stay in Lekha – the new screens only call them. */
const LKX=window.LKX={toast,fmt,plain,esc,key,today,mLabel,dLabel,dLong,addMonth,addDay,daysIn,active,inMonth,balances,holders,me,wk,modesFor,partyMaps,sumPos,sumAdv,fuStatus,fuCount,stats,bookingStats,pendingBook,accountRows,siteRows,sortEntries,setView,setMonth,catBars,dayChart,entryTitle,entryList,txList,txInfo,txDayLabel,orderWise,clientLedger,clientById,periodOf,fmtDC,marginReport,maalReport,adDashHtml,adEntries,targetCard,staffBal,staffNames,isStaffH,healthIssues,healthCard,focusItems,briefCard,checkCard,clientReminder,bannerHtml,openJobs,hotJobs,payDueJobs,matPending,urg,timeLeft,dayDiff,slotLabel,jobMoney,billNo,jobRemarks,recvChips,recvBy,icJobFlagsHTML,reviewCard,origCard,costing,pct,who,mapHref,accOf,svPend,openEntry,openJobForm,openApprovals,openVoice,openBulk,openLead,spOpen,vhOpen,openSearch,openSettings,openMunshi,openBackup,openVisit,openPipeline,openService,openVoucher,openAdRecharge,lktTodo,lktOpenList,lktN,renderMain,openSheet,closeSheet,jobClicks,renderEntryForm,newDraft,smartFill,icLoad,icCap,icReady,icAge,icNice,compPanel,compRowTop,alertsBody,schedBody,planBody,maalBody,renderOrdersBody,qDue,pipeList,svcList,lastCheck,fyOf,jobFy,bySerialDesc,walletOf,openDayClose,openBanks,openRealBal,scheduleCard,openReceiptList,openRateCard,openTeamSetup,openWarrantySetup,openIcSettings,openClientSetup,txIcon,tm,moneyLine,cashIO,vhReport,dayIO,waNeed,dayFullyClosed,bkAge,bkAlert,renderManual,dueTs,modeTxt,walText,svAerovaBranch,openInstallers,askWho,icAutoFill,icDayJobs,icPts,icTCap,icOff,icDow,icNext,icFirstFree,icArea,icZone,icLoc,icStage,icMats,icItems,icRouteAll,icSuggest,icPSelSet,icPrintState,icNeedPrint,icLastPrint,icAbovePin,icSsOf,icOrdKey,IC_STAGE,IC_CK,IC_DAYS,wStatus,schedJobs,teamStats,allVisits,salesPerf,wkStart,salesNames,staffHolderName,tightStrip,ckCount,monthEnd,maalCount,marginRows,
get icCfg(){return icCfg},
get icPin(){return icPin},
get icPSel(){return icPSel},
get salesLb(){return salesLb},
get entries(){return entries},
get jobs(){return jobs},
get rcRecs(){return rcRecs},
get clients(){return clients},
get settings(){return settings},
get jobsReady(){return jobsReady},opening,icSrc,icRows,icCheck,icHard,icPieces,icDraft,icFix,icSnap,icDiff,icProdPdf,icProdSig,icMeshType,icRowFlags,icState:icPrintState,icSig1:icProdSig1,printQ:ids=>icProdPrint(ids.map(i=>jobs.get(i)).filter(Boolean)),convertQ:openConvert,importQ:()=>{try{return lktImportQ()}catch(e){}},mergeQ:rcMergeIntoOrder,openRc:openReceipt,get rc(){return rc},rcCalc,rcRowCalc,rcValidate,svKind,svLayers,svMeshNamed,svOpenings,svCanSleek,svIs4P,rowAcc:r=>!!(r.acc||icAcc(r)),jobUp:(i,u)=>jobUpdate(i,u,null),
get db(){return db},
get canWrite(){return canWrite},
get sampleFn(){return sampleFn},
get sheetOpen(){return sheetOpen},
get tgt(){return tgt},
get TYPES(){return TYPES},
get TYPE_ORDER(){return TYPE_ORDER},
get PRODUCTS(){return PRODUCTS},
get GENERAL(){return GENERAL},
get MN(){return MN},
get names(){return names},
get myId(){return myId},
get bkCfg(){return bkCfg},
get main(){return main},
get PARTNERS(){return PARTNERS},
get rates(){return rates},
get jdraft(){return jdraft},/* an order left halfway opens again exactly as it was typed */openDraft(d){jdraft={...newJob("order"),...d};renderJobForm()},
get visits(){return visits},
get VISIT_RES(){return VISIT_RES},
get sheetRoot(){return sheetRoot},
get LS(){return LS},
get ORD_ST(){return ORD_ST},
get team(){return team},
get kaamTab(){return kaamTab},set kaamTab(x){kaamTab=x},
get kaamQ(){return kaamQ},set kaamQ(x){kaamQ=x},
get khataTab(){return khataTab},set khataTab(x){khataTab=x},
get khataScope(){return khataScope},set khataScope(x){khataScope=x},
get curMonth(){return curMonth},set curMonth(x){curMonth=x},
get reg(){return reg},set reg(x){reg=x},
get txF(){return txF},set txF(x){txF=x},
get repTab(){return repTab},set repTab(x){repTab=x},
get teamTab(){return teamTab},set teamTab(x){teamTab=x},
get hlMore(){return hlMore},set hlMore(x){hlMore=x},
get ordFy(){return ordFy},set ordFy(x){ordFy=x},
get ordAcc(){return ordAcc},set ordAcc(x){ordAcc=x},
get ordSt(){return ordSt},set ordSt(x){ordSt=x},
get draft(){return draft},set draft(x){draft=x},
get photo(){return photo},set photo(x){photo=x},
get dupArmed(){return dupArmed},set dupArmed(x){dupArmed=x},
get view(){return view},set view(x){view=x},
get icSel(){return icSel},set icSel(x){icSel=x}};
/* the WhatsApp texts, for the settings screen and the test */
LKX.wa={openWaTexts,waSamples,waTemplates,IC_MSG,clientWaText,wcWaText,qMsg,svcMsg,leadMsg,on:waOn};
{const on=()=>window.GHL&&document.documentElement.classList.contains("gh");
const swap={renderHome:0,renderKaam:0,renderKhata:0,renderTxn:0,renderRegister:0,renderReport:0,renderTeam:0,renderManual:0};
const O=LKX.old={renderHome,renderKaam,renderKhata,renderTxn,renderRegister,renderReport,renderTeam,renderManual,jobCard,renderTypePicker,renderNav,renderRegList};
const via=(n,f)=>function(){if(on()&&GHL[n]){try{return GHL[n].apply(this,arguments)}catch(e){console.error("ghar "+n,e)}}return f.apply(this,arguments)};
renderHome=via("home",O.renderHome);renderKaam=via("kaam",O.renderKaam);renderKhata=via("khata",O.renderKhata);renderTxn=via("txn",O.renderTxn);renderRegister=via("register",O.renderRegister);renderReport=via("report",O.renderReport);renderTeam=via("team",O.renderTeam);renderManual=via("manual",O.renderManual);
jobCard=via("jobCard",O.jobCard);renderTypePicker=via("picker",O.renderTypePicker);
/* on screen: "lena / advance" instead of Dr / Cr (PDF statements keep their own wording) */
const dc=fmtDC;fmtDC=function(p){return on()?(!p?fmt(0):fmt(Math.abs(p))+(p>0?" lena":" advance")):dc(p)};
renderNav=function(){O.renderNav();if(on()&&GHL.nav)GHL.nav()}}
