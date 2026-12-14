const {run,ok}=require('./harness');
const mk=(id,n,h,m)=>{const d=new Date(Date.now()+n*864e5);d.setUTCHours(h,m,0,0);return {id,nome:'Culto de domingo',inicio:d.toISOString(),ceia:false}};
const EV=[mk('m1',3,12,30),mk('t1',3,20,30),mk('m2',10,12,30)];
const LV=[{servo_id:'sI',ministerio_id:'mB',lider:true,aprovado:true,pausado:false,servos:{nome_completo:'Igor Cavalcante'}},{servo_id:'sM',ministerio_id:'mB',lider:false,aprovado:true,pausado:false,servos:{nome_completo:'Maria Silva'}}];
const ME={id:'sI',nome_completo:'Igor Cavalcante',admin_geral:false};
const EQ={equipe_do_ministerio:a=>a.p_ministerio==='mB'?[{evento_id:'m1',servo_nome:'Maria Silva',funcao_nome:'Projeção',status:'confirmado'},{evento_id:'m1',servo_nome:'Igor Cavalcante',funcao_nome:'Mesa de Som',status:'pendente'}]:[{evento_id:'m1',servo_nome:'Elano Dias',funcao_nome:'Violão',status:'confirmado'}],
  lideres_do_ministerio:a=>a.p_ministerio==='mB'?[{nome:'Igor Cavalcante'}]:[{nome:'Elano Dias'}]};
(async()=>{
 await run('Escalas: botão Ver escala do ministério abaixo da escolha dos cultos',{me:ME,vin:LV,ev:EV,rpc:EQ,pal:[{evento_id:'m1',ministerio_id:'mB',paleta:'Preto'}]},async({d,calls,click})=>{
   await click('[data-v=esc]');const lista=d.querySelector('.plist'),btn=[...d.querySelectorAll('button')].find(b=>/Ver escala do ministério/.test(b.textContent));
   ok(!!btn,'o botão "Ver escala do ministério" existe na aba Escalas');
   ok(!!(lista.compareDocumentPosition(btn)&4),'ele fica depois da lista de cultos');
   const criar=d.querySelector('[data-act=lt-go]');ok(!!(criar.compareDocumentPosition(btn)&4)&&criar.disabled,'fica abaixo do botão Criar escala, que continua desabilitado sem cultos marcados');
   await click('[data-act=min]');ok(calls.some(c=>c.rpc==='equipe_do_ministerio'&&c.a.p_ministerio==='mB'),'busca a equipe do ministério escolhido');
   const t=d.getElementById('app').textContent;ok(/Bastidores/.test(t)&&/Líder: Igor Cavalcante/.test(t),'abre a página do ministério com o líder');
   ok(/Maria Silva/.test(t)&&/Projeção/.test(t)&&/Mesa de Som/.test(t),'mostra quem está escalado em cada culto, com a função');
   ok(/Paleta de cores: Preto/.test(t),'mostra a paleta de cores do ministério no culto');
   await click('[data-act=back]');ok(!!d.querySelector('[data-act=lt-go]')&&d.querySelector('nav button.on').textContent.includes('Escalas'),'Voltar leva de volta à escolha dos cultos, na aba Escalas')});
 await run('Escalas: botão abre o ministério escolhido (admin)',{me:{id:'sA',nome_completo:'Admin Geral',admin_geral:true},vin:[],ev:EV,rpc:EQ},async({d,calls,click})=>{
   await click('[data-v=esc]');const sel=d.getElementById('lM');sel.value='mL';sel.dispatchEvent(new d.defaultView.Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,60));
   await click('[data-act=min]');ok(calls.some(c=>c.rpc==='equipe_do_ministerio'&&c.a.p_ministerio==='mL')&&/Louvor/.test(d.getElementById('app').textContent)&&/Elano Dias/.test(d.getElementById('app').textContent),'ao trocar o ministério, o botão abre a escala do Louvor')});
 await run('Escalas: servo comum não tem o bloco de montar escala',{me:{id:'sM',nome_completo:'Maria Silva',admin_geral:false},vin:[LV[1]],ev:EV},async({d,click})=>{
   await click('[data-v=esc]');ok(![...d.querySelectorAll('button')].some(b=>/Ver escala do ministério/.test(b.textContent)),'o botão aparece só onde se monta escala (líder e admin)')});
})();
