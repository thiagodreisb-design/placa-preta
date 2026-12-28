/* Rotina da loja: menos toque repetido, mais resposta. Regras sem tela; tela.js, mesa.js, lugares.js e papo.js usam. */

/* ---------- compra: o caixa termina este carro? ---------- */
/* quanto falta para as peças depois de pagar. 0 quando dá */
var faltaCaixa=(k,paga_)=>{ if(!k||!k.pecas) return 0; const r=k.pecas-(G.caixa-paga_); return r>0?Math.max(100,redondo(r)):0; };
/* quanto vale pagar para vender do jeito que está */
var tetoSeco=k=>redondo(Math.max(0,k.agora*k.risco));

/* ---------- oficina ---------- */
/* tudo que compensa e ainda não foi pedido, na ordem certa */
function planoPede(c,kc){ if(c.cli||c.cond||!G.carros.includes(c)) return null; const k=kc||contaCarro(c), l=[]; let custoT=0, sobe=0; for(const x of k.lista){ const ss=x.s.filter(s=>!c.jobs.some(j=>j.sis===s)); if(!ss.length) continue; sobe+=x.sobe*ss.length/x.s.length; l.push(...ss); }
  const q=ORDEM.filter(s=>l.includes(s)&&(!podeServ(c,s,'cap')||(s==='pint'&&l.includes('lata')&&eff(c,'pint',true)<84))); if(q.length<2) return null; const est=G.pecas[M(c.m).marca]||0; for(const s of q) custoT+=orcaServ(c,s,'cap').pecas; const usa=Math.min(est,custoT); return {l:q,pecas:Math.round(custoT),paga:Math.max(0,Math.round(custoT-usa)),sobe:redondo(sobe),falta:Math.max(0,custoT-usa-G.caixa)}; }
function pedeTudo(c){ const P=planoPede(c); if(!P||P.falta>0) return 0; let n=0; for(const s of P.l) if(pedeServ(c,s,'cap',null)==='ok') n++; return n; }
/* pronto para a frente da loja: sem serviço na fila e sem conserto que ainda compense */
var prontoV=c=>c.onde==='oficina'&&!c.cli&&!c.pai&&!c.cond&&!c.jobs.length&&anda(c)&&(nota(c,true)>=78||!contaCarro(c).lista.length);
var prontosV=()=>G.carros.filter(prontoV);

/* quanto quem conserta rendeu na semana */
function anotaMec(f,c,h,r,v0){ const m=placar(f); m.h=(m.h||0)+h; if(!r) return; m.sv=(m.sv||0)+1; if(c.cli||r.os){ if(r.os) m.os=(m.os||0)+r.os; } else m.up=(m.up||0)+Math.max(0,valor(c,'sab')-v0); }

/* consertos de cliente: a oficina decide sozinha, se você quiser */
var osMin=()=>(G.regra&&G.regra.os)||0;
function autoOS(p){ const mn=osMin(); if(!mn||!G.equipe.some(f=>!['ven','olh'].includes(f.func))) return false; const n=p.p.nome.split(' ')[0], nc=nomeCarro(p.carro), tem=p.sis.every(s=>s==='pneu'||G.equipe.some(f=>f.func===(ESPEC[s]||'mec')));
  if(p.paga<mn){ G.osNao=(G.osNao||0)+1; return true; } if(!tem) return false; if(!cabe('oficina')){ avisa('A oficina estava cheia e recusou '+nc+' de '+n+', que pagava '+brl(p.paga)+'.','info'); return true; }
  const v=aceitaOS(p,false); avisa('A oficina aceitou '+nc+' de '+n+' por '+brl(v)+'.','info'); return true; }

/* ---------- meta com o que falta ---------- */
function faltaNivel(){ const N=PONTOS[G.nivel+1]; if(!N) return []; const c=custo(N.custo); return provas(G.nivel+1).map(p=>({t:p.t,x:p.tem+' de '+p.de,f:p.tem/p.de,ok:p.ok})).concat({t:'Juntar '+brlC(c),x:'tem '+brlC(Math.max(0,G.caixa)),f:Math.max(0,G.caixa)/c,ok:G.caixa>=c},{t:'Chegar a '+N.rep+' de reputação',x:'está em '+Math.floor(G.rep),f:G.rep/N.rep,ok:G.rep>=N.rep}).filter(x=>!x.ok).sort((a,b)=>a.f-b.f); }
function metaTxt(m){ if(!m) return ''; if(!/^O que falta está na mesa/.test(m.d)) return m.d; const N=PONTOS[G.nivel+1]; if(!N) return m.d; if(G.obra&&G.obra.tipo==='nivel') return 'A obra fica pronta '+(G.obra.ate-G.dia<=1?'amanhã':'em '+(G.obra.ate-G.dia)+' dias')+'.'; const l=faltaNivel(); if(!l.length) return 'Está tudo certo. Comece a obra na mesa do escritório.'; return l.slice(0,2).map(x=>x.t+': '+x.x+'.').join(' ')+(l.length>2?' E mais '+(l.length-2)+'.':''); }

/* ---------- dinheiro: para onde foi ---------- */
var TIPOD={venda:'e',servico:'e',compra:'c',oficina:'c',insp:'c',fixo:'f',equipe:'f'};
function resumoDin(){ const de=Math.max(1,G.dia-6), l=G.sem.filter(x=>x[0]>=de), cheio=G.sem.length>=ULT_SEM&&G.sem[0][0]>=de, r={de:cheio?G.sem[0][0]:de,cheio,e:0,c:0,f:0,o:0}; for(const x of l) r[TIPOD[x[3]]||'o']+=x[2]; return r; }

/* ---------- obras de cidade: para quem já chegou ao topo ---------- */
var MARCOS=[
 {id:'museu',n:'Museu do acervo',v:7000000,d:24,t:'Seu acervo ganha parede branca, luz de teto e uma corda que todo mundo pula.',ef:'Vende ingresso toda semana. Quanto melhor o acervo, mais gente.'},
 {id:'escola',n:'Escola de ofício',v:11000000,d:30,t:'Seu Nelson dá aula. Ele diz que é só desta vez, desde a primeira turma.',ef:'Quem conserta aprende duas vezes mais rápido, e curso sai pela metade.'},
 {id:'martelo',n:'Leilão da casa',v:17000000,d:34,t:'Um martelo só seu. O leiloeiro já ensaia no espelho.',ef:'Comissão toda semana sobre o que os outros vendem lá.'},
 {id:'pista',n:'Pista de teste',v:26000000,d:40,t:'Oitocentos metros de asfalto liso. Os vizinhos pediram silêncio e um convite.',ef:'O cliente dirige antes de comprar, tem mais paciência e chega a pagar mais.'},
 {id:'praca',n:'Reforma da praça',v:40000000,d:50,t:'Banco novo, coreto pintado e o encontro de antigos com o nome da sua loja.',ef:'A cidade perdoa mais: sua reputação cai pela metade quando algo dá errado.'} ];
var temMarco=id=>!!(G.marcos&&G.marcos[id]), qtMarcos=()=>Object.keys(G.marcos||{}).length;
function fazMarco(id){ const x=MARCOS.find(m=>m.id===id); if(!x||G.nivel<4||G.obra||temMarco(id)||custo(x.v)>G.caixa) return false; paga(custo(x.v),'Obra: '+x.n,'obra'); G.obra={tipo:'marco',id,de:G.dia,ate:G.dia+x.d}; return true; }
var _rTermina=terminaObra; terminaObra=function(){ const o=G.obra; if(!o||o.tipo!=='marco') return _rTermina(); G.obra=null; (G.marcos=G.marcos||{})[o.id]=G.dia; rep(4); const x=MARCOS.find(m=>m.id===o.id); return 'Obra pronta: '+x.n.toLowerCase()+'. A cidade inteira passou para ver.'; };
var nomeObra=o=>!o?'':o.tipo==='nivel'?PONTOS[G.nivel+1].n:o.tipo==='marco'?MARCOS.find(m=>m.id===o.id).n:'mais uma vaga '+NVAGA[o.tipo];
var _rRep=rep; rep=function(v){ return _rRep(v<0&&G.marcos&&G.marcos.praca?v*.5:v); };
var _rCurso=custoCurso; custoCurso=f=>temMarco('escola')?redondo(_rCurso(f)*.5):_rCurso(f);
var _rNovoCli=novoCliente; novoCliente=function(c,prim){ const k=_rNovoCli(c,prim); if(k&&temMarco('pista')){ k.pac++; k.max=redondo(k.max*1.02); } return k; };
/* o que as obras de cidade rendem todo sábado */
function rendeMarcos(r){ if(!qtMarcos()) return; if(temMarco('museu')){ const l=G.carros.filter(c=>c.onde==='acervo'), v=redondo(Math.min(custo(90000),l.reduce((s,c)=>s+valor(c)*.012*(c.placa?1.6:1),0))); if(v>0){ recebe(v,'Ingressos do museu','servico'); r.t.push('O museu vendeu '+brl(v)+' em ingressos na semana.'); } else r.t.push('O museu está vazio. Mande carros para o acervo e a bilheteria começa a girar.'); }
  if(temMarco('martelo')){ const v=redondo(custo(52000)*entre(.6,1.5)); recebe(v,'Comissão do seu leilão','servico'); r.t.push('Seu leilão rendeu '+brl(v)+' de comissão.'); } }

/* ---------- a virada do dia conta o que importa ---------- */
var _rNovoDia=novoDia; novoDia=function(r){ const x=_rNovoDia(r); if(diaSem()===0) rendeMarcos(r); const l=prontosV(); if(l.length&&cabe('loja')) r.t.push(l.length===1?cap1(oA(l[0]))+' '+nomeCarro(l[0])+' está no ponto. Dá para pôr à venda em Meus carros.':l.length+' carros no ponto ocupam a oficina. Dá para pôr à venda em Meus carros.'); if(G.osNao&&diaSem()===1){ r.t.push('A oficina recusou '+G.osNao+(G.osNao===1?' conserto':' consertos')+' abaixo do seu mínimo na semana.'); G.osNao=0; } return x; };

/* ---------- pedido anotado que serve para um carro que ainda não é seu ---------- */
function serveDe(c){ if(!c||!M(c.m)) return null; const l=(typeof espAtivos==='function'?espAtivos():[]).filter(q=>{ if(q.fora) return false; const E=ESPI(q.esp); try{ return !!(E&&E.ok&&E.ok(Object.assign({},c,{jobs:[]}),q.d)); }catch(e){ return false; } }); if(l.length) return {p:l[0].p,n:l[0].n,teto:l[0].teto,q:l[0]}; const k=(G.pedidos||[]).find(p=>!p.esp&&p.tipo===M(c.m).tipo&&p.ate>=G.dia); return k?{p:k.p,n:k.n,teto:k.teto,q:k}:null; }

/* ---------- acompanhar: oferta que já cabe na regra não volta para o sorteio ---------- */
function acCabe(k){ const a=k.at&&k.at.ac, c=carro(k.c), R=G.regra||{desc:.06,tab:.12}; if(!a||!c||!(a.V>0)||!acPode(k,'fec')||c.pai) return false; if(a.V<c.preco*(1-R.desc)*.995||a.V<(c.compra||0)+(c.gasto||0)) return false; const T=k.troca; if(!T) return true; return a.A<=Math.min(T.tab*(1-R.tab),T.carros.reduce((s,x)=>s+valor(x,'sab'),0)*.93)*1.005&&G.caixa+a.V-a.A>custo(3000); }

/* metas de quem já ergueu a sede */
METAS.push({t:'Faça uma obra de cidade',d:'Junte para o museu, a escola ou outra. Está na mesa do escritório.',ok:()=>qtMarcos()>=1,pr:0},{t:'Complete as cinco obras de cidade',d:'Museu, escola, leilão, pista e praça.',ok:()=>qtMarcos()>=MARCOS.length,pr:0});
