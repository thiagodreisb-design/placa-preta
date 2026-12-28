/* A equipe da oficina: entregar o carro com uma ordem, levar alguém na compra, pedir a sua palavra,
   trabalhar junto, virar mestre, nunca ficar à toa e ter chefe. Só regra; as telas estão em delega.js. */

var OFICINA4=['mec','fun','pin','tap'], daOfi=f=>OFICINA4.includes(f.func), n1o=f=>f?f.nome.split(' ')[0]:'A oficina';
var QUEFAZ={mec:'Motor, câmbio, suspensão e freios, elétrica e pneus.',fun:'Lataria: amassado, ferrugem e solda.',pin:'Pintura, depois que a lataria fica pronta.',tap:'Interior: banco, forro e painel.'};
var AREA={mec:['motor','cambio','susp','eletr','pneu'],fun:['lata'],pin:['pint'],tap:['inter']};
var aqui=f=>!(typeof ausente==='function'&&ausente(f)), equipeOfi=()=>G.equipe.filter(f=>daOfi(f)&&aqui(f));
foraOfi=f=>!!(f.rua&&f.rua.d===G.dia&&G.hora<=f.rua.h);

/* ---------- mestre: o serviço repetido vira especialidade ---------- */
var MSIS=12, MMARCA=7;
var ehMestre=(f,c,s)=>(f.mSis&&f.mSis===s?1:0)+(f.mMarca&&c&&M(c.m).marca===f.mMarca?1:0);
var mestreTxt=f=>[f.mSis?'Mestre em '+(SISN[f.mSis]||'').toLowerCase():'',f.mMarca?'Mestre em '+f.mMarca:''].filter(Boolean).join(', ').replace(', Mestre',', mestre');
function contaMestre(f,c,s){ if(!SIS.includes(s)) return; const a=f.mk||(f.mk={}), b=f.ms||(f.ms={}), m=M(c.m).marca; a[m]=(a[m]||0)+1; b[s]=(b[s]||0)+1;
  if(!f.mSis&&s!=='pneu'&&b[s]>=MSIS){ f.mSis=s; avisa(n1o(f)+' já fez isso tantas vezes que virou mestre em '+SISN[s].toLowerCase()+'. Rende mais e faz melhor.','bom'); }
  else if(!f.mMarca&&a[m]>=MMARCA){ f.mMarca=m; avisa(n1o(f)+' conhece '+m+' de olho fechado. Virou mestre na marca.','bom'); } }
tetoMec=f=>f.mSis&&f.mSis===f.sis?96:90;
var _oTfx=tfx; tfx=function(f,q){ let s=_oTfx(f,q); if(q!=='v'&&q!=='q') return s; f=acheF(f); if(!f||!daOfi(f)) return s; const c=f.faz&&carro(f.faz), n=c?ehMestre(f,c,f.sis):0; if(n) s+=n*(q==='v'?.15:6); if(q==='v'&&G.chefe){ if(G.chefe===f.id) s-=.3; else if(chefeAqui()) s+=.08; } return q==='v'?lim(s,-.85,1.1):s; };
/* gente experiente às vezes já chega mestre em alguma coisa */
var _oCand=candidato; candidato=function(fn){ const f=_oCand(fn); if(daOfi(f)&&f.skill>=38&&chance(.16)){ f.mSis=um(AREA[fn].filter(s=>s!=='pneu')); f.sal=redondo(f.sal*1.1); } return f; };

/* rende e qualidade esperada de uma pessoa num serviço, sem pôr a pessoa lá de verdade */
function rendeEm(f,c,s,nv){ const a=[f.faz,f.sis], j={sis:s,nv:nv||'cap',tot:1,feito:0,q:0}, tem=c.jobs.some(x=>x.sis===s); f.faz=c.id; f.sis=s; if(!tem) c.jobs.push(j); try{ return {v:rendeMec(f,s),q:lim(f.skill+tfx(f,'q')+tfx(f,'var')*.15,10,tetoMec(f))}; }finally{ if(!tem) c.jobs.splice(c.jobs.indexOf(j),1); f.faz=a[0]; f.sis=a[1]; } }

/* ---------- ordens ---------- */
var ORDENS={
 giro:{n:'Giro rápido',d:'Só o que dá lucro. Para vender logo.'},
 capr:{n:'Caprichado',d:'Arruma tudo que não está bom, com peça paralela boa.'},
 rest:{n:'Restauração completa',d:'Tudo no padrão de época. Demora, custa e serve para placa preta.'} };
var quemFaz=s=>{ const l=equipeOfi(); return ['pneu','polir'].includes(s)?l:l.filter(f=>f.func===(ESPEC[s]||'mec')); };
var semOrdem=c=>!G.carros.includes(c)||c.cli?'Este carro não é seu.':c.cond?'Condenado. Só serve de doador.':c.onde!=='oficina'?'O carro precisa estar em uma vaga da oficina.':'';
function passosOrdem(c,t){ const fila=s=>c.jobs.some(j=>j.sis===s), x=Object.assign({},c,{jobs:c.jobs.slice()}), l=[]; let q;
  if(t==='giro') q=contaCarro(c).plano; else q=SIS.filter(s=>t==='rest'||eff(c,s,true)<84);
  const nv=t==='rest'?'orig':'cap'; for(const s of ORDEM){ if(!q.includes(s)||fila(s)) continue; if(podeServ(x,s,nv)) continue; l.push({s,nv}); x.jobs.push({sis:s}); }
  if(t!=='giro'&&G.ferr.politriz&&!fila('polir')&&!(c.polido&&G.dia-c.polido<20)&&l.length) l.push({s:'polir',nv:'cap'}); return l; }

/* prazo, custo, nota e lucro antes de confirmar. o: {fora, max} */
function estimaOrdem(c,t,o){ o=o||{}; const L=passosOrdem(c,t), eq=equipeOfi(), livre={}, r={l:[],cortou:[],falta:[],pecas:0,terc:0,eu:0,paga:0,ticks:0}; let x=Object.assign({},c,{s:Object.assign({},c.s),d:c.d.slice(),jobs:[]}), lata=0, orig=c.orig;
  /* o que cada um já tem na frente */
  for(const f of eq){ let h=0; for(const k of G.carros) if(k!==c&&k.onde==='oficina'&&!k.espera) for(const j of k.jobs) if(!j.terc&&(ESPEC[j.sis]||'mec')===f.func) h+=(j.tot-j.feito)/rendeEm(f,k,j.sis,j.nv).v/Math.max(1,eq.filter(g=>g.func===f.func).length); livre[f.id]=Math.ceil(h)+(foraOfi(f)?1:0); }
  /* serviço que já estava na fila deste carro entra na conta do prazo */
  const todos=c.jobs.map(j=>({s:j.sis,nv:j.nv,j})).concat(L).sort((a,b)=>ORDEM.indexOf(a.s)-ORDEM.indexOf(b.s));
  for(const p of todos){ const ja=p.j, s=p.s, os=ja?{pecas:0,horas:ja.tot-ja.feito}:s==='polir'?{pecas:custoBanho(c),horas:1}:orcaServ(x,s,p.nv); let px=ja?0:s==='polir'?os.pecas:os.pecas-(p.nv==='orig'?0:Math.min(usaPeca(c,os.pecas),Math.max(0,(G.pecas[M(c.m).marca]||0)-(r.est||0)))); if(!ja&&s!=='polir') r.est=(r.est||0)+os.pecas-px;
    const quem=quemFaz(s); let f=null, fim=0, q=55, ct=0, ini=s==='pint'?lata:s==='polir'?r.ticks:0;
    if(ja&&ja.terc){ fim=ini+Math.ceil(os.horas/.55); q=72; } else if(quem.length){ for(const g of quem){ const e=rendeEm(g,c,s,p.nv), z=Math.max(livre[g.id],ini)+Math.max(1,Math.ceil(os.horas/e.v-.02)); if(!f||z<fim){ f=g; fim=z; q=e.q; } } } else { if(!r.falta.includes(ESPEC[s]||'mec')) r.falta.push(ESPEC[s]||'mec'); if(o.fora){ ct=custo(98)*Math.ceil(os.horas); fim=ini+Math.ceil(os.horas/.55); q=72; } }
    const eu=!f&&!ct&&!(ja&&ja.terc); if(!ja&&o.max!=null&&r.paga+px+ct>o.max+1){ r.cortou.push(s); continue; } if(f) livre[f.id]=fim; r.pecas+=px; r.terc+=ct; r.paga+=px+ct; if(eu) r.eu++; else { r.ticks=Math.max(r.ticks,fim); if(s==='lata') lata=fim; }
    r.l.push({s,nv:p.nv,px,ct,f:f?f.id:null,fora:!!ct||!!(ja&&ja.terc),eu,ja:!!ja,h:os.horas,fim,q}); if(s!=='polir'){ x=Object.assign(comServ(x,s,p.nv,q+qualFerr(s)),{jobs:[]}); if(p.nv==='orig'){ orig=lim(orig+PESO[s]*70,0,100); x.orig=orig; } } else x=Object.assign({},x,{s:Object.assign({},x.s,{pint:Math.max(x.s.pint,Math.min(92,x.s.pint+7)),inter:Math.max(x.s.inter,Math.min(90,x.s.inter+8))}),polido:G.dia}); }
  const v0=valor(c,'sab'), v1=valor(x,'sab'); r.nota0=Math.round(nota(c,true)); r.nota=Math.max(r.nota0,Math.round(nota(x,true))); r.sobe=redondo(Math.max(0,v1-v0)); r.vale=redondo(v1); r.lucro=redondo(v1-v0-r.paga); r.placa=t==='rest'&&!c.placa&&!c.cons&&!r.eu&&!exigePlaca(x).length?redondo(v1*1.22-v0-r.paga-custo(1800)):null; r.dias=diasDe(r.ticks); return r; }
/* a oficina trabalha dez horas por dia, até as 18h */
var diasDe=t=>{ const hoje=Math.max(0,18-Math.floor(G.hora)); return t<=hoje?0:1+Math.floor((t-hoje-1)/10); };
var quandoTxt=n=>n<=0?'hoje':n===1?'amanhã':n<6?DS[diaSem(G.dia+n)]+', em '+n+' dias':'em '+n+' dias';

function daOrdem(c,t,o){ o=o||{}; const no=semOrdem(c); if(no) return no; const L=passosOrdem(c,t); if(!L.length&&!c.jobs.length) return 'Não tem o que fazer nele.'; const A=c.ordem;
  c.ordem={t,max:Math.max(0,Math.round(o.max==null?1e12:o.max)),gasto:0,rest:L,fora:!!o.fora,auto:!!o.auto,venda:!!o.venda,por:o.por||null,dia:G.dia,nota0:A?A.nota0:Math.round(nota(c,true)),v0:A?A.v0:Math.round(valor(c,'sab')),g0:A?A.g0:c.gasto,cortou:[]}; delete c.meu; G.stats.ordens=(G.stats.ordens||0)+1;
  if(o.fora) for(const j of c.jobs) if(!j.terc&&!quemFaz(j.sis).length){ const v=custoTerc(j); if(v<=c.ordem.max-c.ordem.gasto&&terceiriza(c,j)==='ok') c.ordem.gasto+=v; } tocaOrdem(c); return 'ok'; }
function tiraOrdem(c){ delete c.ordem; delete c.espera; }

/* compra a peça e põe na fila, até onde o limite e o caixa deixam. Roda ao entregar e a cada hora */
function tocaOrdem(c){ const O=c.ordem; if(!O) return; if(c.cond||c.onde==='loja'||c.onde==='acervo'){ delete c.ordem; delete c.espera; return; } if(c.onde!=='oficina') return; if(c.espera&&!G.pend.some(p=>p.k==='surpresa'&&p.c===c.id)) delete c.espera; if(c.espera) return; O.seca=0;
  for(const x of O.rest.slice()){ const tira=()=>{ O.rest=O.rest.filter(y=>y!==x); }; if(x.s==='polir'){ if(O.rest.length>1||c.jobs.length) continue; const v=custoBanho(c); if(O.gasto+v>O.max){ tira(); O.cortou.push('polir'); continue; } if(v>G.caixa){ O.seca=redondo(v-G.caixa)||50; continue; } if(pedePolir(c)==='ok'){ O.gasto+=v; if(O.fora&&!quemFaz('polir').length){ const j=c.jobs.find(j=>j.sis==='polir'), w=j?custoTerc(j):0; if(j&&terceiriza(c,j)==='ok') O.gasto+=w; } } tira(); continue; }
    if(podeServ(c,x.s,x.nv)){ if(x.s==='pint'&&O.rest.some(y=>y.s==='lata')) continue; tira(); continue; } const px=caixaServ(c,x.s,x.nv), fora=O.fora&&!quemFaz(x.s).length, ct=fora?custo(98)*Math.ceil(orcaServ(c,x.s,x.nv).horas):0;
    if(O.gasto+px+ct>O.max+1){ tira(); O.cortou.push(x.s); continue; } if(px+ct>G.caixa){ O.seca=Math.max(50,redondo(px+ct-G.caixa)); continue; }
    if(pedeServ(c,x.s,x.nv,null)!=='ok'){ tira(); continue; } O.gasto+=px; tira(); if(fora){ const j=c.jobs.find(j=>j.sis===x.s), v=j?custoTerc(j):0; if(j&&terceiriza(c,j)==='ok') O.gasto+=v; } }
  if(!O.rest.length&&!c.jobs.length&&!c.espera) fimOrdem(c); }
function fimOrdem(c){ const O=c.ordem; if(!O) return; delete c.ordem; delete c.espera; const n=Math.round(nota(c,true)), v=redondo(valor(c,'sab')); c.feita={t:O.t,dia:G.dia,de:O.dia,n0:O.nota0,n,gasto:Math.max(0,c.gasto-O.g0),sobe:redondo(Math.max(0,v-O.v0)),cortou:O.cortou.slice()}; G.stats.entregues=(G.stats.entregues||0)+1;
  let onde=''; if(O.venda&&anda(c)&&!c.pai&&!c.cons&&cabe('loja')){ c.preco=redondo(valor(c,'cliente')*1.05); if(poe(c,'loja')){ c.desde=G.dia; onde=' Já está à venda por '+brl(c.preco)+'.'; if(typeof aoServico==='function') aoServico(c); } } avisa('A oficina terminou '+oA(c)+' '+nomeCarro(c)+': nota '+O.nota0+' para '+n+(c.feita.gasto?', '+brl(c.feita.gasto)+' gastos':'')+'.'+onde,'bom'); }
/* onde a ordem está agora, para a ficha do carro */
function estadoOrdem(c){ const O=c.ordem; if(!O) return null; const E=estimaResto(c), eu=c.jobs.filter(j=>!j.terc&&!quemFaz(j.sis).length); return {O,E,eu,fazendo:c.jobs.map(j=>({j,f:G.equipe.find(f=>f.faz===c.id&&f.sis===j.sis&&aqui(f))})).filter(x=>x.f||(x.j.terc&&jobAberto(c,x.j)))}; }
function estimaResto(c){ const eq=equipeOfi(), livre={}; let ult=0, lata=0; for(const f of eq) livre[f.id]=0; const l=c.jobs.map(j=>({s:j.sis,nv:j.nv,h:j.tot-j.feito,terc:j.terc})).concat((c.ordem?c.ordem.rest:[]).map(x=>({s:x.s,nv:x.nv,h:x.s==='polir'?1:orcaServ(c,x.s,x.nv).horas}))).sort((a,b)=>ORDEM.indexOf(a.s)-ORDEM.indexOf(b.s)); for(const p of l){ let f=null,fim=0; const ini=p.s==='pint'?lata:p.s==='polir'?ult:0; if(p.terc) fim=ini+Math.ceil(p.h/.55); else for(const g of quemFaz(p.s)){ const z=Math.max(livre[g.id],ini)+Math.max(1,Math.ceil(p.h/rendeEm(g,c,p.s,p.nv).v-.02)); if(!f||z<fim){ f=g; fim=z; } } if(f) livre[f.id]=fim; if(p.s==='lata') lata=fim; ult=Math.max(ult,fim); } return {ticks:ult,dias:diasDe(ult)}; }

/* ---------- surpresa no meio do serviço: resolve sozinho ou pede a sua palavra ---------- */
var _oTermina=terminaServ; terminaServ=function(c,j){ const f=typeof _ofi!=='undefined'&&_ofi&&!j.terc?G.equipe.find(f=>f.faz===c.id&&f.sis===j.sis):null, sis=j.sis, n0=G.pend.length, r=_oTermina(c,j); if(!r) return r; if(f) contaMestre(f,c,sis);
  if(j.mao&&j.mao>=j.tot*.6&&SIS.includes(sis)&&j.nv!=='qg'&&c.s[sis]<100){ c.s[sis]=Math.min(100,c.s[sis]+3); r.toque=true; r.alvo=c.s[sis]; }
  if(c.ordem&&!c.cli) for(const p of G.pend.slice()) if(p.k==='surpresa'&&p.c===c.id&&!p.visto_){ p.visto_=1; const d=c.d.find(x=>x.id===p.d), O=c.ordem, v=d?custoDef(c,{id:p.d}):0; if(!d||d.ok) continue; if(O.auto&&O.gasto+v<=O.max&&v<=G.caixa){ paga(v,'Resolver '+DEF(p.d).nome.toLowerCase(),'oficina'); c.gasto+=v; O.gasto+=v; d.ok=true; G.pend=G.pend.filter(x=>x!==p); avisa(n1o(f)+' achou '+DEF(p.d).nome.toLowerCase()+' n'+oA(c)+' '+nomeCarro(c)+' e já resolveu, por '+brl(v)+'.','info'); } else { p.f=f?f.id:''; c.espera=1; avisa(n1o(f)+' parou n'+oA(c)+' '+nomeCarro(c)+' e quer a sua palavra.','aten'); } } return r; };
var _oLe=lePend, _oDecide=decide;
lePend=function(p){ const r=_oLe(p); if(!r||p.k!=='surpresa'||p.f==null) return r; const c=carro(p.c), f=acheF(p.f), D=DEF(p.d), O=c.ordem, v=custoDef(c,{id:p.d}), q=c.jobs.length+(O?O.rest.length:0); r.titulo=(f?n1o(f):'A oficina')+' quer a sua palavra'; if(f){ delete r.quem; r.p=f; r.nome=f.nome; r.tipo=f.func==='tap'?'tap':'mec'; }
  r.texto=um0(['Abri e tinha mais coisa: ','Parei o serviço. Apareceu ','Antes de fechar, olha isso: '],p.d.length)+D.nome.toLowerCase()+'. '+D.pista+' O que eu faço?'; if(O&&O.max<1e11) r.texto+=' Já foram '+brl(O.gasto)+' de '+brl(O.max)+'.'; r.op.push({t:'Parar por aqui e vender como está',d:q?'Cancela o que falta. A peça já comprada vira estoque':'O defeito continua lá'}); return r; };
var um0=(l,n)=>l[n%l.length];
decide=function(p,i){ if(!p||p.k!=='surpresa'||p.f==null) return _oDecide(p,i); const c=carro(p.c), O=c&&c.ordem, v=c?custoDef(c,{id:p.d}):0; if(i>=3&&c){ G.pend=G.pend.filter(x=>x!==p); let vp=0; const M_=M(c.m).marca; for(const j of c.jobs.slice()) if(!j.terc&&j.feito<=0&&SIS.includes(j.sis)){ const w=redondo(orcaServ(Object.assign({},c,{jobs:[]}),j.sis,j.nv).pecas*.6); vp+=w; c.jobs=c.jobs.filter(x=>x!==j); } if(vp) creditoPeca(M_,vp); tiraOrdem(c); return {t:'Fechou o capô e parou por ali. O carro sai como está.',ef:vp?[['bom',brl(vp)+' em peças '+M_+' no estoque']]:[]}; }
  const r=_oDecide(p,i); if(r&&r.falta) return r; if(c){ if(O&&i===0) O.gasto+=v; if(!G.pend.some(x=>x.k==='surpresa'&&x.c===c.id)) delete c.espera; if(O) tocaOrdem(c); } return r; };

/* ---------- trabalhar junto ---------- */
/* quem larga o que está fazendo e vem para o seu lado: quem já está neste serviço, ou quem está livre */
function ajudante(c,j){ if(j.terc||G.hora>=18.5) return null; const l=quemFaz(j.sis).filter(f=>!foraOfi(f)&&(!f.faz||!carro(f.faz)||(f.faz===c.id&&f.sis===j.sis)||(carro(f.faz).espera)||!carro(f.faz).jobs.some(x=>x.sis===f.sis))); return l.sort((a,b)=>(b.faz===c.id?1:0)-(a.faz===c.id?1:0)||b.skill-a.skill)[0]||null; }

/* ---------- levar alguém na compra ---------- */
var OLHOU={bom:['Pode comprar sem medo, na minha parte está limpo.','Virei do avesso e não achei nada.','Este aqui foi bem cuidado. Alguém gostava dele.'],ruim:['Vem cá ver uma coisa.','Eu não compraria sem falar disso no preço.','Está bonito por fora. Por fora.']};
var chanceOlho=(f,d)=>{ const s=DEF(d).sis, perto=(f.func==='fun'&&s==='pint')||(f.func==='pin'&&s==='lata'); return s==='doc'?.03:(AREA[f.func]||[]).includes(s)?lim(.32+f.skill/150+(f.tr==='ouvido'?.15:0)+(f.mSis===s?.12:0),.35,.95):perto?lim(.25+f.skill/220,.3,.6):lim(.08+f.skill/420,.1,.3); };
var podeOlhar=c=>equipeOfi().filter(f=>!foraOfi(f)&&!(c.olhou&&c.olhou[f.id]));
function olhaCarro(c,f){ (c.olhou=c.olhou||{})[f.id]=G.dia; const antes=c.d.filter(d=>d.sab).length; for(const d of c.d) if(!d.sab&&!d.ok&&chance(chanceOlho(f,d.id))) d.sab=true; c.visto=Math.max(c.visto||0,1); let seg=null; const s=segAtivo(c); if(s&&!c.seg.sab&&chance((s.acha.nelson||0)*lim(f.skill/85,.3,1))){ c.seg.sab=true; seg=s; } f.rua={d:G.dia,h:G.hora+2}; f.faz=null; ganhaXp(f,2); G.stats.olhos=(G.stats.olhos||0)+1; passaHoras(.4,true); const novos=c.d.filter(d=>d.sab).length-antes, k=contaCarro(c); return {novos,seg,f,k,fala:um(novos||(seg&&seg.mal)?OLHOU.ruim:OLHOU.bom)}; }
/* no anúncio e no ferro-velho a pessoa que vende também tem jeito */
function pedeOlho(a,f){ if(a.fim) return {r:'recusa'}; if(a.jeito==='recusa'){ a.fala=um(['Trouxe a oficina inteira? Aqui ninguém abre nada.','Olhar de longe pode. Com chave na mão, não.']); a.hum=-1; a.recusou=true; return {r:'recusa'}; } const x=olhaCarro(a.carro,f); if(a.jeito==='fila'&&chance(.15)){ a.fim='perde'; a.fala='Enquanto vocês olhavam, a outra pessoa fez o pix. Fica para a próxima.'; a.hum=-1; return {r:'perdeu',x}; } if(x.seg&&x.seg.mal){ const cv=1-(1-x.seg.v)*(.62+habil('lab')/260); a.pede=redondo(a.pede*cv); a.min=redondo(a.min*cv*.95); a.hum=-1; a.fala='Puxa. Disso eu não sabia. Juro.'; } return {r:'ok',x}; }

/* ---------- sem carro na fila, ninguém fica à toa ---------- */
/* desmonta a sucata que você mandou, ou faz serviço rápido de portão: óleo, pastilha, lâmpada. Paga boa parte do salário, nunca tudo */
var HDESM=7;
vago=function(f){ const c=G.carros.find(c=>c.desm&&c.onde==='oficina'); if(c){ f.faz=c.id; f.sis='motor'; c.desm.h+=rendeMec(f,'motor'); c.desm.sk=Math.max(c.desm.sk||0,f.skill); ganhaXp(f,1); if(c.desm.h>=HDESM) fimDesm(c); return; } if(diaSem()===0) return; const v=Math.min((5.5+f.skill*.08)*idx()*Math.max(.3,1+tfx(f,'v')),salario(f)/60*.8); G.bico=(G.bico||0)+v; const m=placar(f); m.bal=(m.bal||0)+v; m.hb=(m.hb||0)+1; };
var ganhoDesm=(c,sk)=>redondo(valorDesmonte(c)*(1.15+(sk||0)/320));
function mandaDesmontar(c){ if(!G.carros.includes(c)||c.cli||c.cons||c.pai) return 'Não é seu para desmontar.'; if(c.onde!=='oficina') return 'O carro precisa estar em uma vaga da oficina.'; if(!equipeOfi().length) return 'Falta gente na oficina.'; tiraOrdem(c); c.jobs=[]; c.desm={h:0,sk:0}; return 'ok'; }
function fimDesm(c){ const v=ganhoDesm(c,c.desm.sk), m=M(c.m).marca, n=nomeCarro(c), a=oA(c); creditoPeca(m,v); G.stats.desmonte=(G.stats.desmonte||0)+1; perdeCarro(c); avisa('A oficina desmontou '+a+' '+n+'. São '+brl(v)+' em peças '+m+' no estoque.','bom'); if(typeof aoServico==='function') aoServico(c); }
var _oFimDia=fimDia; fimDia=function(){ const r=_oFimDia(); for(const c of G.carros) if(c.espera&&c.ordem) r.t.push('A oficina espera a sua palavra sobre '+oA(c)+' '+nomeCarro(c)+'. Está nos recados do celular.'); else if(c.ordem&&c.ordem.seca) r.t.push('Faltam '+brl(c.ordem.seca)+' para a oficina seguir com '+oA(c)+' '+nomeCarro(c)+'.'); return r; };
/* o dinheiro do portão entra às 18h, para aparecer nas contas do dia */
function fechaBico(){ const v=Math.round(G.bico||0); G.bico=0; if(v>0) recebe(v,'Serviços rápidos da oficina','servico'); }

/* ---------- chefe da oficina ---------- */
var chefe=()=>G.chefe&&G.equipe.find(f=>f.id===G.chefe&&daOfi(f))||null, chefeAqui=()=>{ const f=chefe(); return !!f&&aqui(f); };
var regraC=()=>{ const R=G.regra||(G.regra={desc:.06,tab:.12}); return R.chefe||(R.chefe={t:'giro',max:redondo(Math.max(custo(3000),G.caixa*.2)),fora:false,venda:true}); };
var podeChefe=f=>G.nivel<1?'Só a partir do galpão.':!daOfi(f)?'Só quem trabalha na oficina.':f.skill<40?'Precisa de habilidade 40.':'';
function viraChefe(f){ if(podeChefe(f)||G.chefe===f.id) return false; tiraChefe(); G.chefe=f.id; f.salC=f.sal; f.sal=redondo(f.sal*1.3); regraC(); avisa(n1o(f)+' agora manda na oficina. O resto da equipe fingiu surpresa.','bom'); return true; }
function tiraChefe(){ const f=G.equipe.find(f=>f.id===G.chefe); if(f&&f.salC){ f.sal=redondo(f.sal/1.3); delete f.salC; } G.chefe=null; }
/* a cada hora: dá ordem para carro parado, traz do pátio o que precisa de serviço e põe à venda o que ficou pronto */
var livreC=c=>!c.cli&&!c.cons&&!c.pai&&!c.cond&&!c.meu&&!c.desm&&!c.ordem&&!c.jobs.length;
function chefeToca(){ if(!chefeAqui()||G.hora<8||G.hora>18) return; const R=regraC(), f=chefe(), pensa=c=>{ if(c.chV===G.dia) return null; const E=estimaOrdem(c,R.t,{fora:R.fora,max:Math.min(R.max,G.caixa*.6)}), n=E.l.filter(x=>!x.eu); if(!n.length||(R.t==='giro'&&E.lucro<=0)){ c.chV=G.dia; return null; } return E; };
  for(const c of G.carros.filter(c=>c.onde==='oficina'&&livreC(c))){ if(R.venda&&prontoV(c)&&cabe('loja')){ c.preco=redondo(valor(c,'cliente')*1.05); if(poe(c,'loja')){ c.desde=G.dia; avisa(n1o(f)+' pôs '+oA(c)+' '+nomeCarro(c)+' à venda por '+brl(c.preco)+'.','info'); if(typeof aoServico==='function') aoServico(c); } continue; } if(pensa(c)){ daOrdem(c,R.t,{max:Math.min(R.max,G.caixa*.6),fora:R.fora,auto:true,venda:R.venda,por:f.id}); avisa(n1o(f)+' distribuiu o serviço d'+oA(c)+' '+nomeCarro(c)+'.','info'); } }
  if(cabe('oficina')){ const c=G.carros.find(c=>c.onde==='patio'&&livreC(c)&&!prontoP(c)&&pensa(c)); if(c&&poe(c,'oficina')){ avisa(n1o(f)+' trouxe '+oA(c)+' '+nomeCarro(c)+' do pátio para a oficina.','info'); if(typeof aoServico==='function') aoServico(c); } } }
var prontoP=c=>anda(c)&&nota(c,true)>=78;

var _oHoraOf=horaOficina; horaOficina=function(){ if(G.chefe&&!chefe()) G.chefe=null; chefeToca(); for(const c of G.carros.slice()) if(c.ordem) tocaOrdem(c); _oHoraOf(); for(const c of G.carros.slice()) if(c.ordem) tocaOrdem(c); if(G.hora>=18) fechaBico(); };
var _oDemite=demite; demite=function(id){ if(G.chefe===id) tiraChefe(); return _oDemite(id); };
var _oContrata=contrata; contrata=function(id){ const r=_oContrata(id); if(r){ const f=G.equipe.find(x=>x.id===id); if(f&&daOfi(f)) avisa(n1o(f)+' cuida de: '+QUEFAZ[f.func].toLowerCase()+' Entregue um carro na aba Serviços e deixe trabalhar.','info'); } return r; };

/* ---------- carreira salva ---------- */
function curaOfiC(c){ const O=c.ordem; if(O){ if(!ORDENS[O.t]||!Array.isArray(O.rest)) delete c.ordem; else { O.rest=O.rest.filter(x=>x&&(SIS.includes(x.s)||x.s==='polir')&&NIVEIS[x.nv]); for(const k of ['max','gasto','nota0','v0','g0']) if(typeof O[k]!=='number'||!isFinite(O[k])) O[k]=k==='max'?1e12:0; if(!Array.isArray(O.cortou)) O.cortou=[]; } } if(c.desm&&!(c.desm.h>=0)) delete c.desm; if(!c.ordem) delete c.espera; }
function curaOfiG(g){ for(const f of g.equipe||[]){ delete f.comEu; } if(g.chefe&&!(g.equipe||[]).some(f=>f.id===g.chefe)) g.chefe=null; if(g.bico!=null&&!(g.bico>=0)) delete g.bico; }

(function(){ const m={t:'Entregue um carro para a oficina',d:'Na aba Serviços do carro, escolha a ordem e o limite de gasto.',ok:()=>!(G.metaJa&&G.metaJa['Entregue um carro para a oficina'])&&(G.stats.entregues||0)>=1,pr:600}, i=METAS.findIndex(x=>x.t==='Monte uma equipe de 3'); METAS.splice(i<0?METAS.length:i,0,m); })();
