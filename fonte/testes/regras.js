/* Joga ao acaso, sem tela, e confere o estado depois de cada ação.
   uso: node testes/regras.js [sementes=12] [segundos=40] [trabalhadores=2] [primeira semente=1]
   Semente par respeita o que a tela deixa tocar; ímpar chama tudo em qualquer estado, até com carro, cliente e recado que já saíram do jogo.
   J=/outra/pasta/jogo/ testa outra cópia. Sai com código 1 se algo quebrar. */
const vm=require('vm'),fs=require('fs'),path=require('path'),wt=require('worker_threads');
const J=process.env.J||path.join(__dirname,'../jogo/');
const N=+process.argv[2]||12, SEG_=+process.argv[3]||40, K=+process.argv[4]||2, S0=+process.argv[5]||1;

const MOTOR=`
var ERR={}, CONTA={}, FEZ={}, fez=k=>{ FEZ[k]=(FEZ[k]||0)+1; }, ACAO='', PASSOS=0, DIAS=0, Q=1, LIVRE=false, BOM=null, VELHO=null, SOMBRA=0, LANC=[], CARGAS=0, QUEBROU=0;
var X=()=>{ Q=(Q*48271)%2147483647; return Q/2147483647; }, XI=(a,b)=>a+Math.floor(X()*(b-a+1)), XU=l=>l&&l.length?l[Math.floor(X()*l.length)]:undefined, XC=p=>X()<p;
var falha=(tipo,m)=>{ const e=new Error(m); e.tipo=tipo; throw e; };
/* todo dinheiro passa por paga e recebe: a sombra acusa quem mexe no caixa por fora */
var _paga=paga, _recebe=recebe;
paga=function(v,o,t){ if(typeof v!=='number'||!isFinite(v)) falha('DINHEIRO','paga '+v+' em '+o); if(v<0) falha('DINHEIRO','paga negativo '+v+' em '+o); LANC.push([o,-Math.round(v)]); SOMBRA-=Math.round(v); return _paga(v,o,t); };
recebe=function(v,o,t){ if(typeof v!=='number'||!isFinite(v)) falha('DINHEIRO','recebe '+v+' em '+o); if(v<0) falha('DINHEIRO','recebe negativo '+v+' em '+o); LANC.push([o,Math.round(v)]); SOMBRA+=Math.round(v); return _recebe(v,o,t); };

/* quem quebra recomeça com o caixa zerado de propósito */
var _recomeca=recomeca; recomeca=function(r){ SOMBRA=0; return _recomeca(r); };

/* ---------- invariantes ---------- */
var RUIM=/undefined|NaN|null|Infinity|\\[object|\\{\\w+\\}/;
var texto=(t,q)=>{ if(t==null) return; if(typeof t!=='string') falha('TEXTO',q+' não é texto: '+typeof t); if(RUIM.test(t)) falha('TEXTO',q+': '+t.slice(0,140)); };
function varre(o,c,pilha){ if(o===null||o===undefined) return; const t=typeof o; if(t==='number'){ if(!isFinite(o)) falha('NÚMERO',c+' = '+o); return; } if(t==='function') falha('SALVAR',c+' é função e some ao salvar'); if(t!=='object') return; if(pilha.includes(o)) falha('SALVAR',c+' dá volta em si mesmo'); pilha.push(o); if(o instanceof Set||o instanceof Map) falha('SALVAR',c+' é Set ou Map'); if(Array.isArray(o)) for(let i=0;i<o.length;i++) varre(o[i],c+'[]',pilha); else for(const k in o) varre(o[k],c+'.'+k,pilha); pilha.pop(); }
var entre_=(v,a,b,q)=>{ if(!(typeof v==='number'&&v>=a&&v<=b)) falha('FAIXA',q+' = '+v+' fora de '+a+' a '+b); };
function confereCarro(c,q,meu){ if(!M(c.m)) falha('CARRO',q+' modelo '+c.m); for(const s of SIS) entre_(c.s[s],0,100,q+' '+s); entre_(c.orig,0,100,q+' orig'); entre_(c.km,1,9e6,q+' km'); if(!c.cor||!c.cor[0]) falha('CARRO',q+' sem cor'); const v=new Set(); for(const d of c.d){ if(!DEF(d.id)) falha('CARRO',q+' defeito '+d.id); if(v.has(d.id)) falha('CARRO',q+' defeito repetido '+d.id); v.add(d.id); } if(c.seg&&!SEG(c.seg.id)) falha('CARRO',q+' segredo '+c.seg.id); entre_(c.compra,0,1e9,q+' compra'); entre_(c.gasto,0,1e9,q+' gasto');
  if(!meu) return; const f=new Set(); for(const j of c.jobs){ if(!ORDEM.includes(j.sis)) falha('OFICINA','serviço '+j.sis); if(f.has(j.sis)) falha('OFICINA','serviço repetido '+j.sis); f.add(j.sis); entre_(j.tot,.01,500,'horas '+j.sis); entre_(j.feito,0,j.tot,'feito '+j.sis); entre_(j.q,0,100,'capricho '+j.sis); } for(const x of ['real','sab','cliente']) entre_(valor(c,x),1,1e9,'valor '+x+' '+c.m); }
function confere(){ if(!G) falha('JOGO','G sumiu'); varre(G,'G',[]); if(G.caixa!==SOMBRA) falha('DINHEIRO','caixa '+G.caixa+' e os lançamentos dão '+SOMBRA); if(G.caixa%1) falha('DINHEIRO','caixa quebrado '+G.caixa);
  entre_(G.rep,0,100,'rep'); entre_(G.moral,0,100,'moral'); entre_(G.hora,8,20,'hora'); entre_(G.divida,0,1e10,'dívida'); entre_(G.suspeita||0,0,100,'suspeita'); entre_(G.nivel,0,4,'nivel'); if(G.dia%1) falha('FAIXA','dia '+G.dia); for(const k in G.hab) entre_(G.hab[k],0,100,'hab '+k);
  const ids=new Set(), vg=new Set(); for(const c of G.carros){ if(ids.has(c.id)) falha('CARRO','repetido na lista '+c.id); ids.add(c.id); confereCarro(c,'meu',true); if(!['loja','oficina','patio','rua','acervo'].includes(c.onde)) falha('VAGA','onde '+c.onde); if(['loja','oficina','patio'].includes(c.onde)){ if(!(c.vaga>=0&&c.vaga<cap(c.onde))) falha('VAGA',c.onde+' '+c.vaga+' de '+cap(c.onde)); const k=c.onde+c.vaga; if(vg.has(k)) falha('VAGA','duas vezes '+k); vg.add(k); } if(c.onde==='loja'&&!(c.preco>0)) falha('CARRO','à venda sem preço'); if(c.onde==='loja'&&c.cli) falha('CARRO','carro de cliente à venda'); if(c.cli&&!c.jobs.length) falha('OFICINA','conserto para fora sem serviço'); }
  for(const t of ['loja','oficina','patio']) entre_(cap(t),PONTOS[G.nivel].vagas[t][0]-1,PONTOS[G.nivel].vagas[t][1],'vagas '+t);
  const kc=new Set(); for(const k of G.clientes){ if(kc.has(k.id)) falha('CLIENTE','repetido'); kc.add(k.id); if(!['chega','conversa','leva','sai'].includes(k.est)) falha('CLIENTE','est '+k.est); if(k.est==='leva'||k.est==='sai') continue; if(!ids.has(k.c)) falha('CLIENTE',k.est+' e o carro sumiu'); entre_(k.max,1,1e9,'max do cliente'); if(!k.troca) entre_(k.oferta,1,1e9,'oferta do cliente'); texto(k.fala,'fala do cliente'); if(k.troca){ const T=k.troca; entre_(T.tab,1,1e9,'Tabela da troca'); entre_(T.min,1,1e9,'mínimo da troca'); entre_(k.pV,1,1e9,'pV'); entre_(k.pA,1,1e9,'pA'); if(!T.carros.length) falha('CLIENTE','troca sem carro'); for(const t of T.carros){ confereCarro(t,'troca'); if(ids.has(t.id)) falha('CLIENTE','carro da troca já é seu'); } } }
  const ps=new Set(); for(const p of G.pend){ if(ps.has(p)) falha('RECADO','repetido '+p.k); ps.add(p); if(p.carro&&p.k!=='volta'&&p.carro.s){ confereCarro(p.carro,'recado '+p.k); if(ids.has(p.carro.id)) falha('RECADO',p.k+' com carro que já é seu'); } const q=lePend(p); if(!q) continue; texto(q.titulo,'título '+p.k+' '+(p.id||'')); texto(q.texto,'recado '+p.k+' '+(p.id||'')); texto(q.nome,'nome '+p.k); for(const o of q.op){ texto(o.t,'opção '+p.k); texto(o.d,'dica '+p.k+' '+(p.id||'')); } if(q.op.length&&q.op.every(o=>o.falta)&&!p.res) falha('SAÍDA','recado '+p.k+' '+(p.id||'')+' com toda opção travada'); }
  const fs_=new Set(); for(const f of G.equipe){ if(fs_.has(f.id)) falha('EQUIPE','repetido'); fs_.add(f.id); if(!FUNC[f.func]) falha('EQUIPE','função '+f.func); entre_(f.skill,0,100,'habilidade'); entre_(salario(f),1,1e7,'salário'); if(f.faz&&!ids.has(f.faz)) falha('EQUIPE','trabalhando em carro que saiu'); } if(G.equipe.length>PONTOS[G.nivel].equipe) falha('EQUIPE','gente demais');
  const cs=new Set(); for(const a of G.anuncios.concat(G.ferro)){ if(a.fim) continue; if(a.casa!=null){ if(cs.has(a.casa)) falha('ANÚNCIO','casa repetida '+a.casa); cs.add(a.casa); } confereCarro(a.carro,'anúncio'); if(ids.has(a.carro.id)) falha('ANÚNCIO','carro anunciado já é seu'); entre_(a.pede,50,1e9,'pede'); entre_(a.min,50,a.pede,'mínimo do dono'); texto(a.fala,'fala do dono'); }
  if(!G.leilao||G.leilao.lotes.length!==6) falha('LEILÃO','sem lotes'); for(const l of G.leilao.lotes){ if(!l.feito) confereCarro(l.carro,'lote'); entre_(l.ini,50,1e9,'lance inicial'); entre_(l.av,50,1e9,'avaliação'); }
  if(G.obra&&G.obra.ate<G.dia) falha('OBRA','atrasada'); const ct=contasSemana(); for(const k in ct) entre_(ct[k],0,1e9,'conta '+k); entre_(limiteBanco(),0,1e12,'limite'); for(const k in G.pecas) entre_(G.pecas[k],0,1e9,'peças '+k); texto(G.avisos[0]&&G.avisos[0].t,'aviso'); }

/* ---------- conteúdo: tudo o que uma lista cita tem que existir em outra ---------- */
function conteudo(){ ACAO='conteúdo'; const ve=(ok,m)=>{ if(!ok) try{ falha('DADOS',m); }catch(e){ anota(e); } }, unico=(l,q)=>{ const v=new Set(); for(const x of l){ ve(!v.has(x.id),q+' repetido '+x.id); v.add(x.id); } }; novoJogo({semente:5});
  unico(MODELOS,'modelo'); unico(DEFEITOS,'defeito'); unico(EVENTOS,'evento'); unico(CONTOS,'conto'); unico(SEGREDOS,'segredo'); unico(PERFIS,'perfil'); unico(TRACOS.concat(OFIC),'jeito'); unico(MANIAS,'mania'); unico(CONQ,'conquista');
  for(const m of MODELOS){ ve(m.pr.length===3&&m.pr[0]<m.pr[1]&&m.pr[1]<m.pr[2],m.id+' preços '+m.pr); ve(m.anos[0]<=m.anos[1],m.id+' anos'); ve(m.cores&&m.cores.length&&m.cores.every(c=>c[0]&&/^#[0-9a-f]{6}$/i.test(c[1])),m.id+' cores'); ve(m.def.every(d=>DEF(d)),m.id+' defeito '+m.def.filter(d=>!DEF(d))); ve((m.fraco||[]).every(s=>SIS.includes(s)),m.id+' fraco'); ve(Object.keys(m.pub).every(a=>ARQ[a]&&FALAS.cliente[a]),m.id+' público'); ve(TIPON[m.tipo]&&['classico','neo','usado','importado'].includes(m.seg)&&ABRE[m.raro]!=null&&m.mo>0&&m.peca>0&&m.pop>=0&&isFinite(m.tend)&&m.marca,m.id+' ficha'); ve(ARTE[m.id],m.id+' sem desenho'); }
  for(const d of DEFEITOS) ve(d.sis==='doc'||SIS.includes(d.sis),d.id+' sistema'); for(const e of EVENTOS){ for(const o of e.op){ ve(o.sorte==null?o.r:o.bom&&o.ruim&&o.bom.r&&o.ruim.r,e.id+' opção sem resposta: '+o.t); for(const f of [o.ef,o.bom&&o.bom.ef,o.ruim&&o.ruim.ef].filter(Boolean)){ if(f.depois) ve(EV(f.depois.id),e.id+' leva a '+f.depois.id+', que não existe'); if(f.rival) ve(f.rival.id in G.rivais,e.id+' rival '+f.rival.id); if((f.vendaAlvo||f.sis)&&(e.alvo||'nenhum')==='nenhum') ve(false,e.id+' mexe em carro e não tem alvo'); if(f.ganhaModelo) ve([].concat(f.ganhaModelo.m).some(M),e.id+' modelo'); if(f.funcSai) ve(e.alvo==='func'||(e.quando||{}).func,e.id+' demite sem alvo'); } } } }

/* ---------- situações sem saída: só dormir, sem nada na mão, e o jogo tem que levar a algum lugar ---------- */
function semSaida(s){ const casos=[['caixa zero, sem carro',()=>{ G.caixa=0; G.carros=[]; }],['vermelho pequeno, sem carro',()=>{ G.caixa=-900; G.carros=[]; }],['vermelho pequeno, sem limite',()=>{ G.caixa=-900; G.carros=[]; G.rep=0; G.divida=limiteBanco(); }],['vermelho fundo, sem carro',()=>{ G.caixa=-90000; G.carros=[]; }],['só o carro do pai',()=>{ G.caixa=-5000; G.carros.forEach(c=>c.pai=true); G.pai.estado='achou'; }],['tudo cheio e sem caixa',()=>{ G.caixa=0; for(const o of ['loja','oficina','patio']) while(cabe(o)){ const c=geraCarro(escolheModelo(),{nota:40}); G.carros.push(c); poe(c,o); } }]];
  for(const [n,f] of casos){ ACAO='sem saída: '+n; try{ novoJogo({semente:s*31+7}); f(); SOMBRA=G.caixa; let verm=0; for(let i=0;i<120;i++){ const d=G.dia; fimDia(); confere(); if(G.dia!==d+1) falha('DIA','não virou'); verm=G.caixa<0?verm+1:0; if(verm>16) falha('SAÍDA','16 dias no vermelho e nada acontece'); } const nada=G.caixa<custo(700)&&!G.carros.length&&redondo(limiteBanco()-G.divida)<custo(700)&&!G.pend.some(p=>p.k==='os'); if(nada) falha('SAÍDA','120 dias depois não há dinheiro, carro nem crédito'); }catch(e){ anota(e); } } }

/* ---------- ações ---------- */
var meuCarro=()=>LIVRE&&XC(.12)&&VELHO?XU(VELHO.carros):XU(G.carros), pend_=f=>LIVRE&&XC(.12)&&VELHO?XU(VELHO.pend.filter(f)):XU(G.pend.filter(f));
var falando=()=>{ let k=LIVRE&&XC(.12)&&VELHO?XU(VELHO.clientes):XU(G.clientes.filter(k=>k.est==='conversa')); if(!k||XC(.1)){ const n=XU(G.clientes.filter(k=>k.est==='chega')); if(n){ abreCliente(n); k=n; } } return k; };
var anun=()=>{ if(LIVRE&&XC(.12)&&VELHO) return XU(VELHO.anuncios); const l=G.anuncios.concat(G.ferro,G.pend.filter(p=>p.k==='balcao').map(p=>p.a)).filter(a=>!a.fim); return XU(l); };
var troca_=()=>{ for(let i=0;i<4;i++){ const k=falando(); if(k&&(k.troca||LIVRE)&&(LIVRE||k.est==='conversa')) return k; } };
var ok=(k)=>k&&(LIVRE||k.est==='conversa');
/* o valor que abre a dica da opção tem que ser o valor lançado */
function escolhe(p,i){ const aqui=G.pend.includes(p), q=lePend(p), o=q&&q.op[i], ev=p.k==='ev'&&EV(p.id), certo=!ev||(ev.op[i]&&ev.op[i].sorte==null); if(!LIVRE&&(!o||o.falta)) return; LANC=[]; const r=decide(p,i); if(r&&r.falta) return; if(!r||r.t==null) falha('RECADO',p.k+' '+(p.id||'')+' opção '+i+' sem resposta'); texto(r.t,'resposta '+p.k+' '+(p.id||'')); (r.ef||[]).forEach(e=>texto(e[1],'efeito '+p.k)); if(G.pend.includes(p)) falha('RECADO',p.k+' respondido e continua na lista'); if(!o||!q||!aqui||!certo||(p.k==='cons')) return; const m=(ev?/(Custa |Rende |Vende por |[a-z\\d] por )R\\$\\u00a0([\\d.]+)(?![\\d.]* (?:a R\\$|por semana))/:/(^|^\\+)R\\$\\u00a0([\\d.]+)/).exec(o.d||''); if(m&&!/em peças da|em peças$|no estoque|vale |Cerca/.test(o.d)&&!(p.k==='esp')){ const v=+m[2].replace(/\\./g,''); if(v&&!LANC.some(l=>Math.abs(l[1])===v)) falha('PREÇO',p.k+' '+(p.id||(q.segredo&&q.segredo.id)||p.tipo||'')+' opção '+i+' mostrou '+v+' e lançou '+(LANC.map(l=>l[1]).join(', ')||'nada')); } }
var A={
 hora:[10,()=>passaHoras(XU([.1,.25,.5,1,1,3]),XC(.3))],
 dia:[2.2,()=>{ const d=G.dia, r=fimDia(); if(G.dia!==d+1) falha('DIA','não virou'); if(G.hora>13.01) falha('DIA','começou às '+G.hora); DIAS++; if(r.fim) QUEBROU++; r.t.forEach(t=>texto(t,'manhã')); texto(r.noticia,'notícia'); (r.mot||[]).forEach(t=>texto(t,'motivo')); if(r.contas) varre(r.contas,'contas',[]); checaMetas(); if(!G.anuncios) falha('DIA','sem anúncios'); }],
 metas:[1,()=>{ checaMetas().forEach(m=>texto(m.t,'meta')); }],
 visita:[4,()=>{ const a=anun(); if(a) visita(a); }],
 oferta:[7,()=>{ const a=anun(); if(!a) return; if(!LIVRE&&a.fim) return; const v=redondo(a.pede*(XC(.3)?1:.4+X()*.65)), cx=G.caixa, n=G.carros.length; const r=ofertaDono(a,v); if(r==='fecha'&&G.carros.length>n&&cx-G.caixa>Math.max(v,0)) falha('PREÇO','ofereceu '+v+' e pagou '+(cx-G.caixa)); }],
 pressa:[1,()=>{ const a=anun(); if(a&&(LIVRE||(a.jeito==='pressa'&&!a.fim))) fechaPressa(a); }],
 argumenta:[3,()=>{ const a=anun(); if(a&&(LIVRE||!a.fim)) argumenta(a,XI(0,LIVRE?5:Math.max(0,a.carro.d.length-1))); }],
 inspDono:[3,()=>{ const a=anun(), t=XU(['nelson','laudo','raio']); if(!a||(!LIVRE&&(a.fim||a.recusou||a.lona||(a.carro.insp||{})[t]))) return; pedeInsp(a,t); }],
 balcaoNao:[1,()=>{ const p=pend_(p=>p.k==='balcao'); if(p){ p.a.fim='perde'; G.pend=G.pend.filter(q=>q.a!==p.a); } }],
 lote:[.6,()=>{ compraLoteF(); }],
 olhaLote:[1.5,()=>{ olhaLote(XI(0,5)); }],
 inspLote:[.6,()=>{ const l=XU(G.leilao.lotes); if(!l.feito) inspeciona(l.carro,XU(['nelson','laudo','raio'])); }],
 pregao:[2.5,()=>{ const i=XI(0,5), l=G.leilao.lotes[i]; if(l.feito||(!LIVRE&&G.leilao.dia!==G.dia)) return; const P=pregao(i), v=l.ini*(1+X()*4), cx=G.caixa; let g=0; while(!P.fim&&g++<3000){ if(P.lider!=='eu'&&proximo(P)<=v&&XC(.8)) lanceMeu(P,XC(.15)); passoPregao(P); texto(P.fala,'leiloeiro'); } if(!P.fim) falha('CONGELA','pregão não acaba'); if(P.res==='meu'){ if(cx-G.caixa!==P.preco+P.taxa) falha('PREÇO','arremate mostrou '+(P.preco+P.taxa)+' e cobrou '+(cx-G.caixa)); if(G.caixa<0&&cx>=0) falha('DINHEIRO','arrematou sem caixa'); } }],
 guincho:[4,()=>{ const c=meuCarro(); if(c&&(LIVRE||['rua','acervo'].includes(c.onde))&&custoGuincho()<=G.caixa) guincho(c,XU(['oficina','loja','patio',undefined])); }],
 poe:[9,()=>{ const c=meuCarro(), t=XU(['loja','loja','oficina','patio']); if(!c||(c.cli&&t==='loja')) return; if(LIVRE&&!G.carros.includes(c)) return; if(poe(c,t)&&t==='loja') c.desde=G.dia; }],
 preco:[5,()=>{ const c=XU(G.carros.filter(c=>c.onde==='loja')); if(c) c.preco=redondo(valor(c,'cliente')*(.7+X()*.75)); }],
 conta:[.7,()=>{ const c=XU(G.carros); if(c&&!c.cli) c.conta=!c.conta; }],
 serv:[9,()=>{ const c=meuCarro(), s=XU(SIS), nv=XU(['qg','cap','cap','cap','orig']); if(!c||(!LIVRE&&(c.cli||c.onde!=='oficina'||podeServ(c,s,nv)))) return; const o=orcaServ(c,s,nv), cx=G.caixa; if(!LIVRE&&o.pecas>G.caixa) return; pedeServ(c,s,nv,s==='pint'?XU([c.cor.concat(c.cor2||[]),XU(M(c.m).cores),XU(CORES_LIVRES)]):null); if(cx-G.caixa>o.pecas) falha('PREÇO','serviço mostrou '+o.pecas+' e cobrou '+(cx-G.caixa)); }],
 trabalha:[12,()=>{ const c=meuCarro(), j=c&&XU(c.jobs); if(!j||(!LIVRE&&(c.onde!=='oficina'||!jobAberto(c,j)||G.hora>=19.9))) return; const h=G.hora, r=trabalho(c,j,X()); if(!(r.h>=0)) falha('OFICINA','horas '+r.h); }],
 terc:[1,()=>{ const c=meuCarro(), j=c&&XU(c.jobs); if(j&&(LIVRE||!j.terc)) terceiriza(c,j); }],
 polir:[1,()=>{ const c=meuCarro(); if(c&&(LIVRE||(c.onde==='oficina'&&!c.cli&&!c.jobs.some(j=>j.sis==='polir')))) pedePolir(c); }],
 roda:[.6,()=>{ const c=meuCarro(); if(c&&(LIVRE||(!c.cli&&c.onde==='oficina'))) pedeRoda(c,XU(RODAS)[0]); }],
 doc:[1,()=>{ const c=meuCarro(), d=c&&XU(defsDoc(c)); if(d&&(LIVRE||!d.res)) resolveDoc(c,d); }],
 placa:[1,()=>{ const c=meuCarro(); if(c&&(LIVRE||!c.cli)) pedePlaca(c); }],
 desmonta:[.7,()=>{ const c=meuCarro(); if(c&&(LIVRE||(!c.cli&&!c.cons&&!c.pai&&(c.cond||nota(c)<35)))) desmonta(c); }],
 doa:[1,()=>{ const c=meuCarro(); if(!c||(!LIVRE&&(c.cli||c.cons||c.pai))) return; const p=XU(alvosDoacao(c)); if(p) doaPara(c,p); }],
 repasse:[1,()=>{ const c=meuCarro(); if(!c||c.cli&&!LIVRE) return; const v=valorRepasse(c), r=repasse(c); if(r!=null&&r!==v) falha('PREÇO','repasse mostrou '+v+' e pagou '+r); }],
 inspMeu:[1,()=>{ const c=meuCarro(); if(c&&(LIVRE||!c.cli)){ const r=inspeciona(c,XU(['nelson','laudo','raio'])); if(r&&r.seg&&G.carros.includes(c)) estoura(c); } }],
 olhaConta:[2,()=>{ const c=XU(G.carros.concat(G.anuncios.map(a=>a.carro),G.leilao.lotes.map(l=>l.carro),G.ferro.map(a=>a.carro))); if(!c) return; varre(contaCarro(c,XU([null,'leilao','ferro'])),'conta',[]); varre(valorVisto(c),'valor visto',[]); interesse(Object.assign({preco:9000},c)); exigePlaca(c); }],
 abre:[7,()=>{ const k=XU(G.clientes.filter(k=>k.est==='chega')); if(k&&carro(k.c)) abreCliente(k); }],
 vende:[5,()=>{ const k=falando(); if(!ok(k)||(!LIVRE&&k.troca)) return; const o=k.oferta, cx=G.caixa; LANC=[]; const r=vende(k,k.oferta); if(r==='vende'&&LANC[0][1]!==o) falha('PREÇO','venda'); }],
 contra:[7,()=>{ const k=falando(); if(!ok(k)||(!LIVRE&&k.troca)) return; const c=carro(k.c); contra(k,redondo((c?c.preco:9000)*(.7+X()*.7))); }],
 desiste:[.7,()=>{ const k=falando(); if(ok(k)&&(LIVRE||!k.troca)) desiste(k); }],
 mima:[1,()=>{ const k=falando(); if(ok(k)) mima(k); }],
 test:[1.5,()=>{ const k=falando(); if(ok(k)&&!k.test){ testDrive(k); if(k.pac<=0&&k.est==='conversa') k.troca?saiTroca(k):desiste(k); } }],
 vend:[1.5,()=>{ const k=falando(), f=XU(G.equipe.filter(f=>f.func==='ven')); if(ok(k)&&f) texto(chamaVend(k,f),'frase do vendedor'); }],
 semtroca:[.7,()=>{ const k=troca_(); if(k&&k.troca&&(LIVRE||(!k.troca.quit&&!k.olho.includes('troco')))) semTroca(k); }],
 propoe:[9,()=>{ const k=troca_(); if(!k) return; const T=k.troca, c=carro(k.c); if(!T) return; if(T.rolo) T.rolo.leva=XC(.5); k.nx=XU([24,36,48,60]); const V=redondo((c?c.preco:9000)*(.7+X()*.6)), A=redondo(T.tab*(.35+X()*.9)), cx=G.caixa; LANC=[]; const r=propoe(k,V,A); fimT(k,r,cx,V,A); }],
 aceita:[4,()=>{ const k=troca_(); if(!k||!k.troca||(!LIVRE&&!k.rod)) return; const cx=G.caixa, V=k.pV, A=k.pA; LANC=[]; fimT(k,propoe(k,V,A),cx,V,A); }],
 saitroca:[.7,()=>{ const k=troca_(); if(k&&(k.troca||LIVRE)){ k.pac=0; saiTroca(k); } }],
 rival:[2,()=>{ const k=troca_(); if(k&&k.troca&&k.riv&&(LIVRE||k.riv.dito)) XC(.5)?cobreRival(k):duvidaRival(k); }],
 avalia:[3,()=>{ const k=troca_(); if(k&&k.troca){ avaliaTroca(k); if(XC(.6)&&k.troca) mostraDefeito(k); } }],
 conselho:[1,()=>{ const k=troca_(); if(k&&k.troca) texto(conselho(k),'conselho'); }],
 papo:[4,()=>{ if(typeof maoPapo!=='function') return; const k=falando(); if(!ok(k)) return; const P=XU(maoPapo(k)); if(P){ const c=P.tipo==='desdem'?k.troca.carros[0]:carro(k.c); texto(P.t(c,k),'papo '+P.id); usaPapo(k,P.id); } }],
 pedido:[1,()=>{ const k=falando(); if(ok(k)&&k.pedido) anotaPedido(k); }],
 pend:[9,()=>{ const p=pend_(p=>!['balcao','rua'].includes(p.k)); if(!p) return; const q=lePend(p); if(!q&&!LIVRE) return; escolhe(p,XI(0,q&&q.op.length?q.op.length-1:2)); }],
 investiga:[3,()=>{ const p=pend_(p=>p.k==='rua'); if(p){ const r=investiga(p,XU(Object.keys(CHECA))); if(r) texto(r.t,'pista'); checasDe(p); } }],
 rua:[2,()=>{ const p=pend_(p=>p.k==='rua'); if(!p) return; const v=p.pede, cx=G.caixa, r=decideRua(p,XU(['compra','recibo','amanha','recusa','policia'])); if(!r) falha('RECADO','rua sem resposta'); if(r.falta){ if(!G.pend.includes(p)&&!LIVRE) falha('RECADO','rua sem dinheiro sumiu'); return; } if(G.carros.includes(p.carro)&&cx-G.caixa!==v&&cx!==G.caixa) falha('PREÇO','rua mostrou '+v+' e cobrou '+(cx-G.caixa)); }],
 ordem:[5,()=>{ const c=XU(G.carros); if(!c) return; const t=XU(['giro','capr','rest']), E=!semOrdem(c)?estimaOrdem(c,t,{fora:XC(.5),max:XC(.4)?XI(0,30000):null}):null; if(E&&(!isFinite(E.paga)||!isFinite(E.lucro)||!isFinite(E.nota)||!(E.dias>=0))) throw new Error('estimativa quebrada '+JSON.stringify(E)); daOrdem(c,t,{fora:XC(.5),auto:XC(.5),venda:XC(.5),max:XC(.3)?null:XI(0,40000)}); if(c.ordem){ estadoOrdem(c); } }],
 desordem:[1,()=>{ const c=XU(G.carros.filter(c=>c.ordem)); if(c) tiraOrdem(c); }],
 leva:[2,()=>{ const a=XU(G.anuncios.concat(G.ferro||[])), f=a&&XU(podeOlhar(a.carro)); if(f) pedeOlho(a,f); }],
 chefia:[1,()=>{ const f=XU(G.equipe); if(!f) return; if(G.chefe&&XC(.5)) tiraChefe(); else viraChefe(f); if(G.chefe){ const R=regraC(); R.t=XU(['giro','capr','rest']); R.max=XI(0,60000); R.fora=XC(.5); R.venda=XC(.5); } }],
 desmof:[1,()=>{ const c=XU(G.carros.filter(c=>c.cond||XC(.05))); if(c) mandaDesmontar(c); }],
 contrata:[2,()=>{ const f=XU(G.candidatos); if(f) contrata(f.id); }],
 demite:[.5,()=>{ const f=LIVRE&&VELHO&&XC(.3)?XU(VELHO.equipe):XU(G.equipe); if(f) demite(f.id); }],
 vaga:[.6,()=>{ anunciaVaga(XU(Object.keys(FUNC))); }],
 agrada:[.5,()=>{ agrada(); }], curso:[.6,()=>{ const f=XU(G.equipe); if(f) curso(f); }],
 regra:[.5,()=>{ G.auto=XC(.8); G.regra={desc:X()*.2,tab:X()*.35}; }],
 ampliar:[1.2,()=>{ compraVaga(XU(['loja','oficina','patio'])); }], subir:[.8,()=>{ if(LIVRE||podeSubir()) sobeNivel(); }], ferr:[.8,()=>{ compraFerr(XU(FERR).id); }],
 pega:[.6,()=>{ const l=redondo(limiteBanco()-G.divida); empresta(redondo(l*X()*(LIVRE?1.4:1))); }], quita:[.6,()=>{ quita(Math.round(G.divida*XU([.25,.5,1]))); }],
 estoque:[.4,()=>{ vendeEstoque(); }],
 encontro:[1,()=>{ if(!LIVRE&&(!diaEncontro()||G.fezEnc===G.dia)) return; const c=XU(meus().filter(podeExpor)); if(!c) return; const e=encontro(c); varre(e.lista,'encontro',[]); if(e.pos<1||e.pos>e.lista.length) falha('ENCONTRO','posição '+e.pos); e.aplica(); }],
 padaria:[.6,()=>{ if(G.anuncios.length<6) novosAnuncios(1,{bom:true}); }],
 gente:[.5,()=>{ XU([novoConto,novoBalcao,novaOS,sorteiaEv])(); }],
 evento:[2.5,()=>{ const e=XU(EVENTOS); if(typeof EVM==='function'&&EVM(e.id)) momento(e.id); else soltaEv(e); }],
 le:[1,()=>{ varre(ranking(),'ranking',[]); motivosLoja().forEach(t=>texto(t,'motivo')); pistasVistas().forEach(t=>texto(t.texto,'pista')); varre(provas(G.nivel+1),'provas',[]); patrimonio(); }],
 salva:[1.6,()=>recarrega()],
 empurra:[.35,()=>{ if(XC(.5)) recebe(XI(1,60)*1000*(1+G.nivel*4),'teste','outros'); else if(XC(.4)) paga(Math.max(0,Math.round(G.caixa*X())),'teste','outros'); else { G.stats.vendidos+=XI(1,60); G.rep=Math.min(tetoRep(),G.rep+10); G.stats.placas+=XI(0,4); G.stats.podios++; } }],
 suspeita:[.15,()=>{ G.suspeita=XI(0,100); }]
};
function fimT(k,r,cx,V,A){ if(!['vende','contra','desiste','rival','credito','vistoria','semgrana','semvaga'].includes(r)) falha('TROCA','resposta '+r); if(r==='vende'){ const s=LANC.filter(l=>/^Troca: /.test(l[0])).reduce((a,l)=>a-l[1],0); if(s!==A) falha('PREÇO','troca por '+A+' cobrou '+s); if(LANC[0][1]!==V) falha('PREÇO','troca: venda '+V+' lançou '+LANC[0][1]); notaTroca(k); if(cx>=0&&G.caixa<0) falha('DINHEIRO','troca levou o caixa de '+cx+' para '+G.caixa); } if(r==='semgrana'&&cx<0&&V-A>0&&!(k.troca.rolo&&k.troca.rolo.leva)&&!k.mimo&&!carro(k.c).cons) falha('SAÍDA','troca que traz '+(V-A)+' recusada por falta de caixa'); }
function foto(){ VELHO={carros:G.carros.slice().concat(G.leilao.lotes.map(l=>l.carro)),clientes:G.clientes.slice(),pend:G.pend.slice(),anuncios:G.anuncios.concat(G.ferro),equipe:G.equipe.slice()}; }
/* salvar e carregar no meio de qualquer coisa: volta igual e continua jogável */
function recarrega(){ CARGAS++; if(typeof migraHist==='function') migraHist(G); const a=JSON.stringify(G); localStorage.v={}; salva(); G=null; const g=lido(); if(!g) falha('SALVAR','não carregou'); G=g; const b=JSON.stringify(G); if(a!==b){ let i=0; const x=a, y=b; while(x[i]===y[i]) i++; falha('SALVAR','voltou diferente: '+x.slice(Math.max(0,i-50),i+40)+' >>> '+y.slice(Math.max(0,i-50),i+40)); } VELHO=null; foto(); }
/* carreira de outra época: some um punhado de campos que não existiam */
var FIXOS=['v','vagas','carros'];
function envelhece(){ const g=JSON.parse(JSON.stringify(G)); for(const k in g) if(!FIXOS.includes(k)&&XC(.3)) delete g[k]; for(const c of g.carros){ for(const k of ['jobs','orig','km','semente','conta','antes','gasto','compra','insp','seg','desde','preco','cor2','vaga']) if(XC(.15)) delete c[k]; } if(g.stats) for(const k in g.stats) if(XC(.2)) delete g.stats[k]; for(const f of g.equipe||[]) for(const k of ['tr','man','desde','semente']) if(XC(.2)) delete f[k]; localStorage.v={}; localStorage.setItem(CHAVE,JSON.stringify(g)); G=null; const n=lido(); if(!n) falha('CARREIRA ANTIGA','não carregou'); G=n; SOMBRA=G.caixa; VELHO=null; foto(); }
function cenario(s){ novoJogo({semente:s*7919,origem:['mecanico','vendedor','funileiro'][s%3],cidade:CIDADES[s%CIDADES.length].id,pai:CARROS_PAI.filter(M)[s%CARROS_PAI.filter(M).length],dif:s%4===3?'duro':'normal'}); const t=Math.floor(s/2)%6, enche=()=>{ for(const o of ['loja','oficina','patio']) while(cabe(o)){ const c=geraCarro(escolheModelo(),{nota:XI(15,95)}); poeSegredo(c,XU(['dono','leilao','ferro'])); c.compra=redondo(valor(c)*.8); G.carros.push(c); poe(c,o); } };
  if(t===1||t===2){ G.nivel=t===1?1+s%2:3+s%2; G.vagas={loja:PONTOS[G.nivel].vagas.loja[0],oficina:PONTOS[G.nivel].vagas.oficina[0],patio:PONTOS[G.nivel].vagas.patio[0]}; G.rep=PONTOS[G.nivel].rep+6; G.caixa=PONTOS[G.nivel].custo||60000; G.stats.vendidos=60*G.nivel; G.dia=XI(100,3500); G.anuncios=[]; G.leilao=null; G.ferro=[]; novoLeilao(); novosAnuncios(4); giraFerro(); novosCandidatos(); for(const f of ['mec','ven','fun','pin']){ anunciaVaga(f); contrata(G.candidatos[G.candidatos.length-1].id); } enche(); }
  if(t===3){ G.caixa=0; G.carros=[]; } if(t===4){ G.caixa=-3000; G.divida=15000; } if(t===5) enche(); SOMBRA=G.caixa; }
function comeca(s){ LIVRE=s%2===1; Q=(s*104729+17)%2147483647; for(let i=0;i<5;i++) X(); cenario(s); foto(); BOM=JSON.stringify(G); }
var _LA=Object.entries(A), _SA=_LA.reduce((s,x)=>s+x[1][0],0);
function sorteia(){ let r=X()*_SA; for(const x of _LA){ r-=x[1][0]; if(r<=0) return x[0]; } return 'hora'; }
function anota(e,extra){ const f=(String(e.stack||'').match(/at .*?(\\w[\\w-]*):(\\d+):(\\d+)/)||[]), onde=e.tipo?'':(String(e.stack).split('\\n').slice(1,4).map(l=>l.trim().replace(/^at /,'')).join(' < ')); const ch=(e.tipo||'ERRO')+' | '+ACAO+' | '+String(e.message).replace(/\\d+([.,]\\d+)*/g,'#').slice(0,110); const o=ERR[ch]||(ERR[ch]={n:0,ex:e.message,onde,passo:PASSOS}); o.n++; }
function volta_atras(){ G=JSON.parse(BOM); SOMBRA=G.caixa; VELHO=null; foto(); }
var ULT={};
function lote_(n){ for(let i=0;i<n;i++){ PASSOS++; ACAO=XC(.0012)?'envelhece':sorteia(); CONTA[ACAO]=(CONTA[ACAO]||0)+1; try{ ACAO==='envelhece'?envelhece():A[ACAO][1](); const v0=G.stats; confere(); for(const k in v0) if(v0[k]>(ULT[k]||0)&&typeof v0[k]==='number'&&k!=='melhor') fez(k); ULT=Object.assign({},v0); if(PASSOS%15===0){ BOM=JSON.stringify(G); if(XC(.3)) foto(); } }catch(e){ anota(e); volta_atras(); } if(G.dia>4200||(PASSOS%4000===0)){ cenario(XI(1,9999)); foto(); BOM=JSON.stringify(G); } } }
`;

function roda(s){ const loja={v:{},getItem(k){return k in this.v?this.v[k]:null},setItem(k,t){this.v[k]=String(t)},removeItem(k){delete this.v[k]}}; const c={console,Math:Object.create(Math),Date,JSON,localStorage:loja,s_:s}; let q=s*16807%2147483647||1; c.Math=Object.assign(Object.create(null),Object.fromEntries(Object.getOwnPropertyNames(Math).map(k=>[k,Math[k]])),{random:()=>(q=q*16807%2147483647)/2147483647}); vm.createContext(c); for(const f of require('./lista.js')(J).concat('guarda')) vm.runInContext(fs.readFileSync(path.join(J,f+'.js'),'utf8'),c,{filename:f}); vm.runInContext(MOTOR,c,{filename:'regras'}); vm.runInContext('conteudo();semSaida(s_)',c,{timeout:20000}); vm.runInContext('comeca(s_)',c,{timeout:8000}); const l=new vm.Script('lote_(25)'), t0=Date.now(); let congela=0; while(Date.now()-t0<SEG_*1000*K/N){ try{ l.runInContext(c,{timeout:4000}); }catch(e){ congela++; vm.runInContext('volta_atras()',c); vm.runInContext(`ERR['CONGELOU | '+ACAO]={n:1,ex:${JSON.stringify(String(e.message))},onde:'',passo:PASSOS}`,c); if(congela>3) break; } } return JSON.parse(vm.runInContext('JSON.stringify({ERR,CONTA,PASSOS,DIAS,CARGAS,QUEBROU,FEZ,fim:"dia "+G.dia+" nv"+G.nivel+" caixa "+G.caixa+" carros "+G.carros.length})',c)); }

if(!wt.isMainThread) wt.parentPort.postMessage(Object.assign({s:wt.workerData},roda(wt.workerData)));
else { const R=[]; let i=0; const mais=()=>{ if(i>=N) return; const w=new wt.Worker(__filename,{workerData:S0+i++,argv:process.argv.slice(2)}); w.on('message',m=>R.push(m)); w.on('error',e=>{ R.push({s:0,ERR:{['NEM ABRIU | '+e.message]:{n:1,ex:e.stack.split('\n').slice(0,4).join(' < '),onde:'',passo:0}},CONTA:{},PASSOS:0,DIAS:0,CARGAS:0,QUEBROU:0}); }); w.on('exit',()=>{ mais(); if(R.length>=N) fim(); }); };
  let feito=0; const fim=()=>{ if(feito++) return; const E={}, C={}, Z={}; let p=0,d=0,g=0,qb=0; for(const r of R){ for(const k in r.FEZ) Z[k]=(Z[k]||0)+r.FEZ[k]; p+=r.PASSOS; d+=r.DIAS; g+=r.CARGAS; qb+=r.QUEBROU; for(const k in r.CONTA) C[k]=(C[k]||0)+r.CONTA[k]; for(const k in r.ERR){ const o=E[k]||(E[k]={n:0,sem:[],...r.ERR[k],q:0}); o.q+=r.ERR[k].n; o.sem.push(r.s); } } const l=Object.entries(E).sort((a,b)=>b[1].q-a[1].q); for(const [k,o] of l) console.log(o.q+'x '+k+'\n     '+o.ex+(o.onde?'\n     '+o.onde:'')+'\n     sementes '+o.sem.slice(0,6).join(',')); if(Object.keys(Z).length) console.log('cobriu: '+Object.entries(Z).sort((a,b)=>b[1]-a[1]).map(x=>x.join(' ')).join(', ')); console.log(p+' ações, '+d+' dias, '+g+' vezes salvo e carregado, '+qb+' quebras, '+N+' sementes. '+(l.length?l.length+' tipos de falha':'NENHUMA FALHA')); process.exitCode=l.length?1:0; };
  for(let x=0;x<Math.min(K,N);x++) mais(); }
