/* Desenhista de carros: recebe a ficha de desenho (ARTE[id]) e o estado do carro e devolve um SVG.
   Escala única: 84 unidades = 1 metro. Quadro 480 x 190, chão em y=180, frente do carro para a ESQUERDA. */
var ARTE = {};
var _sv = 0;
function _rng(s){ s=(s>>>0)||1; return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function _hex(h){ h=h.replace('#',''); if(h.length===3) h=[...h].map(c=>c+c).join(''); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); }
function mistura(a,b,p){ const x=_hex(a),y=_hex(b); return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*p).toString(16).padStart(2,'0')).join(''); }
const _arr=v=>v?(Array.isArray(v)?v:[v]):[];

/* rodas: calota, aco, rally, raiada, liga, estrela, calotao */
function _roda(cx,cy,r,aro,tipo,o,u){
  const R=r*aro, p=(n,f)=>Array.from({length:n},(_,i)=>f(i*2*Math.PI/n)).join('');
  const pt=(a,d)=>(cx+Math.cos(a)*d).toFixed(1)+' '+(cy+Math.sin(a)*d).toFixed(1);
  let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#17181a"/><circle cx="${cx}" cy="${cy}" r="${(r*.93).toFixed(1)}" fill="none" stroke="#33363a" stroke-width="1"/>`;
  if(o.faixaBranca) s+=`<circle cx="${cx}" cy="${cy}" r="${(R+(r-R)*.42).toFixed(1)}" fill="none" stroke="#ece9e0" stroke-width="${((r-R)*.42).toFixed(1)}"/>`;
  const met=`url(#m${u})`, esc='#24272b';
  if(tipo==='calota') s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${o.corRoda||'#d8d4c8'}"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#0006" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="${(R*.62).toFixed(1)}" fill="${met}" stroke="#5b6066" stroke-width=".8"/><ellipse cx="${cx-R*.16}" cy="${cy-R*.2}" rx="${(R*.24).toFixed(1)}" ry="${(R*.14).toFixed(1)}" fill="#fff" opacity=".75"/>`;
  else if(tipo==='aco') s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#3a3e43"/>${p(8,a=>`<circle cx="${(cx+Math.cos(a)*R*.68).toFixed(1)}" cy="${(cy+Math.sin(a)*R*.68).toFixed(1)}" r="${(R*.11).toFixed(1)}" fill="${esc}"/>`)}<circle cx="${cx}" cy="${cy}" r="${(R*.26).toFixed(1)}" fill="#6a7077"/>`;
  else if(tipo==='rally') s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${met}"/><circle cx="${cx}" cy="${cy}" r="${(R*.86).toFixed(1)}" fill="#8d949b"/>${p(10,a=>`<path d="M${pt(a-.13,R*.56)}L${pt(a-.13,R*.78)}L${pt(a+.13,R*.78)}L${pt(a+.13,R*.56)}Z" fill="${esc}"/>`)}<circle cx="${cx}" cy="${cy}" r="${(R*.36).toFixed(1)}" fill="${met}" stroke="#4d5258" stroke-width=".7"/>`;
  else if(tipo==='raiada') s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${esc}"/><g stroke="#cdd2d6" stroke-width=".7">${p(28,a=>`<path d="M${pt(a,R*.18)}L${pt(a+.22,R*.93)}"/>`)}</g><circle cx="${cx}" cy="${cy}" r="${(R*.95).toFixed(1)}" fill="none" stroke="${met}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${(R*.2).toFixed(1)}" fill="${met}"/>`;
  else if(tipo==='estrela') s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${esc}"/>${p(5,a=>`<path d="M${pt(a-Math.PI/2-.42,R*.3)}L${pt(a-Math.PI/2-.2,R*.95)}L${pt(a-Math.PI/2+.2,R*.95)}L${pt(a-Math.PI/2+.42,R*.3)}Z" fill="${met}"/>`)}<circle cx="${cx}" cy="${cy}" r="${(R*.95).toFixed(1)}" fill="none" stroke="${met}" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="${(R*.3).toFixed(1)}" fill="#7b8289"/>`;
  else if(tipo==='calotao') s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#b9bfc4"/>${p(7,a=>`<path d="M${pt(a,R*.36)}L${pt(a-.16,R*.86)}L${pt(a+.16,R*.86)}Z" fill="#5a6067"/>`)}<circle cx="${cx}" cy="${cy}" r="${(R*.97).toFixed(1)}" fill="none" stroke="#8e959b" stroke-width="1.3"/><circle cx="${cx}" cy="${cy}" r="${(R*.17).toFixed(1)}" fill="#6d747b"/>`;
  else s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${esc}"/>${p(10,a=>`<path d="M${pt(a-.2,R*.24)}L${pt(a-.075,R*.95)}L${pt(a+.075,R*.95)}L${pt(a+.2,R*.24)}Z" fill="#c3c9ce"/>`)}<circle cx="${cx}" cy="${cy}" r="${(R*.96).toFixed(1)}" fill="none" stroke="#d5dade" stroke-width="1.8"/><circle cx="${cx}" cy="${cy}" r="${(R*.18).toFixed(1)}" fill="#7b8289"/>`;
  return s;
}

/* o = { cor, cor2, pint 0..100, lata 0..100, pneu 0..100, sujo 0..1, fase:'primer'|'massa'|null, roda, semRodas, quebrado, faixas, para (texto no para-brisa), semente, classe, titulo } */
function carroSVG(id,o){
  o=o||{}; const A=ARTE[id]||ARTE[Object.keys(ARTE)[0]]; if(!A) return '';
  const u='c'+(++_sv), rnd=_rng((o.semente||7)*7919+id.length*131);
  const pint=o.pint==null?90:o.pint, lata=o.lata==null?90:o.lata, pneu=o.pneu==null?90:o.pneu, sujo=o.sujo||0;
  let cor=o.cor||A.cor||'#c2452d', cor2=o.cor2||null;
  const gasto=Math.max(0,(70-pint)/70);
  const vivo=cor; cor=mistura(cor,'#a59c8e',gasto*.45); if(cor2) cor2=mistura(cor2,'#a59c8e',gasto*.45);
  if(o.fase==='primer'){ cor='#9a9d9f'; cor2=null; } 
  const corpo=_arr(A.corpo), rel=_arr(A.relevo), linha=mistura(cor,'#0b0c0e',.62);
  const bri=o.fase==='primer'?.12:Math.max(.08,pint/100*.62);
  const cr=lata<35?mistura('#c9ced2','#8a5a35',.45):'#c9ced2';
  let d=`<defs><linearGradient id="g${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${bri.toFixed(2)}"/><stop offset=".34" stop-color="#fff" stop-opacity="${(bri*.18).toFixed(2)}"/><stop offset=".52" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
<linearGradient id="v${u}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#93aab5"/><stop offset=".5" stop-color="#4a606c"/><stop offset="1" stop-color="#26343c"/></linearGradient>
<linearGradient id="m${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".45" stop-color="${cr}"/><stop offset=".55" stop-color="#7d858c"/><stop offset="1" stop-color="#dfe3e6"/></linearGradient>
<clipPath id="k${u}">${corpo.concat(rel).map(p=>`<path d="${p}"/>`).join('')}</clipPath></defs>`;
  const W=A.rodas, x0=Math.min(...W.map(w=>w[0])), x1=Math.max(...W.map(w=>w[0]));
  let s=`<ellipse class="sombra" cx="240" cy="181" rx="${((x1-x0)/2+96).toFixed(0)}" ry="6" fill="#000" opacity=".26"/>`;
  s+=`<g class="carro">`;
  s+=W.map(w=>o.semRodas?`<path d="M${w[0]-w[2]-5} 166V${w[1]}a${w[2]+5} ${w[2]+5} 0 0 1 ${2*w[2]+10} 0V166Z" fill="#0d0e10"/>`:`<circle cx="${w[0]}" cy="${w[1]}" r="${w[2]+5}" fill="#0d0e10"/>`).join('');
  s+=`<path d="M${x0} 142H${x1}V166H${x0}Z" fill="#101113"/>`;
  s+=_arr(A.fundo).map(p=>`<path d="${p}" fill="#141618"/>`).join('');
  const pinta=(p,c)=>`<path d="${p}" fill="${c}"/><path d="${p}" fill="url(#g${u})"/><path d="${p}" fill="none" stroke="${linha}" stroke-width="1.3" stroke-linejoin="round"/>`;
  s+=corpo.map(p=>pinta(p,cor)).join('');
  if(cor2) s+=_arr(A.duas).map(p=>`<path d="${p}" fill="${cor2}"/><path d="${p}" fill="url(#g${u})"/>`).join('');
  if(o.faixas&&o.fase!=='primer') s+=_arr(A.faixas).map(p=>`<path d="${p}" fill="${o.faixas===true?'#16171a':o.faixas}"/>`).join('');
  s+=rel.map(p=>pinta(p,(cor2&&A.relevo2)?cor2:cor)).join('');
  /* estragos, sempre presos à lataria */
  let e=''; const cx=()=>{ const w=W[rnd()<.5?0:W.length-1]; return rnd()<.62? w[0]+(rnd()-.5)*78 : x0+(x1-x0)*rnd(); };
  const mancha=(x,y,r)=>{ const n=8, P=[]; for(let i=0;i<n;i++){ const a=i/n*6.283, k=r*(.6+rnd()*.75); P.push([x+Math.cos(a)*k*1.35,y+Math.sin(a)*k]); } const m=(a,b)=>((a[0]+b[0])/2).toFixed(1)+' '+((a[1]+b[1])/2).toFixed(1); return 'M'+m(P[n-1],P[0])+P.map((q,i)=>'Q'+q[0].toFixed(1)+' '+q[1].toFixed(1)+' '+m(q,P[(i+1)%n])).join('')+'Z'; };
  if(o.fase!=='primer'){
    const nf=Math.round(Math.max(0,(62-lata)/62)*17); 
    for(let i=0;i<nf;i++){ const x=cx(), y=i%4===3?96+rnd()*30:126+rnd()*30, r=3+rnd()*(4+(60-lata)*.11); if(o.fase==='massa') e+=`<path d="${mancha(x,y,r*1.5)}" fill="#b9b2a2"/>`; else e+=`<path d="${mancha(x,y,r*1.3)}" fill="#a4592a" opacity=".85"/><path d="${mancha(x,y+1,r*.8)}" fill="#5e2d14"/>`; }
    const nd=Math.round(Math.max(0,(45-lata)/45)*5);
    for(let i=0;i<nd;i++){ const x=x0+(x1-x0)*rnd(), y=112+rnd()*26, r=8+rnd()*9; e+=`<path d="M${(x-r).toFixed(1)} ${y.toFixed(1)}q${r.toFixed(1)} ${(r*.9).toFixed(1)} ${(r*2).toFixed(1)} 0" fill="none" stroke="#000" stroke-opacity=".38" stroke-width="2.4"/><path d="M${(x-r).toFixed(1)} ${(y+3).toFixed(1)}q${r.toFixed(1)} ${(r*.9).toFixed(1)} ${(r*2).toFixed(1)} 0" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.2"/>`; }
    const nq=Math.round(Math.max(0,(48-pint)/48)*7);
    for(let i=0;i<nq;i++) e+=`<path d="${mancha(x0-30+(x1-x0+60)*rnd(),70+rnd()*55,5+rnd()*9)}" fill="${mistura(vivo,'#d6cfc0',.62)}" opacity=".6"/>`;
  }
  if(sujo>0) e+=`<rect x="0" y="118" width="480" height="60" fill="#7a6243" opacity="${(sujo*.42).toFixed(2)}"/><rect x="0" y="140" width="480" height="40" fill="#5c4a32" opacity="${(sujo*.45).toFixed(2)}"/>`;
  if(e) s+=`<g clip-path="url(#k${u})">${e}</g>`;
  s+=_arr(A.preto).map(p=>`<path d="${p}" fill="#1b1d20"/>`).join('');
  s+=_arr(A.vidro).map((p,i)=>`<path d="${p}" fill="url(#v${u})" stroke="#15181b" stroke-width="1.6" stroke-linejoin="round"/>`).join('');
  if(A.vidro){ s+=`<clipPath id="w${u}">${_arr(A.vidro).map(p=>`<path d="${p}"/>`).join('')}</clipPath><g clip-path="url(#w${u})"><path d="M0 190L150 0h26L26 190zM150 190L300 0h14L164 190zM270 190L420 0h30L300 190z" fill="#fff" opacity="${sujo>.5?.07:.17}"/>${o.quebrado?`<g stroke="#e9f0f3" stroke-width=".9" opacity=".8"><path d="M190 80l-22 16M190 80l18 20M190 80l-8-22M190 80l26-10M190 80l-26-8M190 80l4 26"/></g>`:''}${sujo?`<rect width="480" height="190" fill="#8d7a5c" opacity="${(sujo*.38).toFixed(2)}"/>`:''}</g>`; }
  s+=_arr(A.linhas).map(p=>`<path d="${p}" fill="none" stroke="${linha}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  s+=_arr(A.brilho).map(p=>`<path d="${p}" fill="none" stroke="#fff" stroke-opacity="${(bri*.9).toFixed(2)}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
  s+=_arr(A.cromo).map(p=>`<path d="${p}" fill="url(#m${u})" stroke="#4c5257" stroke-width=".7"/>`).join('');
  s+=_arr(A.friso).map(p=>`<path d="${p}" fill="none" stroke="${cr}" stroke-width="1.8" stroke-linecap="round"/>`).join('');
  s+=_arr(A.farol).map(p=>`<path d="${p}" fill="#f4f1dc" stroke="#5a6066" stroke-width="1"/>`).join('');
  s+=_arr(A.pisca).map(p=>`<path d="${p}" fill="#ef8a1d" stroke="#5a3a14" stroke-width=".6"/>`).join('');
  s+=_arr(A.lanterna).map(p=>`<path d="${p}" fill="#c4202a" stroke="#4d0f13" stroke-width=".8"/>`).join('');
  if(!o.semRodas) s+=W.map((w,i)=>{ const f=pneu<14&&i===0?3:0; return _roda(w[0],w[1]+f,w[2],A.aro||.66,o.roda||A.roda||'calota',{corRoda:A.corRoda||(o.fase==='primer'?'#777':mistura(vivo,'#e8e6df',.55)),faixaBranca:A.faixaBranca&&pneu>60&&!o.roda},u); }).join('');
  else s+=W.map(w=>`<path d="M${w[0]-12} 180l7-26h10l7 26z" fill="#d6402b"/><rect x="${w[0]-9}" y="149" width="18" height="6" fill="#2a2d31"/>`).join('');
  s+=`</g>`;
  return `<svg viewBox="0 0 480 190" class="${o.classe||'car'}" ${o.titulo?`role="img" aria-label="${o.titulo}"`:'aria-hidden="true"'}>${d}${s}</svg>`;
}
if(typeof module!=='undefined') module.exports={ARTE,carroSVG,mistura};
