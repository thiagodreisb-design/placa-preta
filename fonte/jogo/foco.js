/* Quem ganha o carro refeito: o que está em serviço, o que você dirige, o do pregão ou os mais próximos de quem joga (dois no
   visual Equilibrado, três no Máximo, nenhum no Leve). Os outros ficam no carro leve, e parado vira três desenhos. Vem por último. */
var FOCO={l:[],t:0,ad:0};
function carrosEmFoco(){ if(typeof VIZ==='undefined'||!VIZ.pronto||VIZ.nivel<1||!G||W.modo==='capa'||W.modo==='cria') return []; const so=o=>{ const g=o&&(o.g||o); return g&&g.userData.fino?[g]:[]; };
  if(W.modo==='oficina'&&W.foco) return so(W.foco); if(W.dirige) return so(W.dirige); if(W.modo==='leilao'&&W.palco!=null&&G.leilao&&G.leilao.lotes[W.palco]){ const c=G.leilao.lotes[W.palco].carro; return so(W.obj['l'+c.id]||W.obj['c'+c.id]); }
  /* o do botão na tela vem primeiro; depois, os mais perto de um ponto logo à frente. Quem já está fica até outro chegar bem mais perto */
  const p=W.camera.position, d=W.camera.getWorldDirection(FOCO.v||(FOCO.v=new T.Vector3())), h=Math.hypot(d.x,d.z)||1, dx=d.x/h, dz=d.z/h, pe=W.modo==='pe'&&!W.pausa, rx=pe?W.x+dx*1.6:p.x+dx*5, rz=pe?W.z+dz*1.6:p.z+dz*5, bt=W.modo==='pe'&&W.perto&&W.perto.caixa?W.perto.o:null, L=[];
  for(const k in W.obj){ const g=W.obj[k].g; if(!g.visible||!g.userData.fino) continue; const x=g.position.x-p.x, z=g.position.z-p.z; if(g!==bt&&x*dx+z*dz<.4) continue; const q=g===bt?-1:Math.hypot(g.position.x-rx,g.position.z-rz)-(FOCO.l.includes(g)?1:0); if(q<6.5) L.push([q,g]); } return L.sort((a,b)=>a[0]-b[0]).slice(0,VIZ.nivel+1).map(a=>a[1]); }
/* a faixa de luz do verniz acompanha a hora e as nuvens */
function luzDoVerniz(){ const n=W.noite||0, nb=VIZ.nuvem||0, k=n+nb*10; if(FOCO.n===k) return; FOCO.n=k; carro3D.faixa.value.setRGB(1,1,1.04).lerp(new T.Color(1.15,.82,.52),(VIZ.tar||0)*.8*(1-n)).lerp(new T.Color(1,.80,.55),n*.7).multiplyScalar(5.2*(1-nb*.35)*(1-n)+2.4*n); }
function cuidaCarros(){ if(!W.cid) return; luzDoVerniz(); if(!G) return; const F=FOCO, larga=g=>{ if(g.userData.temFino()) g.userData.fino(false); };
  if(F.l.some(g=>!g.parent)||(VIZ.nivel<1&&F.l.length)) F.l=F.l.filter(g=>{ if(g.parent&&VIZ.nivel>0) return true; larga(g); return false; });
  F.t=(F.t+1)%8;
  if(F.t===0||F.t===2){ const Q=carrosEmFoco(); for(const g of F.l) if(!Q.includes(g)) larga(g); F.l=F.l.filter(g=>Q.includes(g)); /* um por vez. O modelo é montado num quadro e aparece no outro, para o tranco ser menor */ const g=Q.find(g=>!F.l.includes(g)); if(!g) return; if(!g.userData.pronto()) return tenta('prepara o carro',()=>g.userData.prepara()); F.l.push(g); tenta('carro refeito',()=>g.userData.fino(true)); }
  /* parado ou numa tela: adianta os três modelos mais próximos, um por segundo, para não engasgar depois */
  else if(F.t===6&&VIZ.nivel>0&&W.modo==='pe'&&(W.pausa||W.vel<.05)&&W.t-F.ad>1){ const a=Object.values(W.obj).filter(o=>o.g.visible&&o.g.userData.pronto).map(o=>[Math.hypot(o.g.position.x-W.x,o.g.position.z-W.z),o.g]).filter(a=>a[0]<14).sort((a,b)=>a[0]-b[0]).slice(0,3).find(a=>!a[1].userData.pronto()); if(a){ F.ad=W.t; tenta('adianta',()=>a[1].userData.prepara()); } }
  /* um carro parado por vez vira um desenho só */
  else if(F.t===4) for(const k in W.obj){ const o=W.obj[k], q=o.g.userData; if(!q.junta||o===W.dirige||q.junto()||q.descansa()<3) continue; tenta('junta '+k,()=>q.junta()); break; } }
{ const antes=desenha3D; desenha3D=function(){ tenta('carros',cuidaCarros); return antes(); }; }
/* no reflexo do piso e da rua molhada entra o carro leve */
{ const antes=reflexo; reflexo=function(){ const L=FOCO.l; for(const g of L) g.userData.baixa(true); try{ return antes(); }finally{ for(const g of L) g.userData.baixa(false); } }; }

/* Quem ganha a pessoa refeita: você e quem estiver mais perto (um a mais no visual Equilibrado, três no Máximo, só na conversa no Leve).
   De perto, na conversa e na criação, vai a completa; andando por aí, a meia. O modelo é montado num quadro e aparece em outro, uma pessoa por vez. */
var FOCOG={l:[],t:0};
function genteEmFoco(){ if(typeof VIZ==='undefined'||!VIZ.pronto||!W.cid) return []; const L=[], mx=VIZ.nivel>1?2:1, poe=(g,n)=>{ if(g&&g.parent&&g.visible&&g.userData.fino&&!L.some(a=>a[0]===g)) L.push([g,n]); };
  if(W.modo==='cria'){ poe(W.eu,2); return L; } if(!G||W.modo==='capa') return L;
  const fala=W.falando&&W.gente[W.falando]; if(fala) poe(fala.g,2); if(W.vivo&&W.vivo.k){ const a=W.gente[W.vivo.k], b=W.gente[W.vivo.f]; if(a) poe(a.g,2); if(b) poe(b.g,2); }
  if(VIZ.nivel<1) return L; if(W.modo==='pe') poe(W.eu,mx); const p=W.camera.position, d=W.camera.getWorldDirection(FOCOG.v||(FOCOG.v=new T.Vector3())), C=[], ve=g=>{ if(!g||g===W.eu||!g.visible||!g.userData.fino) return; const x=g.position.x-p.x, z=g.position.z-p.z, q=Math.hypot(x,z); if(q>11||x*d.x+z*d.z<q*.55) return; C.push([q-(FOCOG.l.includes(g)?1.2:0),g]); };
  for(const k in W.gente) ve(W.gente[k].g); for(const q of W.pedestres) ve(q.g); if(W.publ) for(const q of W.publ) ve(q.g); C.sort((a,b)=>a[0]-b[0]); const n=L.length+(VIZ.nivel>1?3:1); for(const c of C){ if(L.length>=n) break; poe(c[1],mx); } return L; }
function cuidaGente(){ const F=FOCOG; F.l=F.l.filter(g=>g.parent); F.t=(F.t+1)%8; const cria=W.modo==='cria'&&W.eu&&!F.l.includes(W.eu); if(F.t!==5&&F.t!==7&&!cria) return; const Q=genteEmFoco(); for(const g of F.l) if(!Q.some(a=>a[0]===g)) g.userData.fino(0); F.l=F.l.filter(g=>Q.some(a=>a[0]===g)); const a=Q.find(a=>a[0].userData.temFino()!==a[1]); if(!a) return; const [g,n]=a; if(!cria&&!g.userData.pronto(n)) return tenta('prepara pessoa',()=>g.userData.prepara(n)); if(!F.l.includes(g)) F.l.push(g); tenta('pessoa refeita',()=>g.userData.fino(n)); }
{ const antes=desenha3D; desenha3D=function(){ tenta('gente',cuidaGente); return antes(); }; }
{ const antes=reflexo; reflexo=function(){ const L=FOCOG.l; for(const g of L) g.userData.baixa(true); try{ return antes(); }finally{ for(const g of L) g.userData.baixa(false); } }; }
