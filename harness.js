// Roteiro de testes do app Casa Viva: abre o index.html num navegador simulado (jsdom) com um Supabase de mentira.
const {JSDOM}=require('jsdom');const fs=require('fs');
const APP=process.env.APP||'/mnt/user-data/outputs/casa-viva-app/index.html';
const HTML=fs.readFileSync(APP,'utf8').replace(/<script src=[^>]*><\/script>/,'');
const MIN=[{id:'mB',nome:'Bastidores',ativo_no_app:true},{id:'mL',nome:'Louvor',ativo_no_app:true},{id:'mC',nome:'Casulo',ativo_no_app:true}];
const FUN=[{id:'f1',nome:'Projeção',ministerio_id:'mB'},{id:'f3',nome:'Mesa de Som',ministerio_id:'mB'},{id:'f2',nome:'Violão',ministerio_id:'mL'},{id:'f4',nome:'Teclado',ministerio_id:'mL'}];
const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' - '+m)};
async function run(name,cfg,steps){
  const calls=[];
  const data={servos:cfg.me||{id:'sA',nome_completo:'Admin Geral',admin_geral:true},ministerios:cfg.min||MIN,funcoes:cfg.fun||FUN,eventos:cfg.ev||[],servo_ministerios:cfg.vin||[],escalas:cfg.esc||[],evento_paletas:cfg.pal||[],servo_funcoes:cfg.sf||[],disponibilidade:cfg.disp||[],avisos:cfg.av||[],musicas:cfg.mus||[],setlist_itens:cfg.set||[],celulas:cfg.cels||[],escala_historico:cfg.hist||[]};
  const mk=t=>{const f={t,fl:[],op:'select'};const b={select(){return b},eq(c,v){f.fl.push([c,v]);return b},gte(){return b},in(c,v){f.fl.push([c,v]);return b},limit(){return b},order(){return b},maybeSingle(){f.s=1;return b},single(){f.s=1;return b},update(v){f.op='update';f.v=v;return b},delete(){f.op='delete';return b},insert(v){f.op='insert';f.v=v;return b},upsert(v,o){f.op='upsert';f.v=v;f.o=o;return b},
    then(r){calls.push({...f});r({data:f.op==='select'?(t==='servos'&&!f.s?(cfg.todos||[]):data[t]):null,error:(f.op==='insert'&&cfg.insErr)?{message:cfg.insErr}:null})}};return b};
  let authCb;const sb={from:mk,rpc:(n,a)=>{calls.push({rpc:n,a});const e=cfg.rpcErr&&cfg.rpcErr[n];return Promise.resolve({data:(()=>{const r=cfg.rpc&&cfg.rpc[n];return typeof r==='function'?r(a):(r||null)})(),error:e?{message:e}:null})},
    functions:{invoke:async(n,o)=>{calls.push({fn:n,o});return cfg.fn?cfg.fn(o):{data:null,error:null}}},
    auth:{signUp:async o=>{calls.push({signUp:o});return {data:{session:null},error:null}},onAuthStateChange:cb=>{authCb=cb},getSession:()=>Promise.resolve({data:{session:cfg.anon?null:{}}}),signOut:()=>Promise.resolve()}};
  const dom=new JSDOM(HTML,{runScripts:'dangerously',beforeParse(w){w.supabase={createClient:()=>sb}}});
  const w=dom.window,d=w.document,tick=()=>new Promise(r=>setTimeout(r,60));
  await tick();if(!cfg.anon)authCb('INITIAL_SESSION',{user:{id:'u1'}});await tick();
  const click=async s=>{const el=d.querySelector(s);if(!el)throw new Error('não achei '+s);el.click();await tick()};
  console.log('\n== '+name);await steps({d,w,calls,click,tick});
}
module.exports={run,ok,MIN,FUN};
