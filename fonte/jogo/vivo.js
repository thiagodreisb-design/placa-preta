/* Tela "Acompanhar": quem vende e quem compra conversando ao vivo, com a oferta mudando. Regras em acompanha.js. */
var VIVO=null, _tVivo=0;
var vivoAqui=()=>VIVO&&PILHA.length&&PILHA[PILHA.length-1].v===VIVO.v;
function acompanha(k){ if(!acAbre(k)) return abreConversaCliente(k); const f=acheF(k.at.f); VIVO={k,f,fim:null,bate:{}}; VIVO.v=()=>vVivo(VIVO&&VIVO.k===k?VIVO:{k,f}); W.conv=null; W.vivo={k:'k'+k.id,f:'f'+f.id}; W.falando='k'+k.id; if(acEspera(k)) vivoPede(k); vai(VIVO.v); vivoAnda(500); }
function vivoAnda(ms){ clearTimeout(_tVivo); if(!VIVO||VIVO.fim||VIVO.k.at.ac.n>=7) return; _tVivo=setTimeout(vivoPasso,ms||900); }
function vivoPasso(){ clearTimeout(_tVivo); if(!vivoAqui()||VIVO.fim) return; if(document.hidden) return vivoAnda(1500); const a=VIVO.k.at.ac; if(a.n>=7) return; acPasso(VIVO.k); som('toque'); re(); const u=a.l[a.l.length-1]; vivoAnda(1250+Math.min(2300,(u?u[1].length:30)*30)); }
/* quem falou por último mexe a boca no 3D */
function vivoBoca(){ if(!VIVO||!W.vivo) return; const l=VIVO.k.at&&VIVO.k.at.ac?VIVO.k.at.ac.l:VIVO.l||[], u=l[l.length-1]; W.falando=u&&u[0]==='v'?W.vivo.f:W.vivo.k; }
function vivoSai(){ clearTimeout(_tVivo); const V=VIVO; VIVO=null; W.vivo=null; if(V&&!V.fim) acLarga(V.k); }
/* pediu a palavra: a conta da tela passa a ser a da oferta que espera resposta */
function vivoPede(k){ const p=acEspera(k); VIVO.fim={r:'palavra'}; if(p&&k.at&&k.at.ac) k.at.ac.V=p.v; }
/* responde ali mesmo, sem passar pelo celular: 0 fecha, 1 segura, 2 assume, 3 recusa */
function vivoPalavra(k,i){ const p=acEspera(k); if(!p||!abreP(p)){ if(p) G.pend=G.pend.filter(q=>q!==p); return vivoAcaba({r:'perdeu',t:k.p.nome.split(' ')[0]+' cansou de esperar e foi embora.'}); } if(i===2){ decide(p,2); vivoSai(); fecha(); return abreConversaCliente(k); } const r=decide(p,i); feito(); vivoAcaba({r:k.res==='vende'?'vendeu':i===3?'recusou':'perdeu',t:r.t}); }
function vivoAcaba(q){ clearTimeout(_tVivo); if(q.r==='palavra') vivoPede(VIVO.k); VIVO.fim=q; if(q.r==='vendeu') som('venda'); else som(q.r==='passou'||q.r==='palavra'||q.r==='recusou'||q.r==='anotou'?'aperto':'ruim'); hud(); salva(); re(); }
function vivoManda(o){ const k=VIVO.k, nm=k.p.nome.split(' ')[0]; clearTimeout(_tVivo); let r;
  if(o==='seg'){ r=acSegura(k); if(r==='foi'){ const t=nm+' cansou de ouvir não e foi embora.'; avisa(t,'ruim'); return vivoAcaba({r:'perdeu',t}); } som(r==='cedeu'?'aperto':'ruim'); }
  else if(o==='des'){ acDesconto(k); som('aperto'); }
  else if(o==='fec'){ r=acFecha(k); if(r&&r.r!=='segue') return vivoAcaba(r); som('ruim'); }
  else if(o==='fim') return vivoAcaba(acDecide(k));
  re(); vivoAnda(2600); }
/* quanto sobra se fechar no que está na mesa */
function vivoLucro(k,a){ const c=carro(k.c); if(!c) return 0; const cu=c.cons?c.cons.quer:c.compra+(c.gasto||0); if(!k.troca) return a.V-cu; return a.V-cu+Math.min(0,k.troca.carros.reduce((s,x)=>s+valor(x,'sab'),0)-a.A)+(doisPreco(k)?doisPreco(k)-carro(k.troca.c2).compra-(carro(k.troca.c2).gasto||0):0); }
function vVivo(V){ const k=V.k, f=V.f; if(!k) return null; const a=V.a||(k.at&&k.at.ac)||V.ult; if(!a) return null; V.ult=a; V.l=a.l; const c=V.c||carro(k.c); if(!c) return null; V.c=c; vivoBoca(); const fim=V.fim, nk=k.p.nome.split(' ')[0], nf=n1f(f), T=k.troca, dela=k.p.sexo==='f'?'dela':'dele', lu=vivoLucro0(V,k,a), b=V.bate||(V.bate={});
  const cel=(t,v,q)=>{ const m=b[t]!=null&&b[t]!==v, up=m&&v>b[t]; b[t]=v; return `<div class="${q||''}"><small>${t}</small><b class="${m?'mudou '+(up?'sobe':'desce'):''}">${brl(v)}</b></div>`; };
  const mesa=k.pedido||(!fim&&a.n<3)?`<div class="vmesa"><div><small>Na plaquinha</small><b>${brl(V.pr||(V.pr=c.preco))}</b></div></div>`:`<div class="vmesa">${cel(nk+(T?' paga no seu':' oferece'),a.V)}${T?cel('O carro '+dela+' entra por',a.A):''}${cel(lu<0?'Prejuízo':'Lucro se fechar',Math.abs(lu),lu<0?'ruim':'bom')}</div>`;
  const falas=a.l.map((q,i)=>`<li class="${q[0]}${i===a.l.length-1?' novo':''}">${q[0]==='e'?'':`<b>${esc(q[0]==='c'?nk:nf)}</b>`}${esc(q[1])}</li>`).join('');
  const corre=!fim&&a.n<7, dig=corre?`<li class="dig ${a.l.length&&a.l[a.l.length-1][0]==='c'?'v':'c'}" aria-hidden="true"><i></i><i></i><i></i></li>`:'';
  const RES={vendeu:['Vendido','bom'],perdeu:['Não deu','ruim'],briga:['Deu briga','ruim'],anotou:['Pedido anotado','bom'],passou:['Sobrou para você','at'],palavra:[nf+' quer a sua palavra','at'],recusou:['Você recusou','at']}[fim&&fim.r];
  const res=fim?`<div class="vres ${RES[1]}"><b>${esc(RES[0])}</b><span>${esc(fim.r==='palavra'?nk+' paga '+brl((acEspera(k)||{v:a.V}).v)+', abaixo do seu limite de desconto.':fim.t||'')}</span></div>`:!corre?`<p class="vdica">${k.pedido?nf+' vai anotar o pedido.':'Chegou a hora. Você manda, ou deixa com '+nf+'?'}</p>`:'';
  let pe; if(fim&&fim.r==='palavra')pe=btPalavra((acEspera(k)||{v:a.V}).v,nk,'Você negocia',i=>vivoPalavra(k,i));
  else if(fim) pe=(fim.r==='passou'?bt('Falar com '+nk,()=>{ vivoSai(); fecha(); abreConversaCliente(k); },{c:'go'}):'')+bt('Voltar para a loja',()=>{ vivoSai(); fecha(); },{c:fim.r==='passou'?'':'go'});
  else { const fec=acPode(k,'fec'); pe=`<div class="vbt">${k.pedido?'':bt('Segurar',()=>vivoManda('seg'),{off:!acPode(k,'seg'),s:a.seg>=3?'Já pediu três vezes':acPode(k,'seg')?cap1(papoTxt(acChance(k,f))):'O preço'})+bt('Desconto',()=>vivoManda('des'),{off:!acPode(k,'des'),s:a.des?'Já liberado':'Até '+Math.round((G.regra.desc+.05)*100)+'%'})}${k.pedido?'':bt('Fechar',()=>vivoManda('fec'),{c:'go',off:!fec,s:fec?brl(a.V):T&&a.n>2?'Falta caixa ou vaga':'Espere a oferta'})}${corre?bt('Adiantar',()=>vivoPasso(),{rep:1,s:'A conversa'}):bt('Deixar com '+esc(nf),()=>vivoManda('fim'),{c:k.pedido?'go':'',s:'Decide sem você'})}${bt('Assumir',()=>{ vivoSai(); fecha(); abreConversaCliente(k); },{s:'Você negocia'})}</div>`; }
  return {t:esc(nf)+' e '+esc(nk),p:esc(nomeCarro(c))+(T?', com troca':''),baixa:true,corpo:mesa+`<ol class="vivo" aria-live="polite">${falas}${dig}</ol>`+res,pe,aoSair:vivoSai,pronto:e=>{ const q=e.querySelector('.corpo'); q.scrollTop=q.scrollHeight; }}; }
/* depois de vendido o carro sai da loja: guarda a última conta */
function vivoLucro0(V,k,a){ if(carro(k.c)&&!(V.fim&&V.lu!=null)) V.lu=vivoLucro(k,a); return V.lu||0; }

/* as quatro respostas, sempre no rodapé: nenhuma pode ficar fora da tela */
var btPalavra=(v,nk,as,faz)=>`<div class="vbt">${bt('Fechar',()=>faz(0),{c:'go',s:brl(v)})}${bt('Segurar',()=>faz(1),{s:'Pode subir ou ir embora'})}${bt('Recusar',()=>faz(3),{s:esc(nk)+' vai embora'})}${bt('Assumir',()=>faz(2),{s:as})}</div>`;
var _vPendVivo=vPend; vPend=function(p){ if(!p||p.k!=='autoriza'||p.res||!G.pend.includes(p)) return _vPendVivo(p); const q=abreP(p), k=q&&G.clientes.find(k=>k.id===p.kk), c=q&&carro(p.c); if(!q) return null; const l=p.v-c.compra-c.gasto, nk=k.p.nome.split(' ')[0];
  return {t:esc(q.titulo),p:esc(nomeCarro(c)),corpo:`<div class="vmesa"><div><small>Você pede</small><b>${brl(c.preco)}</b></div><div><small>${esc(nk)} paga</small><b>${brl(p.v)}</b></div><div class="${l<0?'ruim':'bom'}"><small>${l<0?'Prejuízo':'Lucro se fechar'}</small><b>${brl(Math.abs(l))}</b></div></div><div class="vfala">`+falaBox(q.p,q.nome,q.texto,{tipo:q.tipo,humor:q.hum})+'</div>',pe:btPalavra(p.v,nk,k.p.sexo==='f'?'Ela espera na loja':'Ele espera na loja',i=>{ p.res=decide(p,i); p.q=q; feito(); sincroniza(); re(); })}; };

/* chegar perto do atendimento: acompanhar vem primeiro, assumir vem do lado */
var _montaVivo=montaInter; montaInter=function(){ const r=_montaVivo(); if(!G) return r; for(const k of G.clientes) if(k.at&&k.est==='chega'){ const f=acheF(k.at.f), o=W.gente['k'+k.id], q=f&&W.gente['f'+f.id]; if(!f||!o) continue; for(const i of W.inter) if(i.o===o.g||(q&&i.o===q.g)){ i.rot='Acompanhar '+n1f(f); i.faz=()=>acompanha(k); i.pri=3; if(i.o===o.g) i.dois={rot:'Falar com '+k.p.nome.split(' ')[0],faz:()=>abreConversaCliente(k)}; else i.dois={rot:'Falar com '+n1f(f),faz:()=>abreFunc(f)}; } } return r; };
var _vFuncVivo=vFunc; vFunc=function(f){ const r=_vFuncVivo(f), k=r&&G.clientes.find(k=>k.at&&k.at.f===f.id&&k.est==='chega'); if(k) r.pe=bt('Acompanhar',()=>{ fecha(); acompanha(k); },{c:'go'})+r.pe; return r; };
