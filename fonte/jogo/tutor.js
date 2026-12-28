/* Tutorial opcional. Seu Nelson ensina dentro da carreira de verdade: cada lição só passa quando a pessoa faz a coisa.
   G.tutor = {on, p: lição atual, c: carro usado na aula, b: anotações da lição, t: tentativas de venda}. Pode parar e refazer quando quiser, nos Ajustes. */
var _tutMouse=()=>{ try{ return matchMedia('(hover:hover) and (pointer:fine)').matches; }catch(e){ return false; } };
var tutOn=()=>!!(G&&G.tutor&&G.tutor.on), tutTopo=()=>{ const p=PILHA[PILHA.length-1]; return p&&p.r||null; };
/* cada tela conta o próprio nome, para a aula saber onde a pessoa está */
['vCelular','vAnuncios','vAnuncio','vCarro','vServ','vTrabalho','vAntesDepois','vCliente','vFimCliente','vDono','vFimDono'].forEach(n=>{ const f=window[n]; if(typeof f!=='function') return; window[n]=function(...a){ const r=f.apply(this,a); if(r&&typeof r==='object'&&!r.tela){ r.tela=n; r.arg=a[0]; } return r; }; });
var tutCarro=()=>{ const t=G.tutor, vale=c=>c&&G.carros.includes(c)&&!c.cli&&!c.cond&&!c.ordem&&!c.pai&&!c.cons; let c=carro(t.c); if(!vale(c)||!['oficina','loja'].includes(c.onde)) c=G.carros.find(c=>vale(c)&&c.onde==='oficina')||G.carros.find(c=>vale(c)&&c.onde==='loja')||null; t.c=c?c.id:null; return c; };
/* o melhor serviço para a primeira aula: compensa sozinho, cabe no bolso e é rápido */
function tutServ(c){ const pode=s=>!c.jobs.some(j=>j.sis===s)&&['cap','qg','orig'].some(n=>!podeServ(c,s,n)&&caixaServ(c,s,n)<=G.caixa), h=s=>orcaServ(c,s,'cap').horas, l=SIS.filter(pode); if(!l.length) return null; const k=contaCarro(c).lista.filter(x=>x.s.length===1&&pode(x.s[0])&&!podeServ(c,x.s[0],'cap')).map(x=>x.s[0]).filter(s=>s!=='pint'), o=k.length?k:l.filter(s=>s!=='pint'&&s!=='lata'); return (o.length?o:l).sort((a,b)=>h(a)-h(b))[0]; }
var tutBotao=(f,re_)=>[...f.querySelectorAll('button')].find(b=>!b.disabled&&re_.test(b.textContent.trim()));
var tutLinha=(f,nome)=>{ const l=[...f.querySelectorAll('li')].find(l=>{ const b=l.querySelector('b'); return b&&b.textContent===nome&&l.querySelector('button'); }); return l&&l.querySelector('button'); };
var tutAlvoLoja=()=>{ const e=W.pt.entrada; return naLoja(W.x,W.z)?null:{x:e.x,z:e.z-1,n:'Sua loja'}; }, tutNoCarro=c=>{ const l=lugar(c); return l&&{x:l.x,z:l.z,n:M(c.m).curto}; };
var tutPorta=()=>({x:W.pt.porta.x,z:W.pt.porta.z,n:'Encerrar o dia'}), tutPessoa=k=>{ const o=W.gente['k'+k.id]; if(o) return {x:o.g.position.x,z:o.g.position.z,n:k.p.nome.split(' ')[0]}; const c=carro(k.c); return c&&tutNoCarro(c); };
var tutCli=()=>G.clientes.find(k=>k.est==='conversa')||G.clientes.find(k=>k.est==='chega');
var tutVer=c=>`Chegue perto d${oA(c)} ${esc(M(c.m).curto)} e toque em <b>Ver ${esc(M(c.m).curto)}</b>.`;

/* diz(r): r é a tela aberta, ou nada se a pessoa está no mundo. Devolve t (título), x (texto), alvo (o que brilha), mira (para onde a seta aponta), b (botão da aula). Sem devolver nada, a aula fica quieta naquela tela. */
var LICOES=[
 {id:'anda',ini:b=>{ b.x=W.x; b.z=W.z; },ok:b=>Math.hypot(W.x-b.x,W.z-b.z)>2.5,diz:r=>r?null:{t:'Dê uns passos',x:_tutMouse()?'Use as teclas W, A, S e D.':'Encoste o dedo no lado esquerdo da tela e arraste.',gesto:'esq'}},
 {id:'olha',ini:()=>{ W.arrastou=0; },ok:()=>(W.arrastou||0)>70,diz:r=>r?null:{t:'Olhe em volta',x:_tutMouse()?'Segure o botão do mouse e arraste para girar a câmera.':'Agora arraste no lado direito para girar a câmera.',gesto:'dir'}},
 {id:'carro',pula:()=>{ const c=tutCarro(); return !c||c.onde!=='oficina'; },ok:()=>{ const r=tutTopo(), c=tutCarro(); return !!c&&(c.jobs.length>0||!!r&&r.tela==='vCarro'&&r.arg===c); },diz:r=>{ const c=tutCarro(); return r?null:{t:'Vá até o seu primeiro carro',x:'Siga a seta amarela até a oficina. '+tutVer(c),mira:tutNoCarro(c)}; }},
 {id:'pede',pula:()=>{ const c=tutCarro(); return !c||c.onde!=='oficina'||(!c.jobs.length&&!tutServ(c)); },ini:b=>{ b.s=tutServ(tutCarro()); },ok:()=>tutCarro().jobs.length>0,diz:(r,b)=>{ const c=tutCarro(), n=(SISN[b.s]||'').toLowerCase();
   if(!r) return {t:'Peça um serviço',x:tutVer(c),mira:tutNoCarro(c)};
   if(r.tela==='vServ'&&r.arg===c) return {t:'Escolha o capricho',x:'Peça melhor custa mais e dura mais. Para vender, <b>'+NIVEIS.cap.n+'</b> costuma dar a melhor conta.',alvo:f=>tutBotao(f,new RegExp('^'+NIVEIS.cap.n))||f.querySelector('.esc .bt:not(:disabled)')};
   if(r.tela!=='vCarro'||r.arg!==c) return null;
   if(r.aba!=='serv') return {t:'Abra os serviços',x:'Toque na aba <b>Serviços</b>.',alvo:f=>[...f.querySelectorAll('.abas button')].find(x=>x.textContent==='Serviços')};
   return {t:'Peça um serviço',x:`Quanto menor a barra, pior a parte. Vale mexer no que diz <b>Compensa</b>. Comece por ${n}: toque em <b>Ver opções</b>.`,alvo:f=>tutLinha(f,SISN[b.s])}; }},
 {id:'trabalha',pula:()=>{ const c=tutCarro(); return !c||c.onde!=='oficina'; },ok:()=>!tutCarro().jobs.length,diz:r=>{ const c=tutCarro();
   if(G.hora>=19.9) return r?null:{t:'Ficou tarde',x:'Vá até a porta e toque em <b>Encerrar o dia</b>. O serviço continua amanhã.',mira:tutPorta()};
   if(!r) return {t:'Mão na massa',x:tutVer(c)+' Depois, <b>Trabalhar</b>.',mira:tutNoCarro(c)};
   if(r.tela==='vTrabalho') return {t:'Continue até o fim',x:'Serviço grande leva mais de uma rodada. Quanto mais capricho, mais nota o carro ganha.',alvo:f=>tutBotao(f,/^Continuar/)};
   if(r.tela!=='vCarro'||r.arg!==c) return null;
   if(r.aba!=='serv') return {t:'Abra os serviços',x:'Toque na aba <b>Serviços</b>.',alvo:f=>[...f.querySelectorAll('.abas button')].find(x=>x.textContent==='Serviços')};
   return {t:'Mão na massa',x:'Toque em <b>Trabalhar</b>. Fazer com a própria mão é de graça e dá mais nota.',alvo:f=>tutBotao(f,/^Trabalhar/)}; }},
 {id:'venda',pula:()=>{ const c=tutCarro(); return !c||c.onde!=='loja'&&!cabe('loja'); },ok:()=>tutCarro().onde==='loja',diz:r=>{ const c=tutCarro(); const x='Consertar mais renderia mais, mas a primeira venda é para pegar o jeito. Toque em <b>Pôr à venda</b>.';
   if(!r) return {t:'Leve para a frente da loja',x:tutVer(c)+' Depois, <b>Pôr à venda</b>.',mira:tutNoCarro(c)};
   if(r.tela==='vTrabalho') return {t:'Serviço feito',x:'O carro já vale mais. Agora ele vai para a frente da loja.',alvo:f=>tutBotao(f,/^(Pôr à venda|Ver serviços)/)};
   if(r.tela==='vCarro'&&r.arg===c) return {t:'Leve para a frente da loja',x,alvo:f=>tutBotao(f,/^Pôr à venda/)}; return null; }},
 {id:'preco',pula:()=>{ const c=tutCarro(); return !c||c.onde!=='loja'; },ok:b=>{ const c=tutCarro(), r=tutTopo(); if(r&&r.tela==='vCarro'&&r.arg===c&&r.aba==='venda') b.viu=1; return !!b.viu&&!r&&c.preco<=valor(c,'cliente')*1.13; },diz:(r,b)=>{ const c=tutCarro(), alto=c.preco>valor(c,'cliente')*1.13;
   if(!r) return {t:alto&&b.viu?'O preço está alto':'Escolha o preço',x:(alto&&b.viu?'Assim o primeiro cliente nem entra. ':'')+tutVer(c),mira:tutNoCarro(c)};
   if(r.tela==='vAntesDepois') return {t:'Olha a diferença',x:'Veja como ele era e como ficou. Depois a gente acerta o preço.'};
   if(r.tela!=='vCarro'||r.arg!==c) return null;
   if(r.aba!=='venda') return {t:'Escolha o preço',x:'Toque na aba <b>Venda</b>.',alvo:f=>[...f.querySelectorAll('.abas button')].find(x=>x.textContent==='Venda')};
   return {t:'Escolha o preço',x:'Puxe a barra. Perto do <b>preço justo</b> vende rápido. Bem acima, demora.',alvo:f=>f.querySelector('input[type=range]'),b:['Preço escolhido',()=>{ if(c.preco>valor(c,'cliente')*1.13) return recado('Para a primeira venda, chegue mais perto do preço justo: '+brl(valor(c,'cliente'))+'.','ruim'); PILHA=[]; fecha(); }]}; }},
 {id:'cliente',pula:()=>!tutCli()&&!G.carros.some(c=>c.onde==='loja'),ini:b=>{ b.v=G.stats.vendidos; },ok:b=>!!tutCli()||G.stats.vendidos>b.v,diz:r=>{ if(r) return null; const L=tutAlvoLoja(), pes=G.pend.find(p=>p.via==='pessoa'&&!p.res);
   if(L) return {t:'Volte para a loja',x:'Cliente só espera se tiver alguém na loja.',mira:L};
   if(pes) return {t:'Tem visita na entrada',x:'Não é comprador, mas espera resposta. Fale com a pessoa e escolha o que fazer.'};
   if(diaSem()===0) return {t:'Hoje é domingo',x:'A loja não abre. Vá até a porta e toque em <b>Encerrar o dia</b>.',mira:tutPorta()};
   if(G.hora>=17.5) return {t:'A rua esvaziou',x:'Cliente vem das 9h às 18h. Vá até a porta e toque em <b>Encerrar o dia</b>.',mira:tutPorta()};
   const bs=()=>[...document.querySelectorAll('#acoes button')].find(b=>/^Esperar cliente/.test(b.textContent)); return {t:'Espere um cliente',x:(G.tutor.t?'Não fechou, acontece. Sempre vem outro. ':'')+'Com carro à venda, entra gente quase todo dia. Toque em <b>Esperar cliente</b> para o tempo pular até alguém chegar.',alvo:bs,b:bs()?null:['Esperar cliente',esperaCliente]}; }},
 {id:'conversa',pula:()=>!tutCli(),ok:()=>{ const r=tutTopo(); return !!r&&r.tela==='vCliente'; },diz:r=>{ const k=tutCli(); if(r) return null; const n=esc(k.p.nome.split(' ')[0]); return {t:'Chegou cliente',x:`Vá até ${n} e toque em <b>Falar com ${n}</b>. Quem espera demais vai embora.`,mira:tutPessoa(k)}; }},
 {id:'negocia',ini:b=>{ const r=tutTopo(); b.k=r&&r.tela==='vCliente'?r.arg.id:(tutCli()||{}).id; b.v=G.stats.vendidos; },pula:b=>b.k==null,ok:b=>{ const k=G.clientes.find(k=>k.id===b.k); return G.stats.vendidos>b.v||!k||!['chega','conversa'].includes(k.est); },
   depois:b=>{ if(G.stats.vendidos>b.v||(G.tutor.t=(G.tutor.t||0)+1)>2) return null; return 'cliente'; },
   diz:(r,b)=>{ const k=G.clientes.find(k=>k.id===b.k), n=esc(k.p.nome.split(' ')[0]); if(!r) return {t:'Volte para a conversa',x:`Toque em <b>Falar com ${n}</b>.`,mira:tutPessoa(k)}; if(r.tela!=='vCliente') return null;
   return k.troca?{t:'Negocie a troca',x:'São duas barras: o seu preço e quanto você paga no carro do cliente. Olhe o carro antes. A tela mostra o lucro da troca toda.'}:{t:'Negocie',x:'Tente um <b>papo de vendedor</b>: verdade quase sempre cola, mentira pode voltar para cobrar. O botão mostra o seu lucro antes de fechar.'}; }},
 {id:'compra',pula:()=>!G.anuncios.some(a=>!a.fim&&!a.pai),ok:()=>{ const r=tutTopo(); return !!r&&(r.tela==='vAnuncio'||r.tela==='vDono'); },diz:r=>{ const x='Agora é repor. Abra o <b>celular</b> e toque em <b>Anúncios</b>.';
   if(!r) return W.modo==='pe'||W.modo==='carro'?{t:'Procure o próximo carro',x,alvo:()=>document.querySelector('#hud .topo .ic')}:null;
   if(r.tela==='vFimCliente') return {t:G.tutor.t>2?'Fica para a próxima':'É assim que se ganha dinheiro',x:'Comprar barato, consertar o que compensa e vender bem. Volte para a loja.',alvo:f=>f.querySelector('footer .go')};
   if(r.tela==='vCelular') return {t:'Procure o próximo carro',x:'Toque em <b>Anúncios</b>.',alvo:f=>tutBotao(f,/^\d*Anúncios/)};
   if(r.tela==='vAnuncios') return {t:'Gente vendendo o carro',x:'Toque em um que caiba no seu bolso.',alvo:f=>f.querySelectorAll('.lis .it')[Math.max(0,G.anuncios.filter(a=>!a.fim).findIndex(a=>!a.pai&&a.pede<=G.caixa))]}; return null; }},
 {id:'dono',ini:b=>{ b.c=G.stats.comprados; },ok:b=>{ const r=tutTopo(); if(r&&['vAnuncio','vDono'].includes(r.tela)&&r.arg) b.a=r.arg.id; if(r&&r.tela==='vDono') b.viu=1; return !r&&(!!b.viu||G.stats.comprados>b.c); },diz:(r,b)=>{ const a=G.anuncios.find(a=>a.id===b.a&&!a.fim), k=a&&W.cid.p.casas[a.casa], n=a&&esc(a.dono.nome.split(' ')[0]);
   if(!r) return k?{t:'Veja o carro de perto',x:`Siga a seta e toque em <b>Falar com ${n}</b>. Olhar não custa nada.`,mira:{x:k.dono.x,z:k.dono.z,n}}:{t:'Escolha outro carro',x:'Esse já foi. Abra o <b>celular</b> e toque em <b>Anúncios</b>.',alvo:()=>document.querySelector('#hud .topo .ic')};
   if(r.tela==='vAnuncio') return {t:'Foto engana',x:'Vá ver de perto. <b>Ir de aplicativo</b> é na hora e custa pouco.',alvo:f=>tutBotao(f,/^Ir de aplicativo/)};
   if(r.tela==='vDono') return {t:'Faça a conta antes',x:'Nunca passe do valor de <b>pague até</b>. Inspeção custa, mas mostra o que está escondido. Se não valer, feche e procure outro.',alvo:f=>f.querySelector('#conta')};
   if(r.tela==='vFimDono') return {t:r.arg&&r.arg.fim==='fecha'?'Carro novo':'Esse não deu',x:r.arg&&r.arg.fim==='fecha'?'Agora é consertar o que compensa e pôr à venda.':'Tem carro novo nos Anúncios quase todo dia.'}; return null; }}
];

/* ---------- andamento ---------- */
function comecaTutor(){ G.tutor={on:true,p:0,c:null,b:null,t:0}; W.mira=null; tutCarro(); }
function paraTutor(){ if(!G.tutor) return; G.tutor={on:false,fim:G.tutor.fim}; W.mira=null; tutLimpa(); document.body.classList.remove('tut'); }
function tutPasso(p,feita){ const t=G.tutor; t.p=p; t.b=null; W.mira=null; if(feita) som('toque'); }
function tutorTick(){ if(!tutOn()||!W.eu||!W.pt||MINI||(typeof PR!=='undefined'&&PR)||!['pe','carro','oficina'].includes(W.modo)) return; const t=G.tutor; let mudou=false;
 for(let n=0;n<20;n++){ const L=LICOES[t.p]; if(!L){ if(PILHA.length||W.modo!=='pe') break; t.on=false; t.fim=true; W.mira=null; document.body.classList.remove('tut'); tutLimpa(); feito(); som('pronto'); return vai(vTutorFim); }
  if(!t.b){ t.b={}; if(L.pula&&L.id!=='negocia'&&L.pula(t.b)){ tutPasso(t.p+1); mudou=true; continue; } if(L.ini) L.ini(t.b); } if(L.pula&&L.pula(t.b)){ tutPasso(t.p+1); mudou=true; continue; }
  if(L.ok(t.b)){ const v=L.depois&&L.depois(t.b); tutPasso(v?LICOES.findIndex(x=>x.id===v):t.p+1,true); mudou=true; continue; } break; }
 if(mudou&&!PILHA.length) hud(); tutPinta(); }
var _tutH='', tutLimpa=()=>{ _tutH=''; document.querySelectorAll('.tut-alvo').forEach(e=>e.classList.remove('tut-alvo')); const g=$('#gesto'); if(g) g.remove(); document.querySelectorAll('#sobre .tutf').forEach(e=>e.remove()); };
/* desenha a fala no lugar certo: cartão no mundo, faixa dentro da tela aberta */
function tutPinta(){ const L=tutOn()&&LICOES[G.tutor.p]; document.body.classList.toggle('tut',!!L); if(!L||!G.tutor.b) return; const r=tutTopo(), f=$('#folha'), cx=r?$('#sobre .tutf'):$('#tutor'); if(!r||!f) document.querySelectorAll('#sobre>.tutf').forEach(e=>e.remove()); if(!cx) return; let d=null; try{ d=L.diz(r,G.tutor.b); }catch(e){ console.error(e); }
 if(d&&!r&&W.modo==='carro'&&L.id!=='dono'&&L.id!=='compra') d={t:'Pare o carro',x:'Estacione e saia dele para continuar a aula.'};
 cx.hidden=!d; const g=$('#gesto'); if(g&&(!d||g.className!==d.gesto)) g.remove(); if(!d){ cx.innerHTML=''; _tutH=''; return; }
 const h=`<small>Seu Nelson, lição ${G.tutor.p+1} de ${LICOES.length}</small><b>${d.t}</b><p>${d.x}</p>`;
 if(h+(d.b?d.b[0]:'')!==_tutH||!cx.innerHTML){ _tutH=h+(d.b?d.b[0]:''); regiao('tutor',()=>{ cx.innerHTML=`<div class="tutr">${rosto({id:'nelson'})}</div><div class="tutx" role="status">${h}${d.b?bt(d.b[0],d.b[1],{c:'go pq'}):''}</div>${r?'':`<button type="button" class="tutq" aria-label="Parar ou pular a lição" ${ac(()=>vai(vTutorPara))}>${ic('x')}</button>`}`; }); }
 if(d.gesto&&!$('#gesto')&&!_tutMouse()){ const e=document.createElement('div'); e.id='gesto'; e.className=d.gesto; e.setAttribute('aria-hidden','true'); e.innerHTML='<i></i>'; $('#hud').appendChild(e); }
 const a=d.alvo&&d.alvo(f||document), velho=document.querySelector('.tut-alvo'); if(velho!==a){ if(velho) velho.classList.remove('tut-alvo'); if(a){ a.classList.add('tut-alvo'); const c=a.closest('.corpo'); if(c&&!(d.b&&tutLugar()==='dentro')){ const q=a.getBoundingClientRect(), w=c.getBoundingClientRect(); if(q.top<w.top||q.bottom>w.bottom) c.scrollTop+=q.top-w.top-Math.max(12,(w.height-q.height)/2); } } }
 if(!r&&d.mira&&(W.modo==='pe'||W.modo==='carro')){ const m=d.mira; if(Math.hypot(m.x-W.x,m.z-W.z)>4.5){ if(!W.mira||Math.hypot(W.mira.x-m.x,W.mira.z-m.z)>1.5) mira(m.x,m.z,m.n); } } }
/* chamada por desenhaFolha. Em pé, a fala fica entre o título e o conteúdo. Deitado, vai para o lado livre da tela, ou rola junto se a tela for pequena */
var tutLugar=()=>innerWidth>=760?'lado':innerHeight<=500?'dentro':'faixa';
function tutorFolha(f){ if(!tutOn()) return; document.querySelectorAll('#sobre .tutf').forEach(e=>e.remove()); const e=document.createElement('div'), l=tutLugar(), c=f.querySelector('.corpo'); e.className='tutf '+l; e.hidden=true; if(l==='lado') $('#sobre').appendChild(e); else if(l==='dentro') c.prepend(e); else f.insertBefore(e,c); _tutH=''; tutorTick(); tutPinta(); }
setInterval(()=>{ try{ const f=$('#folha'), e=$('#sobre .tutf'); if(e&&!f) e.remove(); else if(e&&!e.classList.contains(tutLugar())) tutorFolha(f); tutorTick(); }catch(e){ console.error(e); if(G&&G.tutor){ paraTutor(); if(!PILHA.length) hud(); } } },250);

/* ---------- telas ---------- */
function vTutorOferta(){ return {t:'Primeira vez por aqui?',preso:true,baixa:true,corpo:falaBox({id:'nelson'},'Seu Nelson','Loja nova na rua! Quer que eu te mostre como funciona? É rápido, e tudo que você fizer já vale na sua carreira.',{})+'<p class="mut pq">Dá para parar quando quiser e fazer depois, em Celular, Ajustes.</p>',pe:bt('Já sei jogar',()=>{ G.tutor={on:false}; PILHA=[]; fecha(); })+bt('Me mostra',()=>{ comecaTutor(); PILHA=[]; fecha(); tutorTick(); },{c:'go'})}; }
function ofereceTutor(){ vai(vTutorOferta); }
function vTutorPara(){ const L=LICOES[G.tutor&&G.tutor.p]; if(!L||!tutOn()) return null; return {t:'Tutorial',p:'Lição '+(G.tutor.p+1)+' de '+LICOES.length,baixa:true,corpo:'<p>Sua carreira continua do mesmo jeito. Para voltar à aula depois, abra Celular, Ajustes.</p>',pe:bt('Parar o tutorial',()=>{ paraTutor(); PILHA=[]; fecha(); })+bt('Pular só esta lição',()=>{ tutPasso(G.tutor.p+1); PILHA=[]; fecha(); tutorTick(); },{c:'go'})}; }
function vTutorFim(){ return {t:'Agora é com você',corpo:falaBox({id:'nelson'},'Seu Nelson','O básico você já sabe. O resto a rua ensina, e ela cobra.',{})+`<ul class="passos tutl"><li><b>Andar rápido:</b> no Celular, em Mapa, dá para pedir uma corrida até a loja.</li><li><b>Leilão:</b> terça e sexta, no pátio. Confira o limite antes de dar lance.</li><li><b>Contas:</b> saem todo sábado. Guarde um dinheiro para elas.</li><li><b>Fim do dia:</b> vá até a porta e toque em Encerrar o dia.</li><li><b>Crescer:</b> na mesa do escritório ficam as vagas, a equipe e as obras.</li><li><b>Equipe:</b> na oficina, dá para entregar o carro inteiro para eles.</li><li><b>Sem rumo?</b> Toque na meta, no alto da tela, e siga a seta amarela.</li></ul><p class="mut pq">Para rever as lições: Celular, Ajustes.</p>`,pe:bt('Bora trabalhar',()=>{ PILHA=[]; fecha(); },{c:'go'})}; }
var tutAjuste=()=>W.modo!=='pe'?'':`<h3>Aprender a jogar</h3><div class="linha">${tutOn()?bt('Parar o tutorial',()=>{ paraTutor(); re(); }):bt('Fazer o tutorial',()=>{ comecaTutor(); PILHA=[]; fecha(); tutorTick(); },{s:'Seu Nelson mostra tudo na sua própria loja'})}</div>`;
