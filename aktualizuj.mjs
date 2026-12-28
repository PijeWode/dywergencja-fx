// Uruchamiane przez GitHub Actions: dopisuje prognozy do dziennika, rozlicza je i szyfruje kalendarz ForexFactory.
import fs from 'node:fs';import vm from 'node:vm';
const html=fs.readFileSync('index.html','utf8'),src=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const cut=src.indexOf('// ===== INTERFEJS =====');if(cut<0)throw new Error('Nie znaleziono silnika w index.html');
const read=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return d}};
const mem={'dywergencja-dziennik-1':JSON.stringify(read('dziennik.json',[]))};
const ctx={console,Date,fetch,AbortController,setTimeout,clearTimeout,Intl,crypto:globalThis.crypto,TextEncoder,TextDecoder,atob,btoa,window:{},localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v}}};
vm.createContext(ctx);vm.runInContext(src.slice(0,cut),ctx);
const HASLO=process.env.HASLO||'';let ff={};
if(HASLO){
  const old=read('kalendarz.enc.json',null);if(old?.c)try{ff=await ctx.unseal(old,HASLO)}catch{console.log('Hasło się zmieniło, zaczynam kalendarz od nowa.')}
  try{const r=await fetch(ctx.FFURL,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error('HTTP '+r.status);const n=ctx.calMerge(ff,await r.json());console.log('ForexFactory:',n,'publikacji');fs.writeFileSync('kalendarz.enc.json',JSON.stringify(await ctx.seal(ff,HASLO)))}catch(e){console.log('ForexFactory pominięte:',e.message)}
}else console.log('Brak sekretu HASLO, pomijam ForexFactory.');
const H=await ctx.fetchHist(),L=await ctx.fetchLive(),A=ctx.merge(H,L);
let macro=[],bq=[];try{macro=await ctx.fetchMacro()}catch(e){console.log('OECD:',e.message)}try{bq=await ctx.fetchCal()}catch(e){console.log('biquote:',e.message)}
const sc={};macro.forEach(x=>{sc[x.c]=x.score});const sup=ctx.supScores(ctx.calRows(bq,ff)).v;
if(ctx.ny().h<16)A.liveDay=null; // nowe prognozy zapisuje dopiero po zamknięciu giełdy w USA
const log=ctx.journal(A,sc,sup);fs.writeFileSync('dziennik.json','[\n'+log.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
console.log('Dziennik:',log.length,'prognoz, ostatni dzień:',log.at(-1)?.d??'brak');
