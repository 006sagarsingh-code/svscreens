/* Bridge for the Ghar design (quotation / team page): read-only access to the page state, screens are dressed after the page's own render. */
window.TMX={get TM(){return TM},main,esc,fmt,toast,render:()=>tmRender(),/* a quotation left halfway opens again exactly as it was typed */openDraft(d){TM.tab="q";TM.qEdit={id:"",d};tmQForm();tmQRecalc();window.scrollTo(0,0)}};
