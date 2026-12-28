// Uruchamiane przez GitHub Actions: dopisuje prognozy do dziennika, rozlicza je i szyfruje kalendarz ForexFactory.
import fs from 'node:fs';import vm from 'node:vm';
const html=fs.readFileSync('index.html','utf8'),src=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const cut=src.indexOf('// ===== INTERFEJS =====');if(cut<0)throw new Error('Nie znaleziono silnika w index.html');
const read=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return d}};
const mem={'dywergencja-dziennik-1':JSON.stringify(read('dziennik.json',[]))};
// OECD odrzuca domyślny nagłówek języka z Node, więc podaję konkretny
const pobierz=(u,o={})=>fetch(u,{...o,headers:{'Accept-Language':'en',...o.headers}});
const ctx={console,Date,fetch:pobierz,AbortController,setTimeout,clearTimeout,Intl,crypto:globalThis.crypto,TextEncoder,TextDecoder,atob,btoa,window:{},localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v}}};
vm.createContext(ctx);vm.runInContext(src.slice(0,cut),ctx);
const HASLO=process.env.HASLO||'';let ff={};
if(HASLO){
  const old=read('kalendarz.enc.json',null);if(old?.c)try{ff=await ctx.unseal(old,HASLO)}catch{console.log('Hasło się zmieniło, zaczynam kalendarz od nowa.')}
  try{const r=await fetch(ctx.FFURL,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error('HTTP '+r.status);const n=ctx.calMerge(ff,await r.json());console.log('ForexFactory:',n,'publikacji');fs.writeFileSync('kalendarz.enc.json',JSON.stringify(await ctx.seal(ff,HASLO)))}catch(e){console.log('ForexFactory pominięte:',e.message)}
}else console.log('Brak sekretu HASLO, pomijam ForexFactory.');
// Tylko ceny zamknięcia z historii: bieżące notowania nie są tu potrzebne.
const A=await ctx.fetchHist(),t=ctx.ny();
let macro=[],bq=[];try{macro=await ctx.fetchMacro()}catch(e){console.log('OECD:',e.message)}try{bq=await ctx.fetchCal()}catch(e){console.log('biquote:',e.message)}
const sc={};macro.forEach(x=>{sc[x.c]=x.score});
// Ostatnia zamknięta sesja. Prognoza powstaje najpóźniej przed otwarciem następnej (9:00 w Nowym Jorku), nigdy wstecz.
let n=A.dates.length-1;while(n>0&&(A.dates[n]>t.d||(A.dates[n]===t.d&&t.h<17)))n--;
const d=A.dates[n],next=new Date(d+'T12:00:00Z');do next.setUTCDate(next.getUTCDate()+1);while([0,6].includes(next.getUTCDay()));
const nd=next.toISOString().slice(0,10),intime=t.d<nd||(t.d===nd&&t.h<9),complete=['US2Y','US10Y','EUR='].every(k=>A.last[k]>=d);
const log=JSON.parse(mem['dywergencja-dziennik-1']);
if(!intime)console.log('Sesja',d,'jest już nieaktualna, czekam na następne zamknięcie.');
else if(!complete)console.log('Brakuje cen zamknięcia za',d+', spróbuję przy następnym uruchomieniu.');
else if(!macro.length||!bq.length)console.log('Brakuje danych OECD lub kalendarza, spróbuję przy następnym uruchomieniu.');
else if(!log.some(r=>r.d===d)){
  const end=+new Date(d+'T21:00:00Z'),sup=ctx.supScores(ctx.calRows(bq,ff).filter(r=>r.t<=end)).v;
  ctx.PAIRS.forEach(p=>{const r=ctx.analyze(A,p,n,ctx.DAILY,sc,sup);if(r&&Math.abs(r.sum)>=2)log.push({d,p,dir:r.dir,sum:Math.abs(r.sum),px:+r.price.toFixed(5),vol:+r.vol.toFixed(6),z5:null,z10:null})});
}
mem['dywergencja-dziennik-1']=JSON.stringify(log);
const out=ctx.journal(A,sc,{}); // bez liveDay tylko rozlicza stare prognozy
fs.writeFileSync('dziennik.json','[\n'+out.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
console.log('Dziennik:',out.length,'prognoz, ostatni dzień:',out.at(-1)?.d??'brak');
