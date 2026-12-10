const fs=require('fs');const h=fs.readFileSync(process.argv[2],'utf8');
eval(h.match(/function rcSlabFt[^\n]*\n/)[0]+h.match(/function rcUnitArea[^\n]*/)[0]+";"+h.match(/function rcSlab\(cm\)\{[^}]*\}/)[0]+";globalThis.A=rcUnitArea;globalThis.S=rcSlab");
const T=[[91.4,213.4,21],[90,210,21],[92,215,21],[100,200,24.5],[76,198,16.25],[120,240,32],[61,122,8],[150,225,37.5],[183,213,42],[45,60,3]];
let ok=1;for(const [w,h,e] of T){const a=A(w,h,0);console.log(w,h,S(w)+'"x'+S(h)+'"',a,a===e?'OK':'XX expected '+e);if(a!==e)ok=0}
console.log('min11',A(61,122,11),'min21',A(45,60,21));process.exit(ok?0:1)
