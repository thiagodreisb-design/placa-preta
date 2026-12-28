/* Carros em 3D feitos a partir do perfil lateral de ARTE[id] (desenho.js, arte-*.js). Unidade = metro.
   Como funciona: o contorno do corpo é separado em carroceria (até a linha dos vidros) e cabine. Cada parte é "inflada" para os
   lados: P(s,q) anda pelo contorno (s) e do centro para a borda (q de 0 a 1), então a silhueta de lado é a do desenho e de frente,
   de trás e de cima aparecem capô, para-brisa, teto, tampa e para-choques de verdade. O que é desenhado no perfil (frisos, faixas,
   frestas, segunda cor) é recortado em cima da lataria pronta. A geometria é guardada por modelo e os materiais por cor.
   carro3D(id,o) -> Group com a frente para +Z, origem no chão. g.userData = {comp,larg,alt,entre,raio,volante,anda(m),esterca(rad),repinta(o)} */
var carro3D=(function(){
'use strict';
const V2=T.Vector2, PI=Math.PI, lim=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,p)=>a+(b-a)*p, suave=(a,b,x)=>{ x=lim((x-a)/(b-a),0,1); return x*x*(3-2*x); };
const U=x=>(240-x)/84, Y=y=>(180-y)/84;           // do desenho para metros: u cresce para a frente do carro
const PRETO='#17191b', FOSCO='#232629', CROMO='#e4e8ea', VAO='#0b0c0d', BORR='#101113';
/* aspecto = [metal, aspereza, luz à noite] */
const E={ preto:[0,.62,0], borr:[0,.9,0], cromo:[1,.16,0], lente:[.25,.12,1], lanterna:[0,.22,.8], fosco:[0,.95,0], tinta:[.05,.3,0], prata:[.7,.38,0], placa:[0,.5,0] };

/* ---------- 1. leitura do caminho SVG ---------- */
function caminho(d){ const tk=d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/g)||[]; const subs=[]; let L=null,i=0,c='',x=0,y=0,x0=0,y0=0,cx=0,cy=0,ant='';
  const n=()=>parseFloat(tk[i++]), num=()=>i<tk.length&&!/[a-zA-Z]/.test(tk[i]), pt=(a,b)=>{ const u=L[L.length-1]; if(!u||Math.abs(u[0]-a)+Math.abs(u[1]-b)>1e-6) L.push([a,b]); };
  const cub=(x1,y1,x2,y2,x3,y3)=>{ const l=Math.hypot(x1-x,y1-y)+Math.hypot(x2-x1,y2-y1)+Math.hypot(x3-x2,y3-y2), k=lim(Math.ceil(l/2),3,40); for(let j=1;j<=k;j++){ const t=j/k,m=1-t; pt(m*m*m*x+3*m*m*t*x1+3*m*t*t*x2+t*t*t*x3,m*m*m*y+3*m*m*t*y1+3*m*t*t*y2+t*t*t*y3); } cx=x2; cy=y2; x=x3; y=y3; };
  const arco=(rx,ry,fi,gr,va,x2,y2)=>{ if(!rx||!ry||(x===x2&&y===y2)){ pt(x2,y2); x=x2; y=y2; return; } rx=Math.abs(rx); ry=Math.abs(ry); fi*=PI/180; const cf=Math.cos(fi),sf=Math.sin(fi),dx=(x-x2)/2,dy=(y-y2)/2,xp=cf*dx+sf*dy,yp=-sf*dx+cf*dy; const la=xp*xp/rx/rx+yp*yp/ry/ry; if(la>1){ rx*=Math.sqrt(la); ry*=Math.sqrt(la); }
    let k=Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*yp*yp-ry*ry*xp*xp)/(rx*rx*yp*yp+ry*ry*xp*xp))); if(gr===va) k=-k; const cxp=k*rx*yp/ry,cyp=-k*ry*xp/rx,ox=cf*cxp-sf*cyp+(x+x2)/2,oy=sf*cxp+cf*cyp+(y+y2)/2; const a1=Math.atan2((yp-cyp)/ry,(xp-cxp)/rx); let da=Math.atan2((-yp-cyp)/ry,(-xp-cxp)/rx)-a1; if(va&&da<0) da+=2*PI; if(!va&&da>0) da-=2*PI;
    const m=Math.max(3,Math.ceil(Math.abs(da)*Math.max(rx,ry)/2.2)); for(let j=1;j<=m;j++){ const a=a1+da*j/m,ca=Math.cos(a)*rx,sa=Math.sin(a)*ry; pt(j===m?x2:cf*ca-sf*sa+ox,j===m?y2:sf*ca+cf*sa+oy); } x=x2; y=y2; };
  while(i<tk.length){ if(/[a-zA-Z]/.test(tk[i])) c=tk[i++]; else if(c==='M') c='L'; else if(c==='m') c='l'; const r=c===c.toLowerCase(), C=c.toUpperCase(), bx=r?x:0, by=r?y:0;
    if(C==='Z'){ if(L){ L.fechado=true; x=x0; y=y0; } ant=C; if(num()) i++; continue; } if(!num()){ i++; continue; }
    if(C==='M'){ x=n()+bx; y=n()+by; x0=x; y0=y; L=[[x,y]]; subs.push(L); }
    else if(!L) { i++; continue; }
    else { if(L.fechado){ L=[[x,y]]; subs.push(L); }
      if(C==='L'){ x=n()+bx; y=n()+by; pt(x,y); } else if(C==='H'){ x=n()+bx; pt(x,y); } else if(C==='V'){ y=n()+by; pt(x,y); }
      else if(C==='C') cub(n()+bx,n()+by,n()+bx,n()+by,n()+bx,n()+by);
      else if(C==='S'){ const p=/[CS]/.test(ant); cub(p?2*x-cx:x,p?2*y-cy:y,n()+bx,n()+by,n()+bx,n()+by); }
      else if(C==='Q'||C==='T'){ let a,b; if(C==='Q'){ a=n()+bx; b=n()+by; } else { const p=/[QT]/.test(ant); a=p?2*x-cx:x; b=p?2*y-cy:y; } const e=n()+bx,f=n()+by; cub(x+(a-x)*2/3,y+(b-y)*2/3,e+(a-e)*2/3,f+(b-f)*2/3,e,f); cx=a; cy=b; }
      else if(C==='A') arco(n(),n(),n(),n(),n(),n()+bx,n()+by);
      else i++; }
    ant=C; }
  return subs.filter(s=>s.length>1).map(s=>{ const m=s.map(p=>[U(p[0]),Y(p[1])]); m.fechado=!!s.fechado; const a=m[0],b=m[m.length-1]; if(m.fechado&&Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6) m.pop(); return m; }); }
const formas=v=>_arr(v).flatMap(caminho);
const caixa2=p=>{ let a=1e9,b=-1e9,c=1e9,d=-1e9; for(const q of p){ a=Math.min(a,q[0]); b=Math.max(b,q[0]); c=Math.min(c,q[1]); d=Math.max(d,q[1]); } return {u0:a,u1:b,y0:c,y1:d,u:(a+b)/2,y:(c+d)/2,l:b-a,h:d-c}; };
const area=p=>{ let s=0; for(let i=0,j=p.length-1;i<p.length;j=i++) s+=p[j][0]*p[i][1]-p[i][0]*p[j][1]; return s/2; };
const dentro=(p,x,y)=>{ let r=false; for(let i=0,j=p.length-1;i<p.length;j=i++){ const a=p[i],b=p[j]; if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]) r=!r; } return r; };
/* pontos a passo fixo, para o contorno virar função do comprimento */
function passo(p,h){ const o=[p[0].slice()]; let falta=h; for(let i=1;i<p.length;i++){ const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]); let t=falta; while(t<=l){ o.push([mix(a[0],b[0],t/l),mix(a[1],b[1],t/l)]); t+=h; } falta=t-l; } const f=p[p.length-1],u=o[o.length-1]; if(Math.hypot(f[0]-u[0],f[1]-u[1])>h*.3) o.push(f.slice()); return o; }
const alisa=(p,n)=>{ for(;n-->0;){ const q=p.map(a=>a.slice()); for(let i=1;i<p.length-1;i++) for(let k=0;k<2;k++) q[i][k]=(p[i-1][k]+2*p[i][k]+p[i+1][k])/4; p=q; } return p; };
/* escolhe os índices que importam (Douglas-Peucker) mais os obrigatórios e um espaçamento máximo */
function escolhe(p,tol,fix,max){ const r=new Set([0,p.length-1]); (fix||[]).forEach(i=>r.add(lim(Math.round(i),0,p.length-1))); const f=[...r].sort((a,b)=>a-b);
  const dp=(a,b)=>{ if(b-a<2) return; const A=p[a],B=p[b],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1e-9; let m=0,k=-1; for(let i=a+1;i<b;i++){ const d=Math.abs((B[0]-A[0])*(A[1]-p[i][1])-(A[0]-p[i][0])*(B[1]-A[1]))/l; if(d>m){ m=d; k=i; } } if(m>tol){ r.add(k); dp(a,k); dp(k,b); } };
  for(let i=1;i<f.length;i++) dp(f[i-1],f[i]); const g=[...r].sort((a,b)=>a-b), o=[g[0]]; for(let i=1;i<g.length;i++){ if(max){ const n=Math.ceil((g[i]-g[i-1])*.01/max); for(let k=1;k<n;k++) o.push(Math.round(mix(g[i-1],g[i],k/n))); } o.push(g[i]); } return o; }
const enxuga=(p,tol,max)=>{ const q=p.fechado?p.concat([p[0]]):p, r=new Set([0,q.length-1]); const dp=(a,b)=>{ if(b-a<2) return; const A=q[a],B=q[b],L=Math.hypot(B[0]-A[0],B[1]-A[1]); let m=0,k=-1; for(let i=a+1;i<b;i++){ const d=L<1e-6?Math.hypot(q[i][0]-A[0],q[i][1]-A[1]):Math.abs((B[0]-A[0])*(A[1]-q[i][1])-(A[0]-q[i][0])*(B[1]-A[1]))/L; if(d>m){ m=d; k=i; } } if(m>tol){ r.add(k); dp(a,k); dp(k,b); } }; dp(0,q.length-1);
  const g=[...r].sort((a,b)=>a-b).map(i=>q[i]), o=[g[0]]; for(let i=1;i<g.length;i++){ const a=g[i-1],b=g[i],n=max?Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/max):1; for(let k=1;k<n;k++) o.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)]); o.push(b); } if(p.fechado) o.pop(); o.fechado=p.fechado; return o; };

/* ---------- 2. malhas ---------- */
/* vértice = [x,y,z,nx,ny,nz]; triângulo = [v,v,v] */
const nrm=v=>{ const l=Math.hypot(v[0],v[1],v[2])||1; return [v[0]/l,v[1]/l,v[2]/l]; }, cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const face=(a,b,c)=>{ const g=cruz([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]); return g; };
const poe=(L,a,b,c)=>{ const g=face(a,b,c), l=Math.hypot(g[0],g[1],g[2]); if(l<2e-7) return; L.push(g[0]*(a[3]+b[3]+c[3])+g[1]*(a[4]+b[4]+c[4])+g[2]*(a[5]+b[5]+c[5])<0?[a,c,b]:[a,b,c]); };
const quad=(L,a,b,c,d)=>{ /* corta pela diagonal menor */ const e=Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),f=Math.hypot(b[0]-d[0],b[1]-d[1],b[2]-d[2]); if(e<=f){ poe(L,a,b,c); poe(L,a,c,d); } else { poe(L,a,b,d); poe(L,b,c,d); } };
const vira=v=>[-v[0],v[1],v[2],-v[3],v[4],v[5]], espelha=L=>L.concat(L.map(t=>[vira(t[0]),vira(t[2]),vira(t[1])]));
const sobe=(v,d)=>[v[0]+v[3]*d,v[1]+v[4]*d,v[2]+v[5]*d,v[3],v[4],v[5]];
const meio=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const _cores={}; const lin=c=>{ if(typeof c!=='string') return c; let r=_cores[c]; if(!r){ const k=new T.Color(c); r=_cores[c]=[k.r,k.g,k.b]; } return r; };
/* acumulador: posição, normal, cor e aspecto por vértice */
function Malha(){ this.p=[]; this.n=[]; this.c=[]; this.e=[]; }
Malha.prototype={
  tris(L,cor,asp,cf){ const c=lin(cor||'#ffffff'), a=asp||E.preto; for(const t of L) for(const v of t){ this.p.push(v[0],v[1],v[2]); this.n.push(v[3],v[4],v[5]); const k=cf?cf(v):1; this.c.push(c[0]*k,c[1]*k,c[2]*k); this.e.push(a[0],a[1],a[2]); } return this; },
  geo(){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3)); g.setAttribute('color',new T.Float32BufferAttribute(this.c,3)); g.setAttribute('esp',new T.Float32BufferAttribute(this.e,3)); g.computeBoundingSphere(); return g; },
  get tri(){ return this.p.length/9; } };
/* caixa com chanfro opcional: 6 lados (tira os que não aparecem com 'sem') */
function bloco(L,x0,x1,y0,y1,z0,z1,sem){ sem=sem||''; const f=(n,a,b,c,d)=>{ const v=p=>[p[0],p[1],p[2],n[0],n[1],n[2]]; quad(L,v(a),v(b),v(c),v(d)); };
  if(!sem.includes('d')) f([1,0,0],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]); if(!sem.includes('e')) f([-1,0,0],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]);
  if(!sem.includes('c')) f([0,1,0],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]); if(!sem.includes('b')) f([0,-1,0],[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]);
  if(!sem.includes('f')) f([0,0,1],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]); if(!sem.includes('t')) f([0,0,-1],[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]); return L; }
/* gira e move triângulos */
const move=(L,m)=>{ const v=new T.Vector3(), nm=new T.Matrix3().getNormalMatrix(m); return L.map(t=>t.map(a=>{ v.set(a[0],a[1],a[2]).applyMatrix4(m); const p=[v.x,v.y,v.z]; v.set(a[3],a[4],a[5]).applyMatrix3(nm).normalize(); return p.concat([v.x,v.y,v.z]); })); };
/* base com eixo Z apontando para n */
const base=(p,n)=>{ const z=new T.Vector3(n[0],n[1],n[2]).normalize(), x=new T.Vector3(0,1,0).cross(z).normalize(), y=z.clone().cross(x); return new T.Matrix4().makeBasis(x,y,z).setPosition(p[0],p[1],p[2]); };
/* torno em volta do eixo Z: perfil [[raio,z],...] */
function gira(perfil,seg){ const L=[]; for(let i=1;i<perfil.length;i++){ const a=perfil[i-1],b=perfil[i], dr=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dr,dz)||1, nr=dz/l,nz=-dr/l;
    for(let k=0;k<seg;k++){ const t=k/seg*2*PI,u=(k+1)/seg*2*PI, v=(p,g)=>[Math.cos(g)*p[0],Math.sin(g)*p[0],p[1],Math.cos(g)*nr,Math.sin(g)*nr,nz]; if(a[0]<1e-6) poe(L,v(a,t),v(b,t),v(b,u)); else if(b[0]<1e-6) poe(L,v(a,t),v(a,u),v(b,t)); else quad(L,v(a,t),v(a,u),v(b,u),v(b,t)); } } return L; }

/* recorte de polígonos: os vértices levam posição e normal juntos */
const corta=(P,f)=>{ const o=[]; for(let i=0,n=P.length;i<n;i++){ const a=P[i],b=P[(i+1)%n],fa=f(a),fb=f(b); if(fa>=0) o.push(a); if((fa>0&&fb<0)||(fa<0&&fb>0)) o.push(meio(a,b,fa/(fa-fb))); } return o; };
const LADO=[2,1], TOPO=[2,0], FRENTE=[0,1];
const leque=(L,P)=>{ for(let i=2;i<P.length;i++) poe(L,P[0],P[i-1],P[i]); };
const lados2=(C)=>C.map((a,i)=>{ const b=C[(i+1)%C.length], s=area(C)>0?1:-1; return [a[0],a[1],(a[1]-b[1])*s,(b[0]-a[0])*s]; }); // meio-plano de dentro
/* tira da malha um polígono convexo visto de um lado */
function tira(L,C,ej,se){ const H=lados2(C), k=caixa2(C), o=[]; for(const t of L){ let a=1e9,b=-1e9,c=1e9,d=-1e9; for(const v of t){ const x=v[ej[0]],y=v[ej[1]]; a=Math.min(a,x); b=Math.max(b,x); c=Math.min(c,y); d=Math.max(d,y); } if(b<=k.u0||a>=k.u1||d<=k.y0||c>=k.y1||(se&&!se(t))){ o.push(t); continue; }
    let R=t.slice(); const fora=[]; for(const h of H){ const g=v=>(v[ej[0]]-h[0])*h[2]+(v[ej[1]]-h[1])*h[3]; const f=corta(R,v=>-g(v)); if(f.length>2) fora.push(f); R=corta(R,g); if(R.length<3) break; } if(R.length<3) o.push(t); else fora.forEach(f=>leque(o,f)); } return o; }
/* pedaços da malha que caem dentro de um polígono qualquer visto de um lado, erguidos d metros */
function convexos(P){ let F=T.ShapeUtils.triangulateShape(P.map(p=>new V2(p[0],p[1])),[]).map(f=>area(f.map(i=>P[i]))<0?[f[0],f[2],f[1]]:f.slice()).filter(f=>area(f.map(i=>P[i]))>1e-7); /* junta triângulos vizinhos enquanto o conjunto for convexo */
  for(let mudou=true;mudou;){ mudou=false; fora: for(let a=0;a<F.length;a++) for(let b=a+1;b<F.length;b++){ const A=F[a],B=F[b]; for(let i=0;i<A.length;i++){ const p=A[i],q=A[(i+1)%A.length],j=B.indexOf(q); if(j<0||B[(j+1)%B.length]!==p) continue; const N=[]; for(let k=1;k<=A.length;k++) N.push(A[(i+k)%A.length]); for(let k=2;k<B.length;k++) N.push(B[(j+k)%B.length]); let ok=true; for(let k=0;k<N.length&&ok;k++){ const x=P[N[k]],y=P[N[(k+1)%N.length]],z=P[N[(k+2)%N.length]]; if((y[0]-x[0])*(z[1]-y[1])-(y[1]-x[1])*(z[0]-y[0])<-1e-9) ok=false; } if(ok){ F[a]=N; F.splice(b,1); mudou=true; break fora; } } } }
  return F.map(f=>f.map(i=>P[i])); }
function recorta(L,P,ej,d,se){ const F=convexos(P).map(C=>({C,H:lados2(C),k:caixa2(C)})), K=caixa2(P), o=[];
  for(const t of L){ let a=1e9,b=-1e9,c=1e9,e=-1e9; for(const v of t){ const x=v[ej[0]],y=v[ej[1]]; a=Math.min(a,x); b=Math.max(b,x); c=Math.min(c,y); e=Math.max(e,y); } if(b<=K.u0||a>=K.u1||e<=K.y0||c>=K.y1||(se&&!se(t))) continue;
    for(const f of F){ if(b<=f.k.u0||a>=f.k.u1||e<=f.k.y0||c>=f.k.y1) continue; let R=t; for(const h of f.H){ R=corta(R,v=>(v[ej[0]]-h[0])*h[2]+(v[ej[1]]-h[1])*h[3]); if(R.length<3) break; } if(R.length>2) leque(o,d?R.map(v=>sobe(v,d)):R); } } return o; }
/* raio paralelo a um eixo contra a malha: devolve o vértice mais para fora. eixo 0=lado 1=cima 2=frente, sinal -1 = por trás */
function Raios(L){ this.L=L; this.g={}; }
Raios.prototype.bate=function(eixo,a,b,sinal){ const ej=eixo===0?LADO:eixo===1?TOPO:FRENTE, N=40; let g=this.g[eixo]; if(!g){ let u0=1e9,u1=-1e9; for(const t of this.L) for(const v of t){ u0=Math.min(u0,v[ej[0]]); u1=Math.max(u1,v[ej[0]]); } g=this.g[eixo]={u0,k:N/(u1-u0+1e-9),B:Array.from({length:N},()=>[])}; for(const t of this.L){ const i=lim(Math.floor((Math.min(t[0][ej[0]],t[1][ej[0]],t[2][ej[0]])-u0)*g.k),0,N-1),j=lim(Math.floor((Math.max(t[0][ej[0]],t[1][ej[0]],t[2][ej[0]])-u0)*g.k),0,N-1); for(let k=i;k<=j;k++) g.B[k].push(t); } }
  const cel=g.B[Math.floor((a-g.u0)*g.k)]; if(!cel) return null; let m=null,mv=-1e9; const s=sinal||1, i0=ej[0], i1=ej[1], e=-1e-5;
  for(const t of cel){ const A=t[0],B=t[1],C=t[2]; const d=(B[i1]-C[i1])*(A[i0]-C[i0])+(C[i0]-B[i0])*(A[i1]-C[i1]); if(Math.abs(d)<1e-10) continue; const w0=((B[i1]-C[i1])*(a-C[i0])+(C[i0]-B[i0])*(b-C[i1]))/d; if(w0<e||w0>1-e) continue; const w1=((C[i1]-A[i1])*(a-C[i0])+(A[i0]-C[i0])*(b-C[i1]))/d; if(w1<e||w0+w1>1-e) continue; const w2=1-w0-w1, v=(A[eixo]*w0+B[eixo]*w1+C[eixo]*w2)*s; if(v>mv){ mv=v; m=[A,B,C,w0,w1,w2]; } }
  if(!m) return null; const [A,B,C,p,q,r]=m, o=A.map((v,i)=>v*p+B[i]*q+C[i]*r), n=nrm([o[3],o[4],o[5]]); return [o[0],o[1],o[2],n[0],n[1],n[2]]; };
/* raio no plano horizontal: origem (x,y,z), direção (dx,dz) */
Raios.prototype.leque=function(x,y,z,dx,dz){ let bt=0,m=null; for(const t of this.L){ const A=t[0],B=t[1],C=t[2]; if((A[1]>y&&B[1]>y&&C[1]>y)||(A[1]<y&&B[1]<y&&C[1]<y)) continue; const e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],D=[dx,0,dz],P=cruz(D,e2),det=e1[0]*P[0]+e1[1]*P[1]+e1[2]*P[2]; if(Math.abs(det)<1e-10) continue; const s=[x-A[0],y-A[1],z-A[2]],u=(s[0]*P[0]+s[1]*P[1]+s[2]*P[2])/det; if(u<-1e-4||u>1.0001) continue; const Q=cruz(s,e1),v=(D[0]*Q[0]+D[2]*Q[2])/det; if(v<-1e-4||u+v>1.0001) continue; const d=(e2[0]*Q[0]+e2[1]*Q[1]+e2[2]*Q[2])/det; if(d>bt){ bt=d; m=[A,B,C,1-u-v,u,v]; } }
  if(!m) return null; const [A,B,C,p,q,r]=m, o=A.map((v,i)=>v*p+B[i]*q+C[i]*r), n=nrm([o[3],o[4],o[5]]); return [o[0],o[1],o[2],n[0],n[1],n[2]]; };
/* fita que segue pontos da superfície; alto>0 faz o friso em telhado */
function fita(L,P,larg,d,alto){ const n=P.length; if(n<2) return L; const volta=n>3&&Math.hypot(P[0][0]-P[n-1][0],P[0][1]-P[n-1][1],P[0][2]-P[n-1][2])<1e-4;
  const lado1=(i,j,k)=>nrm(cruz([P[j][0]-P[i][0],P[j][1]-P[i][1],P[j][2]-P[i][2]],[P[k][3],P[k][4],P[k][5]]));
  const W=P.map((v,i)=>{ const a=i>0?lado1(i-1,i,i):volta?lado1(n-2,n-1,i):null, b=i<n-1?lado1(i,i+1,i):volta?lado1(0,1,i):null; if(!a||!b) return a||b; const s=[a[0]+b[0],a[1]+b[1],a[2]+b[2]], l=Math.hypot(...s); if(l<.5) return a; const c=l/2, k=Math.min(1.7,1/c)/l; return [s[0]*k,s[1]*k,s[2]*k]; });
  const pt=(i,k,h,t)=>{ const v=P[i],w=W[i],N=t?nrm([v[3]+w[0]*t,v[4]+w[1]*t,v[5]+w[2]*t]):[v[3],v[4],v[5]]; return [v[0]+w[0]*k+v[3]*h,v[1]+w[1]*k+v[4]*h,v[2]+w[2]*k+v[5]*h,N[0],N[1],N[2]]; };
  for(let i=1;i<n;i++){ if(alto){ quad(L,pt(i-1,-larg/2,d,-.8),pt(i,-larg/2,d,-.8),pt(i,0,d+alto,-.25),pt(i-1,0,d+alto,-.25)); quad(L,pt(i-1,0,d+alto,.25),pt(i,0,d+alto,.25),pt(i,larg/2,d,.8),pt(i-1,larg/2,d,.8)); } else quad(L,pt(i-1,-larg/2,d),pt(i,-larg/2,d),pt(i,larg/2,d),pt(i-1,larg/2,d)); } return L; }

/* ---------- 3. casca: um contorno inflado para os lados ---------- */
/* C: pontos a cada 1 cm; Rx,Ry: profundidade do arredondado (planta e topo) por índice; W(u,y): meia largura; ex(i): expoente; z0: de onde sai */
function Casca(C,o){ const n=C.length, H=.01, Tn=[], N=[]; for(let i=0;i<n;i++){ const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; Tn.push([(b[0]-a[0])/l,(b[1]-a[1])/l]); }
  /* normal alisada numa janela, para as linhas de dentro não se cruzarem nas quinas */
  const S=[[0,0]]; for(const t of Tn) S.push([S[S.length-1][0]-t[1],S[S.length-1][1]+t[0]]);
  for(let i=0;i<n;i++){ const w=Math.max(1,Math.round(o.janela(i)/H/2)), w1=Math.min(w,i,n-1-i)||1, a=Math.max(0,i-w1), b=Math.min(n,i+w1+1), nu=(S[b][0]-S[a][0]), ny=(S[b][1]-S[a][1]), l=Math.hypot(nu,ny)||1; N.push([nu/l,ny/l]); }
  const Ou=[],Oy=[]; for(let i=0;i<n;i++){ const [a,b]=N[i], m=o.caixa?Math.pow(Math.pow(Math.abs(a),3)+Math.pow(Math.abs(b),3),1/3):1; Ou.push(a/m*o.Rx(i)); Oy.push(b/m*o.Ry(i)); }
  const em=(A,s)=>{ s=lim(s,0,n-1); const i=Math.floor(s),f=s-i; return i>=n-1?A[n-1]:A[i]+(A[i+1]-A[i])*f; }, Cu=C.map(p=>p[0]), Cy=C.map(p=>p[1]), Ex=C.map((p,i)=>o.ex(i)), z0=o.z0||0;
  this.n=n; this.C=C; this.o=o;
  const pos=(s,q)=>{ const x=em(Ex,s), la=1-Math.pow(Math.max(0,1-Math.pow(q,x)),1/x), u=em(Cu,s)+em(Ou,s)*la, y=em(Cy,s)+em(Oy,s)*la; return [z0+q*(o.W(u,y)-z0),y,u]; };
  this.pos=pos;
  this.v=(s,q)=>{ const p=pos(s,q), a=pos(Math.max(0,s-.6),q), b=pos(Math.min(n-1,s+.6),q), dq=Math.max(1.5e-4,(1-q)*.2,.0), q1=q>=1?1:Math.min(1,q+dq), q0=Math.max(0,q-dq), c=pos(s,q0), d=pos(s,q1); let N=nrm(cruz([d[0]-c[0],d[1]-c[1],d[2]-c[2]],[b[0]-a[0],b[1]-a[1],b[2]-a[2]])); if(o.inv) N=N.map(x=>-x); if(o.z0==null&&q===0) N=nrm([0,N[1],N[2]]); return [p[0],p[1],p[2],N[0],N[1],N[2]]; };
  /* faixa da pele entre os índices S e as voltas Q; pula(i,j) deixa buraco */
  this.pele=(S,Q,pula)=>{ const L=[], G=S.map(s=>Q.map(q=>this.v(s,q))); for(let i=1;i<S.length;i++) for(let j=1;j<Q.length;j++) if(!pula||!pula((S[i]+S[i-1])/2,(Q[j]+Q[j-1])/2)) quad(L,G[i-1][j-1],G[i][j-1],G[i][j],G[i-1][j]); return L; };
}
/* lateral: ponto da superfície x=W(u,y) com normal */
const lateral=(W,u,y)=>{ const e=.006, du=(W(u+e,y)-W(u-e,y))/(2*e), dy=(W(u,y+e)-W(u,y-e))/(2*e), n=nrm([1,-dy,-du]); return [W(u,y),y,u,n[0],n[1],n[2]]; };

/* ---------- 4. acertos por modelo ----------
   Rf,Rr: quanto o canto da frente e de trás arredonda visto de cima; nf,nr: expoente (2 redondo, 4 quadrado). Rh,Rt,Rb: caída lateral do capô, da tampa e do ombro.
   a1,a2: quanto a lateral fecha embaixo e em cima; led: degrau entre a porta e o vidro; teto: largura do teto sobre a do carro; pil,pvt: onde começam as colunas no para-brisa e no vidro de trás.
   coordenadas dentro de sx são as do desenho (0 a 480) */
const BASE={ Rf:.15,Rr:.13,nf:3,nr:3,Rh:.09,Rt:.085,nt:3,Rb:.05,a1:.07,a2:.05,v0:.5,tf:.04,tr:.04,hull:1,led:.05,teto:.71,Rws:.15,Rvt:.13,Rte:.055,nc:2.5,pil:.87,pvt:.85,pneu:.165,epoca:70 };
const ESTILO={
  antigo:{Rf:.28,nf:2.4,Rr:.2,nr:2.5,Rh:.15,Rt:.14,nt:2.4,Rb:.07,a1:.09,a2:.08,led:.07,teto:.69,epoca:60},
  reto:{},
  quadrado:{Rf:.13,nf:2.8,Rr:.1,nr:3,Rh:.05,Rt:.05,nt:3.2,Rb:.035,a1:.05,a2:.035,led:.035,teto:.73,Rte:.045,epoca:85},
  redondo:{Rf:.3,nf:2.3,Rr:.24,nr:2.4,Rh:.1,Rt:.09,nt:2.6,Rb:.045,a1:.06,a2:.045,led:.025,teto:.7,Rws:.2,Rvt:.18,epoca:95,pneu:.185},
  moderno:{Rf:.36,nf:2.2,Rr:.26,nr:2.4,Rh:.12,Rt:.09,nt:2.5,Rb:.04,a1:.06,a2:.045,led:.015,teto:.7,Rws:.22,Rvt:.2,epoca:2005,pneu:.195},
  esporte:{Rf:.38,nf:2.2,Rr:.28,nr:2.4,Rh:.17,Rt:.15,nt:2.3,Rb:.08,a1:.09,a2:.08,led:.06,teto:.64,Rws:.2,Rvt:.2,epoca:70,pneu:.175},
  van:{Rf:.4,nf:2.1,Rr:.16,nr:2.6,Rh:.05,Rt:.05,nt:2.5,Rb:.004,a1:.03,a2:.0,led:0,teto:.86,Rws:.4,Rvt:.16,Rte:.1,nc:2.1,pil:.9,pvt:.72,tf:0,tr:0,ext:.03,epoca:70},
  picape:{Rf:.12,nf:3,Rr:.07,nr:4,Rh:.1,Rt:.05,nt:3,Rb:.05,a1:.05,a2:.04,led:.06,teto:.72,Rvt:.09,pvt:.8,pneu:.2,epoca:70},
  jipe:{Rf:.05,nf:4,Rr:.05,nr:4,Rh:.06,Rt:.05,nt:3.4,Rb:.03,a1:.01,a2:.01,led:.02,teto:.86,Rws:.06,Rvt:.06,Rte:.08,nc:3,pvt:.7,tf:0,tr:0,pneu:.19,epoca:70}
};
const AJ={
  fusca:{e:'antigo',hull:.84,fens:[{z0:.55,W:.77,dentro:.36,Rx:.24,Ry:.17,n:2},{z0:.55,W:.77,dentro:.36,Rx:.2,Ry:.17,n:2}],Rf:.95,nf:1.9,Rr:.75,nr:2,Rh:.24,Rt:.24,nt:2.1,Rb:.1,led:.03,teto:.63,Rte:.1,nc:2.2,a2:.05,vt:[312,327],pvt:.52,Rpc:.3,Rpt:.3,Rvt:.24,Rws:.13,estribo:1,gota:[.6,127,.05,.075]},
  c10:{e:'picape',cacamba:[296,430]}, d20:{e:'picape',cacamba:[300,434]}, saveiro:{e:'quadrado',cacamba:[279,396],pvt:.8,peca:{preto6:'nada'}}, strada:{e:'redondo',cacamba:[292,418],pvt:.8,peca:{preto7:'nada',preto8:'santo'}}, hilux:{e:'moderno',cacamba:[320,436],pvt:.8,peca:{preto4:'nada'}}, s10:{e:'redondo',cacamba:[320,436],pvt:.8,peca:{preto4:'nada',preto9:'santo'}},
  opala:{e:'reto',capo:'ss',nt:3.8,Rh:.08,Rt:.08}
};

/* ---------- 5. rodas ---------- */
/* eixo em Z, face de fora em +Z */
function feitioRoda(r,aro,tw,tipo,o,seg){ const R=r*aro, t=tw/2, S=[], add=(L,c,a)=>S.push([L,c,a]), sr=Math.max(8,seg-2);
  const bor=o.careca?'#2d2c2b':BORR, met=o.ruim?'#a08a74':'#dfe4e7', am=o.ruim?[.4,.7,0]:[.9,.24,0], pr=o.ruim?'#8d7c6c':'#c3c9cd', ap=[.55,.36,0], esc='#1d2023';
  if(o.leve){ add(gira([[r*.95,-t],[r,-t*.6],[r,t*.6],[r*.93,t]],seg),bor,E.borr); add(gira([[r*.93,t],[R,t*.9]],seg),o.faixaBranca?'#efece3':bor,E.borr); const c={calota:o.corRoda||'#d8d4c8',aco:'#4a4f55',raiada:'#9aa0a5',estrela:'#a9afb4',calotao:'#b4babf',rally:'#a5abb0'}[tipo]||'#a4aaaf'; add(gira([[R,t*.9],[R*.55,t*.7],[0,t*.95]],seg),c,[.3,.45,0]); return S; }
  add(gira([[r*.95,-t],[r,-t*.7],[r,t*.7],[r*.94,t]],seg),bor,E.borr);
  if(o.faixaBranca){ const m=r*.94-(r-R)*.5; add(gira([[r*.94,t],[m,t]],seg),'#efece3',E.fosco); add(gira([[m,t],[R,t*.92]],sr),bor,E.borr); } else add(gira([[r*.94,t],[R,t*.92]],seg),bor,E.borr);
  const raio=(n,L,z,giro,cor,asp,fundo)=>{ const K=[]; for(let i=0;i<n;i++){ const g=i/n*2*PI+(giro||0), c=Math.cos(g),s=Math.sin(g), P=L.map(p=>[c*p[0]-s*p[1],s*p[0]+c*p[1],z(p)]); const N=nrm(face(P[0],P[1],P[2])), q=N[2]<0?-1:1, v=P.map(p=>[p[0],p[1],p[2],N[0]*q,N[1]*q,N[2]*q]); for(let j=2;j<v.length;j++) poe(K,v[0],v[j-1],v[j]);
      if(fundo) for(const [a,b] of [[P[0],P[1]],[P[P.length-1],P[P.length-2]]]){ const d=[b[1]-a[1],a[0]-b[0]], m=[(a[0]+b[0])/2,(a[1]+b[1])/2], l=Math.hypot(d[0],d[1])||1; let nx=d[0]/l,ny=d[1]/l; if((m[0]*-s+m[1]*c)*(nx*-s+ny*c)<0){ nx=-nx; ny=-ny; } const w=(p,z)=>[p[0],p[1],z,nx,ny,0]; quad(K,w(a,a[2]),w(b,b[2]),w(b,fundo),w(a,fundo)); } } add(K,cor,asp); };
  const labio=(c,a,f)=>add(gira([[R*1.01,t*.95],[R*.9,f]],sr),c,a), z0=t*.35;
  if(tipo==='calota'){ const cr=o.corRoda||'#d8d4c8', ct=[.05,.4,0]; add(gira([[R,t*.93],[R*.86,t*.5],[R*.66,t*.66]],sr),cr,ct); add(gira([[R*.66,t*.66],[R*.58,t*1.0],[R*.3,t*1.24],[0,t*1.3]],sr),met,am); }
  else if(tipo==='aco'){ const c='#4a4f55',a=[.3,.55,0]; labio(c,a,t*.4); add(gira([[R*.9,t*.4],[R*.6,t*.78],[R*.36,t*.6],[R*.3,t*.95]],sr),c,a); add(gira([[R*.3,t*.95],[0,t*1.0]],8),'#7d858c',a); raio(8,[[R*.62,-R*.09],[R*.82,-R*.11],[R*.82,R*.11],[R*.62,R*.09]],p=>mix(t*.78,t*.4,(Math.hypot(p[0],p[1])/R-.6)/.3)+.006,0,esc,E.fosco); }
  else if(tipo==='rally'){ labio(met,am,t*.35); add(gira([[R*.9,t*.35],[R*.42,t*.78]],sr),'#8f969d',ap); raio(10,[[R*.55,-R*.075],[R*.8,-R*.1],[R*.8,R*.1],[R*.55,R*.075]],()=>0,0,esc,E.fosco); const u=S[S.length-1][0]; u.forEach(q=>q.forEach(v=>{ v[2]=mix(t*.78,t*.35,(Math.hypot(v[0],v[1])/R-.42)/.48)+.006; })); add(gira([[R*.42,t*.76],[R*.33,t*1.12],[0,t*1.25]],10),met,am); }
  else if(tipo==='raiada'){ labio(met,am,z0); add(gira([[R*.9,z0],[0,z0*.8]],10),esc,E.fosco); raio(14,[[R*.12,-R*.012],[R*.9,R*.2],[R*.9,R*.245],[R*.12,R*.035]],p=>Math.abs(p[1])>R*.1?z0+.006:t*1.05,0,'#d3d8dc',ap); raio(14,[[R*.12,R*.012],[R*.9,-R*.2],[R*.9,-R*.245],[R*.12,-R*.035]],p=>Math.abs(p[1])>R*.1?z0+.004:t*.95,.1,'#bfc5ca',ap); add(gira([[R*.2,t*.9],[R*.15,t*1.3],[0,t*1.4]],8),met,am); }
  else if(tipo==='estrela'){ labio(pr,ap,z0*.6); add(gira([[R*.9,z0*.6],[0,z0*.4]],10),esc,E.fosco); raio(5,[[R*.2,-R*.2],[R*.93,-R*.17],[R*.93,R*.17],[R*.2,R*.2]],p=>p[0]>R*.5?t*.76:t*.98,PI/2,pr,ap,z0*.4); add(gira([[R*.27,t*.95],[0,t*1.06]],10),pr,ap); }
  else if(tipo==='calotao'){ const c='#b4babf',a=[.35,.45,0]; add(gira([[R*1.01,t*.95],[R*.86,t*.86],[0,t*1.02]],sr),c,a); raio(7,[[R*.36,0],[R*.8,-R*.14],[R*.8,R*.14]],()=>0,0,'#4d5359',E.fosco); const u=S[S.length-1][0]; u.forEach(q=>q.forEach(v=>{ v[2]=mix(t*1.02,t*.86,Math.hypot(v[0],v[1])/R/.86)+.005; })); add(gira([[R*.17,t*1.0],[0,t*1.09]],8),'#70777e',a); }
  else { labio(pr,ap,z0*.6); add(gira([[R*.9,z0*.6],[0,z0*.4]],10),esc,E.fosco); raio(10,[[R*.18,-R*.09],[R*.94,-R*.06],[R*.94,R*.06],[R*.18,R*.09]],p=>Math.hypot(p[0],p[1])>R*.5?t*.76:t*.96,0,pr,ap); add(gira([[R*.24,t*.94],[0,t*1.06]],10),'#8b9299',ap); }
  return S; }

/* ---------- 6. montagem de um modelo ---------- */
const _mod={};
function monta(id,simp){ const A=ARTE[id], aj=AJ[id]||A.aj||{}, J=Object.assign({},BASE,ESTILO[aj.e]||{},aj), FR=A.frente||J.frente||{farol:'redondo',n:1,grade:'preta',gradeL:.5}, TR=A.tras||J.tras||{lanterna:'vertical',n:1};
  const larg=A.larg||J.larg||1.66, W0=larg/2*J.hull, WT=larg/2;
  const mT=new Malha(), mD=new Malha(), mV=new Malha();             // tinta, detalhes, vidro
  const ao=v=>mix(.6,1,suave(.1,.55,v[1])), cheio=(L,cor,asp)=>mD.tris(espelha(L),cor,asp);
  /* rodas */
  const ro=A.rodas.map(r=>({u:U(r[0]),r:r[2]/84})).sort((a,b)=>b.u-a.u), rf=ro[0], rt=ro[ro.length-1];
  /* contorno de cima, da ponta de baixo da frente até a ponta de baixo de trás */
  const corpos=formas(J.corpo||A.corpo).sort((a,b)=>Math.abs(area(b))-Math.abs(area(a))), sil=corpos[0];
  const D=passo(sil.concat([sil[0]]),.01); D.pop(); const pega=f=>{ let m=-1e9,k=0; D.forEach((p,i)=>{ const v=f(p); if(v>m){ m=v; k=i; } }); return k; };
  const iF=pega(p=>p[0]>rf.u?p[0]-p[1]:-1e8), iT=pega(p=>p[0]<rt.u?-p[0]-p[1]:-1e8);
  const anda=(a,b,s)=>{ const o=[]; for(let i=a;;i=(i+s+D.length)%D.length){ o.push(D[i]); if(i===b) break; } return o; }; const c1=anda(iF,iT,1), c2=anda(iF,iT,-1), my=p=>p.reduce((s,q)=>s+q[1],0)/p.length;
  let c=alisa(passo(my(c1)>my(c2)?c1:c2,.01),3); const arcoR=w=>{ let m=9; for(const p of D) if(p[1]>w.r+.02&&Math.abs(p[0]-w.u)<w.r) m=Math.min(m,Math.hypot(p[0]-w.u,p[1]-w.r)); return m<w.r*1.6&&m>w.r?m:w.r+.05; };
  rf.a=arcoR(rf); rt.a=arcoR(rt);
  const ys=D.filter(p=>p[0]<rf.u-rf.a-.03&&p[0]>rt.u+rt.a+.03).map(p=>p[1]).sort((a,b)=>a-b), ySill=ys.length?ys[Math.floor(ys.length*.1)]:.32;
  let iMax=0; c.forEach((p,i)=>{ if(p[1]>c[iMax][1]) iMax=i; }); const yTeto=c[iMax][1];
  /* vidros laterais e linha da cintura */
  const VD=formas(A.vidro).filter((v,i)=>!(J.vpula||[]).includes(i)).sort((a,b)=>caixa2(b).u-caixa2(a).u), bv=VD.map(caixa2);
  const yv0=bv[0].y0, yv1=bv[bv.length-1].y0, yvt=Math.max(...bv.map(b=>b.y1));
  const giro=i=>{ const a=c[Math.max(0,i-7)],b=c[i],d=c[Math.min(c.length-1,i+7)],x1=b[0]-a[0],y1=b[1]-a[1],x2=d[0]-b[0],y2=d[1]-b[1]; return Math.atan2(x1*y2-y1*x2,x1*x2+y1*y2); };
  const perto=(sx,de,ate)=>{ let m=9,k=de; for(let i=de;i<ate;i++){ const d=Math.abs(c[i][0]-U(sx)); if(d<m){ m=d; k=i; } } return k; };
  const acha=(y,de,ate,s)=>{ let k=-1,m=-.12; for(let i=de;i!==ate;i+=s) if(Math.abs(c[i][1]-y)<.13){ const g=giro(i); if(g<m){ m=g; k=i; } } if(k<0) for(let i=de;i!==ate;i+=s) if(c[i][1]<=y){ k=i; break; } return k<0?ate:k; };
  const iA=J.A?perto(J.A,0,iMax):acha(yv0,iMax,0,-1), iB=J.B?perto(J.B,iMax,c.length):acha(yv1,iMax,c.length-1,1);
  /* contorno da carroceria: capô, cintura reta por baixo da cabine, tampa */
  let depois=iB; if(J.cacamba) depois=Math.max(iB,perto(J.cacamba[0],iMax,c.length));
  const pA=c[iA], pB=c[depois], reta=passo([pA,pB],.01); const K=c.slice(0,iA).concat(reta).concat(c.slice(depois+1)), sA=iA, sB=iA+reta.length-1, nK=K.length;
  const melhor=(de,ate,f)=>{ let m=-9,k=de; for(let i=de;i<=ate;i++){ const v=f(K[i]); if(v>m+1e-6){ m=v; k=i; } } return k; };
  const sF=J.F?0:melhor(4,sA,p=>p[0]+p[1]), sR=melhor(sB,nK-5,p=>p[1]-p[0]);
  const yCint=u=>mix(pB[1],pA[1],lim((u-pB[0])/(pA[0]-pB[0]),0,1)), yC=(pA[1]+pB[1])/2, uN=K.reduce((m,p)=>Math.max(m,p[0]),-9), uRb=K.reduce((m,p)=>Math.min(m,p[0]),9);
  const alarga=J.alarga||0;
  const Wb=(u,y)=>{ const v=(y-ySill)/(yC-ySill), k=v<J.v0?J.a1*Math.pow((J.v0-v)/J.v0,2):J.a2*Math.pow((v-J.v0)/(1-J.v0),2); let w=W0*(1-k)*(1-(u>0?J.tf*Math.pow(u/uN,3):J.tr*Math.pow(u/uRb,3))); if(alarga) for(const r of ro) w+=alarga*Math.exp(-Math.pow((u-r.u)/(r.r*1.25),4))*Math.exp(-Math.pow((y-r.r*1.35)/(r.r*.95),2)); return w; };
  const tran=(i,a,b,x,y)=>{ const t=suave(a-15,a+15,i); return mix(x,y,t); };
  const Ry=i=>{ if(i<sF) return mix(.03,J.Rh,suave(.35*sF,sF,i)); if(i>sR) return mix(J.Rt,.03,suave(sR,mix(sR,nK,.65),i)); return i<(sA+sB)/2?tran(i,sA,0,J.Rh,J.Rb):tran(i,sB,0,J.Rb,J.Rt); };
  const corpo=new Casca(K,{caixa:1,Rx:i=>i<(sA+sB)/2?J.Rf:J.Rr,Ry,W:Wb,janela:i=>i<(sA+sB)/2?Math.max(.16,J.Rf*2.3):Math.max(.16,J.Rr*2.3),ex:i=>i<(sA+sB)/2?tran(i,sF,0,J.nf,J.nt):tran(i,sR,0,J.nt,J.nr)});
  const uNariz=y=>{ let m=-9; for(let i=1;i<sA;i++){ const a=K[i-1],b=K[i]; if((a[1]-y)*(b[1]-y)<=0) m=Math.max(m,b[0]); } return m>-9?m:K[0][1]>y?K[0][0]:K[sF][0]; }, uRabo=y=>{ let m=9; for(let i=sB+1;i<nK;i++){ const a=K[i-1],b=K[i]; if((a[1]-y)*(b[1]-y)<=0) m=Math.min(m,b[0]); } return m<9?m:K[nK-1][1]>y?K[nK-1][0]:K[sR][0]; };
  /* pele da carroceria: volta de cima mais lateral */
  const wCab=(u)=>Wb(u,yCint(u))-J.led, NL=simp?2:5, Sf=[], Sr=[]; for(let j=0;j<=NL;j++){ Sf.push(sF*j/NL); Sr.push(sR+(nK-1-sR)*j/NL); }
  const cac=J.cacamba?[perto2(J.cacamba[0]),perto2(J.cacamba[1])]:null, qc=J.qc||.9; function perto2(sx){ let m=9,k=0; for(let i=sB-3;i<=sR;i++){ const d=Math.abs(K[i][0]-U(sx)); if(d<m){ m=d; k=i; } } return k; }
  const sBc=cac?sA+Math.round((pA[0]-c[iB][0])/(pA[0]-pB[0])*(sB-sA)):sB; // fim da cabine (com caçamba, sB vai até o começo dela)
  const St=escolhe(K.slice(sF,sR+1),simp?.016:.006,[sA-sF,sB-sF].concat(cac?[sBc-6-sF,cac[0]-sF,cac[1]-sF]:[]),simp?.9:.42).map(i=>i+sF);
  const qE=lim(wCab(0)/Wb(0,yC)-.14,.3,.8), Q=simp?(cac?[0,qc,1]:[0,.62,1]):cac?[0,.45,.75,qc,1]:[0,.42,.74,.92,1], qS=Q.reduce((m,q)=>q<=qE?q:m,0), S=Sf.slice(0,-1).concat(St).concat(Sr.slice(1));
  const esconde=(s,q)=>(s>sA+6&&s<sBc-6&&q<qS)||(cac&&s>cac[0]&&s<cac[1]&&q<qc)||(J.semTopo&&J.semTopo(s,q,K,sA,sB));
  let L=corpo.pele(S,Q,esconde);
  { const I=s=>{ const p=corpo.pos(s,1); return [p[2],p[1]]; }, esq=Sf.map(I), dir=Sr.map(I).reverse(), top=St.map(I), M=St.length-1, yb=u=>u>=rf.u?K[0][1]:u<=rt.u?K[nK-1][1]:ySill, bai=top.map((p,i)=>{ if(i===0) return esq[0]; if(i===M) return dir[0]; const f=(p[0]-top[0][0])/(top[M][0]-top[0][0]), u=mix(esq[0][0],dir[0][0],f); return [u,yb(u)]; });
    const G=top.map((_,i)=>{ const a=(top[i][0]-top[0][0])/(top[M][0]-top[0][0]); return esq.map((_,j)=>{ const b=j/NL, f=k=>(1-a)*esq[j][k]+a*dir[j][k]+(1-b)*bai[i][k]+b*top[i][k]-((1-a)*(1-b)*esq[0][k]+a*(1-b)*dir[0][k]+(1-a)*b*esq[NL][k]+a*b*dir[NL][k]); return lateral(Wb,f(0),f(1)); }); });
    for(let i=1;i<=M;i++) for(let j=1;j<=NL;j++) quad(L,G[i-1][j-1],G[i][j-1],G[i][j],G[i-1][j]); }
  /* caçamba aberta: paredes de dentro e assoalho, um pouco mais escuros que a pintura */
  let LCac=[]; if(cac){ const I=[...new Set([cac[0],...St.filter(i=>i>cac[0]&&i<cac[1]),cac[1]])], yf=J.yCac?Y(J.yCac):Math.max(ySill+.14,rt.r*2-.02), P=I.map(s=>corpo.pos(s,qc)), v=(p,y,n)=>[p[0],y,p[2],n[0],n[1],n[2]];
    for(let i=1;i<P.length;i++){ const a=P[i-1],b=P[i]; quad(LCac,v(a,a[1],[-1,0,0]),v(b,b[1],[-1,0,0]),v(b,yf,[-1,0,0]),v(a,yf,[-1,0,0])); quad(LCac,v([0,0,a[2]],yf,[0,1,0]),v(a,yf,[0,1,0]),v(b,yf,[0,1,0]),v([0,0,b[2]],yf,[0,1,0])); }
    for(const [s,n] of [[cac[0],-1],[cac[1],1]]){ const T2=[0,.45,.75,qc].map(q=>corpo.pos(s,q)); for(let i=1;i<T2.length;i++) quad(LCac,v(T2[i-1],T2[i-1][1],[0,0,n]),v(T2[i],T2[i][1],[0,0,n]),v(T2[i],yf,[0,0,n]),v(T2[i-1],yf,[0,0,n])); }
    /* caixote por cima do pneu de trás, para ele não furar o assoalho */ const hb=Math.sqrt(Math.max(0,rt.a*rt.a-Math.pow(yf-rt.r,2)))+.05, ht=rt.a*.55, yt=rt.r+rt.a+.015, x0=WT-J.pneu-.15, x1=Math.max(x0,qc*W0); if(yt>yf&&rt.u-hb<P[0][2]&&rt.u+hb>P[P.length-1][2]){ const A2=[[rt.u-hb,yf],[rt.u-ht,yt],[rt.u+ht,yt],[rt.u+hb,yf]], w=(p,x,n)=>[x,p[1],p[0],n[0],n[1],n[2]]; for(let i=1;i<4;i++){ const a=A2[i-1],b=A2[i],n=nrm([0,b[0]-a[0],a[1]-b[1]]); quad(LCac,w(a,x0,n),w(b,x0,n),w(b,x1,n),w(a,x1,n)); } quad(LCac,...A2.map(p=>w(p,x0,[-1,0,0]))); } }
  /* caixas de roda */
  const arco=(w,n)=>{ const p=[[w.u-w.a,-.6],[w.u+w.a,-.6]]; for(let i=0;i<=n;i++){ const g=i/n*PI; p.push([w.u+Math.cos(g)*w.a,w.r+Math.sin(g)*w.a]); } return p; }, nArc=simp?6:10;
  const abre=X=>{ for(const w of [rf,rt]) X=tira(X,arco(w,nArc),LADO,t=>t[0][0]+t[1][0]+t[2][0]>.9*W0); return X; }; L=abre(L);
  /* para-lamas saltados e outras peças pintadas em relevo */
  const REL=formas(A.relevo), extra=[], usados=new Set();
  REL.forEach((P,k)=>{ const b=caixa2(P), w=[rf,rt].find(w=>Math.abs(b.u-w.u)<.35&&b.l>w.r*2.1); if(J.rel&&J.rel[k]==='nada'){ usados.add(k); return; } if(!w||(J.rel&&J.rel[k])) return; usados.add(k);
    const d=passo(P.concat([P[0]]),.01); d.pop(); const pg=f=>{ let m=-1e9,q=0; d.forEach((p,i)=>{ const v=f(p); if(v>m){ m=v; q=i; } }); return q; }, a=pg(p=>p[0]-p[1]), e=pg(p=>-p[0]-p[1]), an=s=>{ const o=[]; for(let i=a;;i=(i+s+d.length)%d.length){ o.push(d[i]); if(i===e) break; } return o; }, x1=an(1), x2=an(-1), cf=alisa(passo(my(x1)>my(x2)?x1:x2,.01),3), n=cf.length;
    const f=Object.assign({z0:W0*.86,Rx:.05,Ry:.05,n:2.4,sai:.035},J.fen||{}, (J.fens||[])[k]||{}), z1=f.W||Math.max(WT,W0)+(J.fen||J.fens?0:f.sai), Wf=(u,y)=>z1-(f.a||0)*Math.pow(lim((b.y1-y)/b.h,0,1),2)*0;
    const O={caixa:1,Rx:()=>f.Rx,Ry:()=>f.Ry,janela:()=>Math.max(.12,2*f.Rx),ex:()=>f.n,W:Wf,z0:f.z0}, cs=new Casca(cf,O), Sx=escolhe(cf,simp?.016:.006,[],simp?.4:.2); let F=cs.pele(Sx,simp?[0,.7,1]:[0,.45,.8,1]);
    const I=Sx.map(s=>{ const p=cs.pos(s,1); return [p[2],p[1]]; }), yb=Math.min(cf[0][1],cf[n-1][1]), fecha=[]; for(let i=1;i<I.length;i++){ const a=I[i-1],b=I[i]; quad(fecha,lateral(Wf,a[0],a[1]),lateral(Wf,b[0],b[1]),lateral(Wf,b[0],Math.min(yb,b[1])),lateral(Wf,a[0],Math.min(yb,a[1]))); } F=F.concat(fecha);
    if(f.dentro){ const ci=new Casca(cf,Object.assign({},O,{inv:1,W:()=>f.dentro,Rx:()=>f.Rx,Ry:()=>f.Ry})); F=F.concat(ci.pele(Sx,simp?[0,1]:[0,.5,1])); }
    extra.push(...abre(F)); });
  /* cabine */
  const cab=J.cab?contornoDe(formas(J.cab)[0]):c.slice(iA,iB+1); function contornoDe(P){ const d=passo(P.concat([P[0]]),.01); d.pop(); const pg=f=>{ let m=-1e9,q=0; d.forEach((p,i)=>{ const v=f(p); if(v>m){ m=v; q=i; } }); return q; }, a=pg(p=>p[0]-p[1]), e=pg(p=>-p[0]-p[1]), an=s=>{ const o=[]; for(let i=a;;i=(i+s+d.length)%d.length){ o.push(d[i]); if(i===e) break; } return o; }, x=an(1),y=an(-1); return my(x)>my(y)?x:y; }
  const ex=J.ext==null?.07:J.ext, estica=(p,q)=>{ const l=Math.hypot(p[0]-q[0],p[1]-q[1])||1; return [p[0]+(p[0]-q[0])/l*ex,p[1]+(p[1]-q[1])/l*ex]; };
  const kc=alisa(passo([estica(cab[0],cab[8])].concat(cab,[estica(cab[cab.length-1],cab[cab.length-9])]),.01),2), nC=kc.length, uA=cab[0][0], uB=cab[cab.length-1][0], uM=(uA+uB)/2;
  const wT=W0/J.hull*J.teto, Wc=(u,y)=>{ const yb=yCint(u), t=(y-yb)/(yTeto-yb), a=wCab(u), w=t<=0?a:mix(a,wT,t)+.07*t*(1-t); return w*(1-.035*Math.pow(Math.abs(u-uM)/((uA-uB)/2),2)*(J.reto?0:1)); };
  let iK=0; kc.forEach((p,i)=>{ if(p[1]>kc[iK][1]) iK=i; });
  const cabine=new Casca(kc,{Rx:i=>i<iK?J.Rws:J.Rvt,Ry:()=>J.Rte,W:Wc,janela:()=>.2,ex:()=>J.nc});
  const pc=(sx,de,ate)=>{ let m=9,k=de; for(let i=de;i<ate;i++){ const d=Math.abs(kc[i][0]-U(sx)); if(d<m){ m=d; k=i; } } return k; }, incl=i=>{ const a=kc[Math.max(0,i-4)],b=kc[Math.min(nC-1,i+4)]; return Math.abs(Math.atan2(b[1]-a[1],a[0]-b[0])); };
  let s0=Math.round(ex*100)+3, s1=s0, s3=nC-1-Math.round(ex*100)-4, s2=s3; while(s1<iK-4&&kc[s1][1]<yvt+.004&&(s1<s0+12||incl(s1)>.3)) s1++; while(s2>iK+4&&kc[s2][1]<yvt+.004&&(s2>s3-12||incl(s2)>.25)) s2--;
  if(J.pb){ s0=pc(J.pb[0],0,iK); s1=pc(J.pb[1],0,iK); } if(J.vt){ s2=pc(J.vt[0],iK,nC); s3=pc(J.vt[1],iK,nC); }
  const Sc=escolhe(kc,simp?.018:.006,[s0,s1,s2,s3],simp?.9:.4), Qc=[...new Set((simp?[0,J.pil,1]:[0,.45,J.pil,J.pvt,.96,1]).filter(q=>q===J.pil||q===J.pvt||Math.min(Math.abs(q-J.pil),Math.abs(q-J.pvt))>.05||q===1||q===0))].sort((a,b)=>a-b);
  const vaoF=(s,q)=>s>s0&&s<s1&&q<J.pil, vaoT=(s,q)=>!J.semVt&&s>s2&&s<s3&&q<J.pvt, vao=(s,q)=>vaoF(s,q)||vaoT(s,q);
  let LC=cabine.pele(Sc,Qc,vao), VC=[]; const vB=cabine.pele(Sc,Qc,(s,q)=>!vao(s,q)).map(t=>t.map(v=>sobe(v,simp?0:-.006))); 
  const Ic=Sc.map(s=>{ const p=cabine.pos(s,1); return [p[2],p[1]]; }), nb=simp?2:7, fim=Ic[Ic.length-1], ini=Ic[0], bs=[]; for(let i=1;i<nb;i++){ const u=mix(fim[0],ini[0],i/nb); let y=mix(fim[1],ini[1],i/nb); for(const b of bv) if(u>b.u0-.1&&u<b.u1+.1) y=Math.min(y,b.y0-.025); bs.push([u,y]); }
  const laC=Ic.concat(bs), folga=.012, cabe=(p)=>{ if(!dentro(laC,p[0],p[1])) return false; for(let i=0,j=laC.length-1;i<laC.length;j=i++){ const a=laC[j],b=laC[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=lim(((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/l/l,0,1); if(Math.hypot(p[0]-a[0]-(b[0]-a[0])*t,p[1]-a[1]-(b[1]-a[1])*t)<folga) return false; } return true; };
  const JAN=VD.map(v=>{ const b=caixa2(v), q=enxuga(v,simp?.02:.005,simp?0:.3).map(p=>{ let r=p,t=1; while(!cabe(r)&&t>.3){ t-=.04; r=[mix(b.u,p[0],t),mix(b.y,p[1],t)]; } return r; }); return q; }).filter(v=>Math.abs(area(v))>.004);
  const malha2=(ct,fu,W,d)=>{ const pts=ct.concat(...fu), F=T.ShapeUtils.triangulateShape(ct.map(p=>new V2(p[0],p[1])),fu.map(h=>h.map(p=>new V2(p[0],p[1])))), v=pts.map(p=>{ const a=lateral(W,p[0],p[1]); return d?sobe(a,d):a; }), o=[]; F.forEach(f=>poe(o,v[f[0]],v[f[1]],v[f[2]])); return o; };
  LC=LC.concat(malha2(laC,simp?[]:JAN,Wc)); const capota=!!J.capota;
  const LV=JAN.flatMap(v=>malha2(v,[],Wc,simp?.004:-.006));
  /* tudo o que é lataria do lado direito, para receber detalhes */
  const lata=L.concat(extra), casco=lata.concat(LC), R=new Raios(casco);
  mT.tris(espelha(lata),'#ffffff',null,ao); if(LCac.length) mT.tris(espelha(LCac),'#ffffff',null,()=>.55); if(capota) cheio(LC,J.capota,E.fosco); else mT.tris(espelha(LC),'#ffffff',null,ao);
  if(simp){ cheio(LV.concat(vB),'#18242c',[.1,.12,0]); } else mV.tris(espelha(LV.concat(vB)),'#ffffff',E.lente);
  /* ---- 6b. detalhes ---- */
  const det=(X,cor,asp)=>mD.tris(X,cor,asp), par=(X,cor,asp)=>mD.tris(espelha(X),cor,asp), pint=(X,f)=>mT.tris(X,'#ffffff',null,()=>f==null?1:f);
  const daFrente=P=>caixa2(P).u>0, nF=(x,y)=>R.bate(2,x,y,1), nT=(x,y)=>R.bate(2,x,y,-1), pega3=(fr,x,y)=>fr?nF(x,y):nT(x,y);
  const bf=WT-.03-J.pneu/2, bt=bf, Wl=(u,y)=>{ const p=R.bate(0,u,y); return p?p[0]:Wb(u,y); };
  /* caixa de roda escura e fundo */
  for(const w of [rf,rt]){ const xi=WT-J.pneu-.13, X=[], n=simp?5:8; for(let i=0;i<n;i++){ const g0=Math.asin(lim((ySill-w.r+.01)/w.a,0,.6)), g=[mix(g0,PI-g0,i/n),mix(g0,PI-g0,(i+1)/n)], q=g.map(a=>[w.u+Math.cos(a)*(w.a+.002),w.r+Math.sin(a)*(w.a+.002),-Math.cos(a),-Math.sin(a)]), xs=q.map(p=>{ const h=R.bate(0,p[0]-p[2]*.006,p[1]-p[3]*.006); return h?Math.max(h[0],xi+.05):W0*.97; }); quad(X,[xi,q[0][1],q[0][0],0,q[0][3],q[0][2]],[xi,q[1][1],q[1][0],0,q[1][3],q[1][2]],[xs[1],q[1][1],q[1][0],0,q[1][3],q[1][2]],[xs[0],q[0][1],q[0][0],0,q[0][3],q[0][2]]); poe(X,[xi,w.r-.05,w.u,1,0,0],[xi,q[0][1],q[0][0],1,0,0],[xi,q[1][1],q[1][0],1,0,0]); }
    quad(X,[xi,w.r,w.u-w.a,1,0,0],[xi,w.r,w.u+w.a,1,0,0],[xi,ySill-.02,w.u+w.a,1,0,0],[xi,ySill-.02,w.u-w.a,1,0,0]); par(X,VAO,E.fosco); }
  { const X=[], ch=(a,b,ya,yb2,x)=>quad(X,[0,ya,a,0,-1,0],[x,ya,a,0,-1,0],[x,yb2,b,0,-1,0],[0,yb2,b,0,-1,0]), xi=WT-J.pneu-.13, y0=K[0][1]+.03, y1=K[nK-1][1]+.03, w=W0*.93; ch(uNariz(y0)-.06,rf.u+rf.a,y0,y0,w*.9); ch(rf.u+rf.a,rf.u-rf.a,y0,ySill+.01,xi); ch(rf.u-rf.a,rt.u+rt.a,ySill+.01,ySill+.01,w); ch(rt.u+rt.a,rt.u-rt.a,ySill+.01,y1,xi); ch(rt.u-rt.a,uRabo(y1)+.05,y1,y1,w*.9); mT.tris(espelha(X),'#ffffff',null,()=>.03); }

  /* para-choques: a altura e o avanço vêm do desenho, a planta acompanha o nariz */
  const linhaY=(P,y)=>{ let a=9,b=-9; for(let i=0,j=P.length-1;i<P.length;j=i++){ const p=P[i],q=P[j]; if((p[1]>y)!==(q[1]>y)){ const x=(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0]; a=Math.min(a,x); b=Math.max(b,x); } } return a<8?[a,b]:null; };
  const linhaU=(P,u)=>{ let a=9,b=-9; for(let i=0,j=P.length-1;i<P.length;j=i++){ const p=P[i],q=P[j]; if((p[0]>u)!==(q[0]>u)){ const y=(q[1]-p[1])*(u-p[0])/(q[0]-p[0])+p[1]; a=Math.min(a,y); b=Math.max(b,y); } } return a<8?[a,b]:null; };
  const pch={}; const plRp=J.Rpc||0;
  const paraChoque=(P,fr,onde)=>{ const b=caixa2(P), s=fr?1:-1, nl=simp?2:3, Rp=(fr?(J.Rpc||J.Rf):(J.Rpt||J.Rr))+.02, ne=fr?J.nf:J.nr, borda=y=>fr?uNariz(y):uRabo(y); const lin3=[]; for(let i=0;i<=nl;i++){ const f=[.02,.3,.7,.98], y=b.y0+b.h*(nl===3?f[i]:[.02,.5,.98][i]), h=linhaY(P,y)||[b.u0,b.u1]; lin3.push({y,pt:fr?h[1]:h[0],fim:fr?h[0]:h[1]}); }
    const qs=simp?[0,.75,1]:[0,.45,.75,.92,1], ptm=lin3[nl>>1].pt, wp=WT+(J.pcl==null?.015:J.pcl), G=lin3.map(l=>{ const z0=l.pt, c=[]; for(const q of qs){ const la=1-Math.pow(Math.max(0,1-Math.pow(q,ne)),1/ne); c.push([q*wp,l.y,z0-s*Rp*la]); } const zf=l.fim; const o=[]; for(let i=0;i<c.length;i++){ if((c[i][2]-zf)*s<.004&&i){ const a=c[i-1],t=(a[2]-zf)/((a[2]-c[i][2])||1e-6); if(t>0&&t<=1) o.push([mix(a[0],c[i][0],t),l.y,zf]); else o.push([a[0],l.y,a[2]]); while(o.length<c.length+1) o.push(o[o.length-1].slice()); return o; } o.push(c[i]); } o.push([wp,l.y,zf]); return o; });
    const X=[], m=G[0].length, ctr=G.map(g=>g.map((p,j)=>{ const a=g[Math.max(0,j-1)],q=g[Math.min(m-1,j+1)], d=[q[0]-a[0],q[2]-a[2]], l=Math.hypot(d[0],d[1])||1; return j===0?[0,s]:[-d[1]/l*s,d[0]/l*s].map((v,k)=>k===0?Math.abs(v):v*1); }));
    const vert=(i,j)=>{ const p=G[i][j], n=ctr[i][j], f=(i/(nl)-.5)*2, ny=f*Math.abs(f)*.85, k=Math.sqrt(1-ny*ny*.6); return [p[0],p[1],p[2],n[0]*k,ny,n[1]*k]; };
    for(let i=1;i<=nl;i++) for(let j=1;j<m;j++) quad(X,vert(i-1,j-1),vert(i-1,j),vert(i,j),vert(i,j-1));
    /* fecha em cima, embaixo e na ponta */
    for(const [i,ny] of [[0,-1],[nl,1]]) for(let j=1;j<m;j++){ const a=G[i][j-1],q=G[i][j], dn=(p,k)=>[Math.max(0,p[0]-(k===0?0:.1)),p[1],p[2]-s*(k>2?.02:.12),0,ny,0]; quad(X,[a[0],a[1],a[2],0,ny,0],[q[0],q[1],q[2],0,ny,0],dn(q,j),dn(a,j-1)); }
    for(let i=1;i<=nl;i++){ const a=G[i-1][m-1],q=G[i][m-1]; quad(X,[a[0],a[1],a[2],0,0,-s],[q[0],q[1],q[2],0,0,-s],[q[0]-.08,q[1],q[2],0,0,-s],[a[0]-.08,a[1],a[2],0,0,-s]); }
    const k=fr?'f':'t'; if(!pch[k]||pch[k].h<b.h) pch[k]={y0:b.y0,y1:b.y1,h:b.h,y:b.y,pt:ptm}; return X; };
  /* chapa solta: polígono do perfil com espessura entre x0 e x1 */
  const chapa=(P,x0,x1,dentroTb)=>{ const q=enxuga(P,.005), s=area(q)>0?1:-1, X=[], F=T.ShapeUtils.triangulateShape(q.map(p=>new V2(p[0],p[1])),[]); for(const f of F){ poe(X,...f.map(i=>[x1,q[i][1],q[i][0],1,0,0])); if(dentroTb) poe(X,...f.map(i=>[x0,q[i][1],q[i][0],-1,0,0])); } for(let i=0;i<q.length;i++){ const a=q[i],b=q[(i+1)%q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nu=(b[1]-a[1])/l*s,ny=-(b[0]-a[0])/l*s; if(l<1e-4) continue; const v=(p,x)=>[x,p[1],p[0],0,ny,nu]; quad(X,v(a,x0),v(b,x0),v(b,x1),v(a,x1)); } return X; };
  const limpaPonta=t=>{ const n=(t[0][5]+t[1][5]+t[2][5])/3, x=(t[0][0]+t[1][0]+t[2][0])/3; return Math.abs(n)<.72||x>W0*.74; };
  const adesivo=(P,d,tudo)=>recorta(casco,P,LADO,d,tudo?null:limpaPonta);
  const estufa=P=>{ /* alarga o que encosta na silhueta, para cobrir até o centro do teto e do capô */ const longe=p=>{ for(let i=0;i<c.length;i+=3) if(Math.abs(c[i][0]-p[0])<.04&&Math.abs(c[i][1]-p[1])<.04) return false; return true; }, q0=enxuga(P,.004), q=[], o=[]; q0.forEach((p,i)=>{ q.push(p); const b=q0[(i+1)%q0.length],l=Math.hypot(b[0]-p[0],b[1]-p[1]),n=Math.ceil(l/.14); if(!longe([(p[0]+b[0])/2,(p[1]+b[1])/2])) for(let k=1;k<n;k++) q.push([mix(p[0],b[0],k/n),mix(p[1],b[1],k/n)]); }); for(const p of q){ let m=9,k=0; for(let i=0;i<c.length;i+=2){ const d=Math.hypot(c[i][0]-p[0],c[i][1]-p[1]); if(d<m){ m=d; k=i; } } if(m<.025){ const a=c[Math.max(0,k-3)],b=c[Math.min(c.length-1,k+3)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; o.push([p[0]+(b[1]-a[1])/l*.05,p[1]-(b[0]-a[0])/l*.05]); } else o.push(p); } o.fechado=true; return o; };
  const altoEm=u=>{ let m=0; for(const p of c) if(Math.abs(p[0]-u)<.02) m=Math.max(m,p[1]); return m; };
  const veste=(lista,nome)=>{ formas(lista).forEach((P,i)=>{ const b=caixa2(P), forca=(J.peca||{})[nome+i], cr=nome==='cromo', cor=cr?CROMO:nome==='preto'?PRETO:null, asp=cr?E.cromo:E.preto, bota=X=>cor?par(X,cor,asp):mT.tris(espelha(X),'#ffffff',null,v=>mix(.75,1,suave(.2,.5,v[1])));
    if(forca==='nada'||(nome==='relevo'&&usados.has(i))) return; const fr=b.u>0;
    const saiF=b.u1-uNariz(b.y), saiT=uRabo(b.y)-b.u0, cobre=()=>{ let n=0,k=0; for(let x=.1;x<1;x+=.2) for(let y=.1;y<1;y+=.2){ const p=[mix(b.u0,b.u1,x),mix(b.y0,b.y1,y)]; if(dentro(P,p[0],p[1])){ k++; if(dentro(D,p[0],p[1])) n++; } } return k?n/k:1; }, cb=cobre();
    if(forca==='choque'||(!forca&&b.y<.78&&b.l>.16&&b.h>.035&&b.h<.5&&((fr&&saiF>.012&&b.u0>rf.u-.12)||(!fr&&saiT>.012&&b.u1<rt.u+.12&&(b.l>b.h*1.15||b.y1<.62))))) return bota(paraChoque(P,fr));
    if(!forca&&b.l<.1&&b.h>.12&&b.y<.75&&(saiF>.01||saiT>.01)){ const X=[],x=WT*.42; bloco(X,x-.025,x+.025,b.y0,b.y1,b.u0,b.u1); return bota(X); } // garras do para-choque
    if(forca==='estepe'||(!forca&&!fr&&cb<.45&&b.h>.35&&b.l<.36)){ estepe=b; return; }
    if(forca==='rack'||(!forca&&cb<.6&&b.y1>yTeto-.03&&b.l>.5)){ const xw=wT*.9; return bota(chapa(P,xw-.03,xw,true)); }
    if(forca==='aero'||(!forca&&!fr&&cb<.7&&b.y0>.75&&b.l>.12&&b.l<1&&b.y>altoEm(b.u)-.12)){ const x1=W0*.86; return bota(chapa(P,0,x1)); }
    if(Array.isArray(forca)) return bota(chapa(P,forca[0],forca[1],true)); // peça solta entre duas distâncias do centro, dos dois lados
    if(forca==='santo'){ const x1=W0*.72; return bota(chapa(P,x1-.06,x1,true)); }
    if(!forca&&b.l>.7&&b.y0<ySill+.03&&b.y<ySill+.12&&b.u1<rf.u&&b.u0>rt.u){ const x1=J.estribo?WT-.03:Wb(0,Math.max(ySill+.03,b.y1-.02))+.006; return bota(chapa(P,x1-.16,x1)); }
    if(cr&&b.l<.2&&b.h<.065){ const h=R.bate(0,b.u,b.y); if(!h) return; const X=[]; bloco(X,-b.l/2,b.l/2,-b.h/2,b.h/2,0,.024,'t'); return bota(move(X,base(h,[h[3],h[4],h[5]]))); }
    if(nome==='relevo'&&b.l<.32&&b.h<.3&&b.y>yCint(b.u)-.12&&fr){ espelhoP=b; return; }
    const h=nome==='relevo'?.02:cr?.007:.0035, X=adesivo(forca==='topo'?estufa(P):P,h,nome==='preto'||forca==='topo'); if(nome==='relevo'){ const q=enxuga(P,.006,.1), s=area(q)>0?1:-1; for(let i=0;i<q.length;i++){ const a=q[i],e=q[(i+1)%q.length],va=R.bate(0,a[0]-(e[1]-a[1])*0,a[1]),ve=R.bate(0,e[0],e[1]); if(va&&ve&&Math.abs(va[0]-ve[0])<.08){ const l=Math.hypot(e[0]-a[0],e[1]-a[1])||1,n=[0,-(e[0]-a[0])/l*s,(e[1]-a[1])/l*s], w=(v,d)=>[v[0]+d,v[1],v[2],n[0],n[1],n[2]]; quad(X,w(va,0),w(ve,0),w(ve,h),w(va,h)); } } }
    bota(X); }); };
  let estepe=null, espelhoP=null;
  if(!simp||1){ veste(A.preto,'preto'); veste(A.relevo,'relevo'); veste(A.cromo,'cromo'); }

  /* frestas, frisos e maçanetas */
  const traco=(P,larg,d,alto,X,cond)=>{ let seg=[]; const q=enxuga(P,.004,.11), solta=()=>{ if(seg.length>1) fita(X,seg,larg,d,alto); seg=[]; }; if(P.fechado) q.push(q[0]); for(const p of q){ const h=R.bate(0,p[0],p[1]); if(!h||(cond&&!cond(h))||h[3]<.12){ solta(); continue; } if(seg.length&&Math.abs(h[0]-seg[seg.length-1][0])>.09) solta(); seg.push(h); } solta(); return X; };
  if(!simp){ const X=[], mac=[]; formas(A.linhas).forEach(P=>{ const b=caixa2(P); if(P.fechado&&b.l<.2&&b.h<.07){ mac.push(b); return; } traco(P,.011,.0028,0,X); }); mT.tris(espelha(X),'#ffffff',null,()=>.2);
    for(const b of mac){ const h=R.bate(0,b.u,b.y); if(!h) continue; const Z=[]; bloco(Z,-b.l/2,b.l/2,-b.h/2,b.h/2,0,.022,'t'); mT.tris(espelha(move(Z,base(h,[h[3],h[4],h[5]]))),'#ffffff',null,v=>.92); }
    const Fr=[]; formas(A.friso).forEach(P=>traco(P,.021,.002,.006,Fr)); par(Fr,CROMO,E.cromo);
    /* borracha em volta dos vidros */
    const Bo=[]; for(const v of JAN){ const q=v.concat([v[0]]).map(p=>lateral(Wc,p[0],p[1])); fita(Bo,q,.022,.0025); } const corre=(a,b,qp)=>{ const p=[], n=5; for(let i=0;i<=n;i++) p.push(cabine.v(a,qp*i/n)); for(let i=1;i<=3;i++) p.push(cabine.v(mix(a,b,i/3),qp)); for(let i=1;i<=n;i++) p.push(cabine.v(b,qp*(1-i/n))); return p; }; fita(Bo,corre(s0,s1,J.pil),.026,.003); if(!J.semVt) fita(Bo,corre(s2,s3,J.pvt),.026,.003); const cromado=J.vCromo; par(Bo,cromado?CROMO:'#141618',cromado?E.cromo:E.preto);
    /* recortes do capô e da tampa */
    const Cp=[], rs=(p)=>{ const o=[]; for(let i=1;i<p.length;i++){ const a=p[i-1],b=p[i],n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0])/14,Math.abs(b[1]-a[1])/.2))); for(let k=i===1?0:1;k<=n;k++) o.push(corpo.v(mix(a[0],b[0],k/n),mix(a[1],b[1],k/n))); } return o; };
    if(J.capoQ!==0&&sA-sF>30){ const q=J.capoQ||.8, a=sF+(J.capoI==null?5:J.capoI), b=sA-3; fita(Cp,rs([[a,0],[a,q],[b,q*.97]]),.012,.0035); }
    if(J.tampa!==0&&!cac){ const q=J.tampaQ||.8, a=sB+(J.tampaI==null?6:J.tampaI), e=J.tampaF?mix(sR,nK,J.tampaF):mix(sR,nK,.42); fita(Cp,rs([[a,0],[a,q],[sR,q],[e,q*.98],[e,0]]),.012,.0035); }
    mT.tris(espelha(Cp),'#ffffff',null,()=>.22); }

  /* ---- luzes e grade ---- */
  const PF=formas(A.farol), PL=formas(A.lanterna), bF=PF.length?caixa2(PF[0]):{y0:FR.y-.08,y1:FR.y+.08,y:FR.y,h:.16,u0:uN-.1,u1:uN}, bL=PL.length?PL.map(caixa2).reduce((a,b)=>({y0:Math.min(a.y0,b.y0),y1:Math.max(a.y1,b.y1),u0:Math.min(a.u0,b.u0),u1:Math.max(a.u1,b.u1)})):{y0:.6,y1:.8,u0:uRb,u1:uRb+.1}; bL.y=(bL.y0+bL.y1)/2; bL.h=bL.y1-bL.y0;
  /* até onde a face ainda olha para a frente (ou para trás) nessa altura */
  const faceMax=(fr,y,lm)=>{ let m=.3; for(let x=.3;x<WT;x+=.02){ const h=pega3(fr,x,y); if(h&&Math.abs(h[5])>lm) m=x; } return m; };
  /* lente que abraça o canto: leque de raios na horizontal */
  const abraca=(P,xi,fr,d,inteira,nk)=>{ nk=simp||!nk?3:nk; const b=caixa2(P), s=fr?1:-1, uFim=(fr?b.u0:b.u1)+s*.004, uPt=pontaR(fr,b.y), nc=simp?4:20, prof=Math.max(.02,(uPt-uFim)*s), lx=WT-xi, tot=lx+prof, col=[]; let xm=b.u, hm=0; for(let i=1;i<20;i++){ const u=mix(b.u0,b.u1,i/20), l=linhaU(P,u); if(l&&l[1]-l[0]>hm+.002){ hm=l[1]-l[0]; xm=u; } }
    for(let j=0;j<=nc;j++){ const t=j/nc*tot, tx=t<lx?xi+t:WT, tz=t<lx?uPt:uPt-s*(t-lx), dx=tx-xi, dz=(tz-uFim)||s*.001, l=Math.hypot(dx,dz)||1, m=R.leque(xi,b.y,uFim-s*.0,dx/l,dz/l); if(!m) continue; let u=m[2]; if((u-xm)*s>0) u=xm; u=lim(u,b.u0+.004,b.u1-.004); let sec=linhaU(P,u)||[b.y0,b.y1]; if(inteira) sec=[Math.min(sec[0],b.y0),Math.max(sec[1],b.y1)]; const cx=[]; for(let k=0;k<=nk;k++){ const y=mix(sec[0],sec[1],k/nk); cx.push(R.leque(xi,y,uFim,dx/l,dz/l)); } for(let k=nk-1;k>=0;k--) if(!cx[k]) cx[k]=cx[k+1]; for(let k=1;k<=nk;k++) if(!cx[k]) cx[k]=cx[k-1]; if(cx[0]) col.push(cx); }
    const X=[]; for(let j=1;j<col.length;j++) for(let k=1;k<=nk;k++) quad(X,...[col[j-1][k-1],col[j][k-1],col[j][k],col[j-1][k]].map(v=>sobe(v,d))); const bo=col.length>1?col.map(q=>q[0]).concat(col[col.length-1].slice(1),col.slice(0,-1).reverse().map(q=>q[nk]),col[0].slice(0,nk).reverse()):[]; return {X,bo,col}; };
  const discoLuz=(fr,x,y,r,o)=>{ const h=pega3(fr,x,y); if(!h) return; const s=fr?1:-1, n=nrm([h[3]*.45,h[4]*.45+(o.ny||0),h[5]*.45+s*.9]), sg=simp?6:12, m=base([h[0]-n[0]*(o.fundo||.02),h[1]-n[1]*(o.fundo||.02),h[2]-n[2]*(o.fundo||.02)],n), f=o.fundo||.02; const X=gira(simp?[[r*1.15,0],[r*1.15,f+.02]]:[[r*1.18,-.03],[r*1.16,f+.022],[r,f+.02]],sg); par(move(X,m),o.aro||CROMO,o.aroE||E.cromo); par(move(gira(simp?[[r,f+.02],[0,f+.045]]:[[r,f+.02],[r*.6,f+.043],[0,f+.05]],sg),m),o.cor,o.asp); };
  const pontaR=(fr,y)=>{ let m=fr?-9:9; for(let x=.02;x<WT;x+=.05){ const h=pega3(fr,x,y); if(h) m=fr?Math.max(m,h[2]):Math.min(m,h[2]); } return Math.abs(m)<9?m:fr?uNariz(y):uRabo(y); };
  const lenteC='#eef0ea';
  /* grade */
  const gL=FR.gradeL*WT, gy=J.gy?[Y(J.gy[1]),Y(J.gy[0])]:[bF.y0+.005,Math.min(bF.y1-.005,K[sF][1]-.03)], gfim=Math.min(gL,faceMax(true,(gy[0]+gy[1])/2,.5));
  const placaF=(xs,ys2,fr,d,X)=>{ const G=xs.map(x=>ys2.map(y=>{ const h=pega3(fr,x,y); return h&&sobe(h,d); })); for(let i=1;i<xs.length;i++) for(let j=1;j<ys2.length;j++){ const q=[G[i-1][j-1],G[i][j-1],G[i][j],G[i-1][j]]; if(q.every(Boolean)) quad(X,...q); } return X; };
  const seqq=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n)), barraF=(x0,x1,y,l,d,X,alto)=>{ const p=seqq(x0,x1,simp?2:5).map(x=>nF(x,y)).filter(Boolean); fita(X,p,l,d,alto); return X; };
  if(FR.grade!=='nenhuma'&&gfim>.08&&!J.gradePropria){ const nb2=simp?0:J.barras||Math.max(3,Math.round((gy[1]-gy[0])/.032)); if(FR.grade==='fendas'){ const n=FR.fendas||7, p=2*gfim/n, X=[]; for(let k=(n%2)?0:.5;k<n/2;k++) placaF(seqq(Math.max(0,k*p-p*.3),k*p+p*.3,1),seqq(gy[0],gy[1],simp?1:3),true,.005,X); par(X,'#111214',E.preto); }
    else if(FR.grade==='pintada'){ const X=[]; for(let i=0;i<(simp?1:3);i++) placaF(seqq(0,gfim,4),seqq(mix(gy[0],gy[1],.12+i*.3),mix(gy[0],gy[1],.27+i*.3),1),true,.004,X); par(X,'#111214',E.preto); }
    else { const cg=FR.grade==='cromada'; par(placaF(seqq(0,gfim,simp?2:5),seqq(gy[0],gy[1],2),true,.004,[]),'#111214',E.preto); const X=[]; for(let i=1;i<nb2;i++) barraF(0,gfim*.99,mix(gy[0],gy[1],i/nb2),cg?.011:.009,.009,X); par(X,cg?CROMO:'#3a3e42',cg?E.cromo:E.preto); if(!simp){ const Z=[]; for(const y of gy) barraF(0,gfim,y,cg?.02:.012,.008,Z); fita(Z,seqq(gy[0],gy[1],2).map(y=>nF(gfim,y)).filter(Boolean),cg?.02:.012,.008); par(Z,cg?CROMO:'#26292c',cg?E.cromo:E.preto); } } }
  /* faróis */
  if(FR.farol==='redondo'){ const r=lim(J.rFarol||bF.h/2*.9,.055,.1), y=J.yFarol?Y(J.yFarol):bF.y, xM=J.xFarol||faceMax(true,y,J.faceF||.6), k=FR.n===2; if(k){ const r2=Math.min(r,.075); discoLuz(true,xM-r2*1.2,y,r2,{cor:lenteC,asp:E.lente,fundo:J.fundoF||.02}); discoLuz(true,xM-r2*3.65,y,r2,{cor:lenteC,asp:E.lente,fundo:J.fundoF||.02}); } else discoLuz(true,xM-r*1.1,y,r,{cor:lenteC,asp:E.lente,fundo:J.fundoF||.03,ny:J.nyF||0}); }
  else if(PF.length){ const ret=FR.farol==='retangular', xi=Math.max(gfim+.015,WT-(J.lFarol||(ret?.36:.46))), a=abraca(PF[0],xi,true,.009,ret,10); par(a.X,ret?'#d6dee2':'#8f9ca5',ret?E.lente:[.35,.1,.55]); /* farol moderno: fundo escuro e dois copos lá dentro */ if(!ret&&!simp){ const r=lim(bF.h*.3,.03,.07), y=bF.y-bF.h*.02; let n=0; for(const d of [1.6,3.9,6.2]){ const x=xi+r*d; if(x+r*1.2>WT-.05||n>=2) break; n++; discoLuz(true,x,y,r,{cor:'#f1f5f6',asp:E.lente,fundo:.012,aro:'#c4ccd1'}); } } if(!simp&&a.bo.length>2){ const b=[]; fita(b,a.bo.concat([a.bo[0]]),.016,.008); par(b,J.aroF||(FR.grade==='cromada'&&ret?CROMO:'#1c1f22'),J.aroF||(FR.grade==='cromada'&&ret)?E.cromo:E.preto);
      if(!ret&&a.col.length>4) for(const j of [1,4]){ const q=a.col[j], v=meio(q[1],q[2],.5), rr=Math.min(.05,(q[3][1]-q[0][1])*.34), n=nrm([v[3],v[4],v[5]]); par(move(gira([[rr*1.25,.007],[rr,.012],[0,.02]],10),base(v,n)),'#ffffff',E.lente); }
      if(ret){ const q=[]; const G=a.col; for(const f of (J.nFarol===2||FR.n===2)?[.5]:[]) { const j=Math.floor((G.length-1)*f); q.push(fita([],G[j],.014,.01)); } q.forEach(x=>par(x,'#1c1f22',E.preto)); } } }
  if(J.farol2) PF.slice(1).forEach(P=>par(abraca(P,WT-(J.lFarol2||J.lFarol||.4),true,.009,false,6).X,'#dfe5e6',E.lente));
  /* pisca em cima do para-lama no Fusca, embaixo do farol na Variant */ if(id==='fusca'){ const q=J.xFarol||WT-.16; par(move(gira([[.034,-.02],[.034,.008],[.024,.026],[0,.034]],simp?6:10),base([q,Y(96.5),U(107)],[0,.93,.37])),'#ef8a1d',E.lanterna); } if(id==='variant') discoLuz(true,WT-.2,Y(130),.03,{cor:'#ef8a1d',asp:E.lanterna,fundo:.014});
  formas(A.pisca).forEach(P=>{ const b=caixa2(P); if(!A.farol) return; /* só na lateral: o que está virado para cima pintava o capô de lado a lado */ const X=recorta(casco,P,LADO,.006,t=>limpaPonta(t)&&((t[0][4]+t[1][4]+t[2][4])/3<.62||(t[0][0]+t[1][0]+t[2][0])/3>W0*.86)); par(X,'#ef8a1d',E.lanterna); });
  /* lanternas */
  if(J.gota){ const [x,y,rx,ry]=J.gota, h=nT(x,Y(y)); if(h){ const n=nrm([h[3],h[4]*.6,h[5]]), X=gira([[1.12,-.01],[1.1,.022],[1,.026]],simp?6:12), Z=gira([[1,.024],[.6,.046],[0,.052]],simp?6:12), m=base(h,n).multiply(new T.Matrix4().makeScale(rx,ry,1)); par(move(X,m),CROMO,E.cromo); par(move(Z,m),'#c4202a',E.lanterna); } }
  else if(TR.lanterna==='redonda'){ const n=TR.n||1, r=J.rLant||lim(bL.h/2,.045,.066), y=bL.y, xM=J.xLant||faceMax(false,y,.6); for(let i=0;i<n;i++) discoLuz(false,xM-r*(1.35+i*2.5),y,r,{cor:'#c4202a',asp:E.lanterna}); }
  else { const hz=TR.lanterna==='horizontal', n=TR.n||1; const l0=J.lLant||(hz?WT*.52:.15), feita=PL.length?PL:[]; let xi=WT-l0; if(hz&&n>1&&!simp){ const v=J.vaoLant||.02; const a=PL.reduce((m,p)=>caixa2(p).h>caixa2(m).h?p:m,PL[0]); const pedaco=(l0-v*(n-1))/n; for(let i=0;i<n;i++){ const x1=WT-(i)*(pedaco+v), x0=x1-pedaco; if(i===0) par(abraca(a,x0,false,.006,true).X,'#c4202a',E.lanterna); else par(placaF(seqq(x0,x1,2),seqq(bL.y0,bL.y1,1),false,.006,[]),'#c4202a',E.lanterna); } }
    else if(!hz&&n>1&&!simp){ for(let i=0;i<n;i++){ const x1=WT*.93-i*.085; par(placaF(seqq(x1-.06,x1,1),seqq(bL.y0,bL.y1,2),false,.012,[]),'#c4202a',E.lanterna); } PL.forEach(P=>par(adesivo(P,.006),'#c4202a',E.lanterna)); }
    else PL.forEach(P=>{ /* tampa muito curva fura a lanterna: aj.saiLant afasta */ const sl=J.saiLant||0, a=abraca(P,xi,false,.007+sl,false); par(a.X,'#c4202a',E.lanterna); if(!simp&&a.bo.length>2){ const b=[]; fita(b,a.bo.concat([a.bo[0]]),.012+sl,.008); par(b,'#2a0c0e',E.preto); const G=a.col; if(G.length>5){ /* pisca âmbar e ré */ const Z=[]; const j=Math.min(G.length-2,hz?3:2); if(hz){ quad(Z,...[G[0][1],G[1][1],G[1][2],G[0][2]].map(v=>sobe(v,.011+sl))); par(Z,'#e9ebea',E.lente); const Z2=[]; for(let q=j;q<j+2&&q<G.length-1;q++) quad(Z2,...[G[q][2],G[q+1][2],G[q+1][3],G[q][3]].map(v=>sobe(v,.011+sl))); par(Z2,'#ef8a1d',E.lanterna); } else { for(let q=0;q<G.length-1;q++) quad(Z,...[G[q][0],G[q+1][0],G[q+1][1],G[q][1]].map(v=>sobe(v,.011+sl))); par(Z,'#ef8a1d',E.lanterna); } } } }); }

  /* espelhos, limpadores, volante e bancos */
  if(!simp&&!J.semEsp){ const jb=bv[0], u=espelhoP?espelhoP.u:jb.u1-.12-(jb.u1-jb.u)*.25, y=espelhoP?espelhoP.y:yCint(jb.u1)+.1, xb=Wc(u,y), X=[], h=espelhoP?.115:.1, l=espelhoP?.2:.14, x0=xb+.05; bloco(X,x0,x0+l,y-h/2,y+h/2,u-.035,u+.035); X.forEach(t=>t.forEach(v=>{ if(v[2]>u&&v[0]>x0+.02) v[2]-=.03; if(v[0]>x0+.05&&v[1]>y) v[1]-=.012; })); const br=[]; bloco(br,xb-.03,x0+.03,y-h/2-.015,y-h/2+.02,u-.02,u+.02); const esp=[]; quad(esp,...[[x0+.012,y-h/2+.012],[x0+l-.012,y-h/2+.012],[x0+l-.012,y+h/2-.018],[x0+.012,y+h/2-.012]].map(p=>[p[0],p[1],u-.0365,0,0,-1]));
    const cl=J.epoca<80, bota=(L2,cor,asp)=>cl&&!J.espDois?det(L2,cor,asp):par(L2,cor,asp); if(espelhoP) mT.tris(espelha(X),'#ffffff'); else bota(X,cl?CROMO:PRETO,cl?E.cromo:E.preto); bota(br,cl?CROMO:PRETO,cl?E.cromo:E.preto); bota(esp,'#9fb4bf',E.cromo);
    const Li=[]; for(const [a,b] of (J.limp||[[.05,.55],[-.62,-.12]])){ const p=[]; for(let i=0;i<=3;i++){ const x=mix(a,b,i/3), v=cabine.v(mix(s0+2,s0+9,Math.sin(i/3*PI*.5)),Math.abs(x)); p.push(x<0?vira(v):v); } fita(Li,p,.012,.012); } det(Li,'#121314',E.preto); }
  if(!simp&&!J.aberto){ const X=[], yb=yCint(0)-.02, yf=ySill+.12, uD=uA-.1, uT=J.fimInt?U(J.fimInt):Math.max(uB+.15,uB>0?uB:uB), xi=Math.min(wCab(uD),wCab(uT))-.06, yb0=yCint(uD)-.05, yb1=yCint(uT)-.05; const v=(x,y,z,n)=>[x,y,z,n[0],n[1],n[2]];
    quad(X,v(0,yf,uD,[0,1,0]),v(xi,yf,uD,[0,1,0]),v(xi,yf,uT,[0,1,0]),v(0,yf,uT,[0,1,0])); quad(X,v(xi,yf,uD,[-1,0,0]),v(xi,yb0,uD,[-1,0,0]),v(xi,yb1,uT,[-1,0,0]),v(xi,yf,uT,[-1,0,0])); quad(X,v(0,yf,uT,[0,0,1]),v(xi,yf,uT,[0,0,1]),v(xi,yb1,uT,[0,0,1]),v(0,yb1,uT,[0,0,1])); quad(X,v(0,yf,uD-.02,[0,0,-1]),v(xi,yf,uD-.02,[0,0,-1]),v(xi,yb0,uD-.02,[0,0,-1]),v(0,yb0,uD-.02,[0,0,-1])); par(X,'#1c1b1a',E.fosco);
    /* forro escuro: a cabine vista por dentro */ const Sg=escolhe(kc,.03,[s0,s1,s2,s3],.9), Lg=cabine.pele(Sg,[0,.45,...new Set([Math.min(J.pil,J.pvt),Math.max(J.pil,J.pvt)]),1],vao).concat(malha2(laC.filter((_,i)=>i%2===0||i>=Ic.length),JAN.map(v=>enxuga(Object.assign(v.slice(),{fechado:true}),.012)),Wc)); const Fo=Lg.map(t=>t.map(p=>[p[0]*.985,p[1]-.012,p[2],-p[3],-p[4],-p[5]])); par(Fo.map(t=>[t[0],t[2],t[1]]),J.epoca<80?'#4a443b':'#2f3235',E.fosco);
    const Pa=[], yp=yb0+.05; bloco(Pa,0,xi,yp-.18,yp,uD-.32,uD-.04,'bfe'); par(Pa,'#1a1a1b',E.preto);
    const corB=J.banco||(J.epoca<80?'#2b2622':'#33373b'), us=J.uBanco?U(J.uBanco):bv[bv.length>1&&bv[0].l<.35?1:0].u0+.12, alt2=Math.min(yTeto-.3,yb+.2), B=[]; const banco=(x0,x1,u,cab2)=>{ bloco(B,x0,x1,yf+.1,yf+.24,u,u+.48,'b'); const e=[]; bloco(e,x0,x1,0,alt2-yf-.18,-.06,.06,'b'); B.push(...move(e,new T.Matrix4().makeTranslation(0,yf+.18,u).multiply(new T.Matrix4().makeRotationX(-.22)))); if(cab2){ const m=(x0+x1)/2, d=-.22*(alt2-yf-.1); bloco(B,m-.12,m+.12,alt2+.0,alt2+.15,u+d-.05,u+d+.05,'b'); } }; banco(.1,xi*.78,us,J.epoca>=80); if(uA-uB>1.75&&us-uT>.75) banco(0,xi*.85,Math.max(uT+.22,us-.95),false); par(B,corB,E.fosco);
    /* volante do lado esquerdo do carro (+X) */ const Vo=gira([[.175,-.012],[.19,0],[.175,.012],[.16,0],[.175,-.012]].slice(0,4),14); const Vr=[]; bloco(Vr,-.17,.17,-.015,.015,-.006,.006,'cb'); const mv=base([xi*.46,yb0+.09,uD-.44],[0,.42,-.9]); det(move(Vo.concat(Vr),mv),'#0f0f10',E.preto); }
  if(estepe){ const r=estepe.h/2, t=estepe.l, X=gira([[r*.7,t/2],[0,t/2]],14), Z=gira([[r*.98,-t/2],[r,t*.32],[r*.92,t/2],[r*.66,t/2],[r*.6,t*.3],[0,t*.3]],16), m=base([0,estepe.y,estepe.u],[0,0,-1]); det(move(Z,m),J.capaEst||BORR,E.borr); }
  /* onde vão as placas */
  const lugar=fr=>{ const p=pch[fr?'f':'t'], s=fr?1:-1; let y=J[fr?'yPlF':'yPlT']; y=y?Y(y):fr?(p?Math.max(p.y,.4):.42):(p&&K[sR][1]-p.y1>.2?mix(p.y1,K[sR][1],J.epoca<80?.5:.45):p?p.y:.62); const h=pega3(fr,.05,y), h2=pega3(fr,.05,y+.06), h3=pega3(fr,.05,y-.06); let z=h?h[2]*s:(fr?uN:-uRb); if(p&&y+.065>p.y0&&y-.065<p.y1) z=Math.max(z,p.pt*s+.004); let n=h&&h2&&h3?nrm([0,-(h2[2]*s-h3[2]*s),.12]):[0,0,1]; if(p&&y>p.y0-.03&&y<p.y1+.03) n=[0,0,1]; return {p:[0,y,(z+.012)*s],n:[0,n[1],n[2]*s]}; };
  const placas=[lugar(true),lugar(false)];
  /* escapamento */
  if(!simp&&J.escape!==0){ const u=uRabo(K[nK-1][1]+.05), X=move(gira([[.026,0],[.026,.22],[.02,.22],[.02,.1],[0,.1]],8),base([W0*(J.escX||.5),K[nK-1][1]-.03,u+.17],[0,-.05,-1])); det(X,'#9ba1a5',[.8,.4,0]); }
  /* regiões guardadas para a segunda cor e as faixas */
  const topoAte=1, duasT=_arr(A.duas).length?formas(A.duas).flatMap(P=>recorta(casco,estufa(P),LADO,.0022,null)):[], faixasT=_arr(A.faixas).length||J.capo?formas(A.faixas).flatMap(P=>recorta(casco,estufa(P),LADO,.004,limpaPonta)):[];
  if(J.capo==='ss'){ const fx=(x0,x1,a,b)=>{ const S2=escolhe(K.slice(a,b+1),.0045,[],.3).map(i=>i+a), X=[]; for(let i=1;i<S2.length;i++) quad(X,...[[S2[i-1],x0],[S2[i],x0],[S2[i],x1],[S2[i-1],x1]].map(p=>{ const r=corpo.v(p[0],p[1]); return sobe(r,.006); })); return X; }; for(const [a,b] of [[sF+2,sA-4],[sB+8,sR-2]]) faixasT.push(...fx(.2,.42,a,b),...fx(.46,.49,a,b)); }

  const alt=yTeto;
  return { placas,s0,s1,duasT,faixasT,bf,bt,A,J,FR,TR,mT,mD,mV,casco,lata,LC,R,larg,WT,W0,rf,rt,K,sF,sR,sA,sB,uN,uRb,yTeto,ySill,corpo,cabine,c };
}

/* ---------- 7. materiais ---------- */
/* a poeira e a lama sobem do chão para cima no próprio material; a noite acende só o que tem luz no aspecto */
const POEIRA='varying float vAlt; uniform float uSujo;';
const sujeira='#include <color_fragment>\n{ float k=uSujo*(.25+.75*smoothstep(1.15,.25,vAlt)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.205,.135,.07),k*.72); }';
const CLARO='#include <lights_fragment_maps>\n#if defined(USE_ENVMAP)&&defined(RE_IndirectDiffuse)\niblIrradiance*=.9;\n#endif';
const _tin={}, _det={}, _vid={};
function tinta(cor,brilho,sujo,metal){ const b=Math.round(lim(brilho,0,1)*12)/12, s=Math.round(sujo*6)/6, k=cor+'|'+b+'|'+s+'|'+(metal||0); if(_tin[k]) return _tin[k];
  /* verniz por cima da tinta: a cor fica fosca embaixo e o brilho vem da camada de fora; lataria maltratada perde o verniz */ const vz=lim((b-.28)/.5,0,1), m=new T.MeshPhysicalMaterial({color:cor,vertexColors:true,roughness:mix(.95,.42,Math.pow(b,.8)),metalness:(metal||0)*b*.8,envMapIntensity:mix(.75,1.05,b),clearcoat:vz,clearcoatRoughness:mix(.4,.035,b),shadowSide:T.DoubleSide}); m.onBeforeCompile=h=>{ h.uniforms.uSujo={value:s}; h.vertexShader='varying float vAlt;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAlt=position.y;'); h.fragmentShader=POEIRA+'\n'+h.fragmentShader.replace('#include <color_fragment>',sujeira).replace('#include <lights_fragment_maps>',CLARO).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,uSujo*smoothstep(1.3,.2,vAlt));'); }; m.customProgramCacheKey=()=>'carroTinta'; return _tin[k]=m; }
function detalhe(sujo,ruim,luz){ const s=Math.round((sujo||0)*6)/6, k=s+'|'+(ruim?1:0)+'|'+(luz?1:0); if(_det[k]) return _det[k];
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,side:T.DoubleSide}); m.onBeforeCompile=h=>{ h.uniforms.uSujo={value:s}; h.uniforms.uRuim={value:ruim?1:0}; h.uniforms.uNoite={get value(){ return luz?matLuz().emissiveIntensity:0; },set value(v){}}; h.vertexShader='attribute vec3 esp; varying vec3 vEsp; varying float vAlt;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAlt=position.y; vEsp=esp;');
    h.fragmentShader='varying vec3 vEsp; uniform float uRuim; uniform float uNoite;'+POEIRA+'\n'+h.fragmentShader.replace('#include <lights_fragment_maps>',CLARO).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.16,.075),uRuim*vEsp.x*.55);\n'+sujeira.replace('#include <color_fragment>','').replace('uSujo*(','uSujo*(1.-vEsp.z*.6)*(')).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(vEsp.y,.8,max(uRuim*vEsp.x*.7,uSujo*.7*smoothstep(1.3,.2,vAlt)));').replace('#include <metalnessmap_fragment>','float metalnessFactor=vEsp.x*(1.-uRuim*.55);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vEsp.z*uNoite*5.5;'); }; m.customProgramCacheKey=()=>'carroDetalhe'; return _det[k]=m; }
function vidro(sujo){ const s=Math.round((sujo||0)*4)/4; return _vid[s]||(_vid[s]=new T.MeshStandardMaterial({color:mistura('#17262f','#6b5a42',s*.7),roughness:mix(.04,.6,s),metalness:.1,envMapIntensity:mix(1.5,.5,s),transparent:true,opacity:mix(.62,.8,s),depthWrite:false,side:T.DoubleSide})); }

/* ---------- 8. o carro ---------- */
const malha=(g,m,somb)=>{ const x=new T.Mesh(g,m); x.castShadow=!!somb; x.receiveShadow=true; return x; };
const _rod={};
function rodasDe(M,tipo,o,simp){ const A=M.A, k=[M.id,tipo,JSON.stringify(o),simp?1:0].join('|'); if(_rod[k]) return _rod[k]; const {rf,rt,J}=M, tw=J.pneu, seg=simp?8:16;
  const S=(r)=>feitioRoda(r,A.aro||.66,tw,tipo,Object.assign({leve:simp},o),seg), gx=s=>new T.Matrix4().makeRotationY(s*PI/2), uma=(r,sx)=>{ const m=new Malha(); for(const [L,c,a] of S(r)) m.tris(move(L,gx(sx)),c,a); return m; };
  const par=(r,b)=>{ const m=new Malha(); for(const [L,c,a] of S(r)) for(const s of [1,-1]) m.tris(move(L,new T.Matrix4().makeTranslation(s*b,0,0).multiply(gx(s))),c,a); return m; };
  const e=(simp?{f:par(rf.r,M.bf).geo(),t:par(rt.r,M.bt).geo()}:{fe:uma(rf.r,1).geo(),fd:uma(rf.r,-1).geo(),t:par(rt.r,M.bt).geo()}); return _rod[k]=e; }
function modelo(id,simp){ const k=id+(simp?'*':''); if(_mod[k]) return _mod[k]; const M=monta(id,simp); M.id=id; M.gT=M.mT.geo(); M.gD=M.mD.geo(); M.gV=M.mV.tri?M.mV.geo():null; M.bf=M.bf||M.WT-.03-M.J.pneu/2; M.bt=M.bt||M.WT-.03-M.J.pneu/2; return _mod[k]=M; }

/* letras da placa em sete traços */
const TRACOS={A:'abcefg',B:'cdefg',C:'adef',D:'bcdeg',E:'adefg',F:'aefg',G:'acdef',H:'bcefg',J:'bcde',L:'def',N:'abcef',O:'abcdef',P:'abefg',R:'abcefg',S:'acdfg',U:'bcdef',0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg'};
function placa(m,lug,txt,modo){ const w=.4,h=.13, B=base(lug.p,lug.n), X=[], q=(L,x0,x1,y0,y1,z)=>quad(L,[x0,y0,z,0,0,1],[x1,y0,z,0,0,1],[x1,y1,z,0,0,1],[x0,y1,z,0,0,1]); const [fu,ti,fx]=modo==='preta'?['#0d0e10','#d9dcde',null]:modo==='cinza'?['#b3b8ba','#17191b','#a7acaf']:['#eceeee','#15171a','#1f4aa8'];
  bloco(X,-w/2-.008,w/2+.008,-h/2-.008,h/2+.008,-.012,-.001,'t'); m.tris(move(X,B),modo==='preta'?'#2a2c2f':'#3a3d40',E.placa); const F=[]; q(F,-w/2,w/2,-h/2,h/2,.001); m.tris(move(F,B),fu,E.placa); if(fx){ const Z=[]; q(Z,-w/2,w/2,h/2-.026,h/2,.0025); m.tris(move(Z,B),fx,E.placa); }
  const T7=[], lw=.036, lh=.066, e=.0085, y0=-h/2+.012, n=txt.length, pas=(w-.03)/n; [...txt].forEach((c,i)=>{ const s=TRACOS[c]||'', x=-w/2+.015+pas*(i+.5)-lw/2, y1=y0+lh, ym=y0+lh/2; if(s.includes('a')) q(T7,x,x+lw,y1-e,y1,.004); if(s.includes('d')) q(T7,x,x+lw,y0,y0+e,.004); if(s.includes('g')) q(T7,x,x+lw,ym-e/2,ym+e/2,.004); const v=(a,b,k)=>{ if(s.includes(a)&&s.includes(b)) q(T7,k,k+e,y0,y1,.0035); else if(s.includes(a)) q(T7,k,k+e,ym,y1,.0035); else if(s.includes(b)) q(T7,k,k+e,y0,ym,.0035); }; v('b','c',x+lw-e); v('f','e',x); }); m.tris(move(T7,B),ti,E.placa); }

return function(id,o){ if(!ARTE[id]) id=Object.keys(ARTE)[0]; o=Object.assign({},o); const simp=!!o.simples, M=modelo(id,simp), A=M.A, g=new T.Group(); g.name='carro '+id; const corpo=new T.Group(); g.add(corpo);
  const mT=malha(M.gT,null,true), mD=malha(M.gD,null,false); corpo.add(mT,mD); let mV=null, mA=null, rodas=[], gA=null; if(M.gV){ mV=malha(M.gV,vidro(0),false); mV.renderOrder=2; corpo.add(mV); } if(!simp){ mA=malha(new T.BufferGeometry(),null,false); corpo.add(mA); }
  /* tudo o que muda de um carro para outro do mesmo modelo: segunda cor, faixas, placas, ferrugem, massa, amassados e trincas */
  function adesivos(e){ const m=new Malha(), rnd=_rng((o.semente||7)*7919+id.length*131), esp=[.12*e.br,mix(.95,.2,Math.pow(e.br,.8)),0], ao=v=>mix(.6,1,suave(.1,.55,v[1])), R=M.R, primer=o.fase==='primer';
    if(o.cor2&&!primer&&M.duasT.length) m.tris(espelha(M.duasT),mistura(o.cor2,'#a59c8e',e.gasto*.45),esp,ao);
    if(o.faixas&&!primer&&M.faixasT.length) m.tris(espelha(M.faixasT),o.faixas===true?'#16171a':o.faixas,[0,mix(.8,.35,e.br),0]);
    const letras='ABCDEFGHJLNOPRSU', s0=_rng((o.semente||7)*104729+id.charCodeAt(0)*977+id.length), L=()=>letras[Math.floor(s0()*letras.length)], N=()=>String(Math.floor(s0()*10)), modo=o.placa||'nova', txt=o.texto||(modo==='cinza'?L()+L()+L()+N()+N()+N()+N():L()+L()+L()+N()+(modo==='preta'?N():L())+N()+N()); M.placas.forEach(p=>placa(m,p,txt,modo));
    if(!primer){ /* mancha redonda irregular presa na lataria: raios de lado (0) ou de cima (1) */
      const mancha=(eixo,a,b,r,cores,sx)=>{ const cx=R.bate(eixo,a,b); if(!cx||(eixo===0&&cx[3]<.75)||(eixo===1&&cx[4]<.8)) return false; const n=8, K=[]; for(let i=0;i<n;i++){ const g=i/n*6.283, k=r*(.62+rnd()*.7); K.push([Math.cos(g)*k*1.3,Math.sin(g)*k]); } cores.forEach(([c,esc,asp,cresce],j)=>{ const X=[], pt=(p,t)=>{ for(;t>.2;t-=.2){ const h=R.bate(eixo,a+p[0]*esc*t,b+p[1]*esc*t); if(h&&Math.abs(h[eixo]-cx[eixo])<.06&&h[eixo===0?3:4]>.5) return h; } return cx; }; const P=K.map(p=>pt(p,1)).map(h=>sobe(h,.0045+j*.002)), c0=sobe(cx,.0045+j*.002); for(let i=0;i<n;i++) poe(X,c0,P[i],P[(i+1)%n]); m.tris(sx<0?X.map(t=>[vira(t[0]),vira(t[2]),vira(t[1])]):X,c,asp); }); return true; };
      const {rf,rt,ySill}=M, faixaU=()=>{ const w=rnd()<.5?rf:rt; return rnd()<.6?w.u+(rnd()-.5)*w.r*3.1:mix(rt.u,rf.u,rnd()); }, y0=ySill, y1=M.K[M.sA][1];
      const nf=Math.round(Math.max(0,(62-e.lata)/62)*15); for(const sx of [1,-1]) for(let i=0;i<nf;i++){ const r=.03+rnd()*(.035+(60-e.lata)*.001); let ok=false; for(let k=0;k<4&&!ok;k++){ const y=i%4===3?mix(y0,y1,.45+rnd()*.4):mix(y0,y1,.03+rnd()*.36); ok=mancha(0,faixaU(),y,o.fase==='massa'?r*1.5:r*1.25,o.fase==='massa'?[['#b9b2a2',1,E.fosco]]:[['#8f4a22',1,E.fosco],['#4a2411',.6,E.fosco]],sx); } }
      if(o.fase!=='massa'){ const nc=Math.round(Math.max(0,(40-e.lata)/40)*4); for(let i=0;i<nc;i++) mancha(1,(rnd()<.6?mix(M.K[M.sA][0],M.uN,.25+rnd()*.6):mix(rt.u,rf.u,rnd())),rnd()*M.W0*.7,.05+rnd()*.05,[['#8f4a22',1,E.fosco],['#4a2411',.55,E.fosco]],rnd()<.5?-1:1); }
      const nq=Math.round(Math.max(0,(48-e.pint)/48)*6), pal=mistura(e.vivo,'#d6cfc0',.55); for(let i=0;i<nq;i++) mancha(i%3?1:0,mix(M.uRb+.3,M.uN-.3,rnd()),i%3?rnd()*M.W0*.65:mix(y0,y1,.5+rnd()*.4),.1+rnd()*.13,[[pal,1,E.fosco]],rnd()<.5?-1:1);
      /* amassado: a cor é a mesma, quem muda é a normal */
      const nd=Math.round(Math.max(0,(45-e.lata)/45)*4); for(let i=0;i<nd;i++){ const u=mix(rt.u,rf.u,rnd()), y=mix(y0,y1,.3+rnd()*.45), r=.1+rnd()*.09, h=R.bate(0,u,y); if(!h||h[3]<.8) continue; const X=[], n=9, an=(k,t,f)=>{ const g=k/n*6.283, a=Math.cos(g)*t*1.25, b=Math.sin(g)*t, p=R.bate(0,u+a,y+b); if(!p||Math.abs(p[0]-h[0])>.07) return null; const N=nrm([p[3],p[4]-Math.sin(g)*f,p[5]-Math.cos(g)*f]); return [p[0]+.005,p[1],p[2],...N]; }, c0=[h[0]+.005,h[1],h[2],h[3],h[4],h[5]]; for(let k=0;k<n;k++){ const a=an(k,r,0),b=an(k+1,r,0),c=an(k,r*.55,.3),d=an(k+1,r*.55,.3); if(a&&b&&c&&d){ quad(X,a,b,d,c); poe(X,c0,c,d); } } m.tris(rnd()<.5?X.map(t=>[vira(t[0]),vira(t[2]),vira(t[1])]):X,e.cor,esp); } }
    if(o.quebrado){ const X=[], cb=M.cabine, sm=mix(M.s0,M.s1,.5), v=(s,q)=>{ const p=cb.v(lim(s,M.s0+1,M.s1-1),lim(Math.abs(q),0,M.J.pil-.02)); return q<0?vira(p):p; }; for(let i=0;i<11;i++){ const g=i/11*6.283+rnd()*.4, l=.35+rnd()*.5, P=[v(sm,.3)]; for(let k=1;k<=3;k++) P.push(v(sm+Math.sin(g+(rnd()-.5)*.3)*l*k/3*(M.s1-M.s0)*.7,.3+Math.cos(g+(rnd()-.5)*.3)*l*k/3*.7)); fita(X,P,.006,.006); } m.tris(X,'#eef4f6',[0,.4,0]); }
    return m.geo(); }
  function veste(){ const pint=o.pint==null?90:o.pint, lata=o.lata==null?90:o.lata, pneu=o.pneu==null?90:o.pneu, sujo=o.sujo||0, vivo=o.cor||A.cor||'#c2452d', gasto=Math.max(0,(70-pint)/70), primer=o.fase==='primer';
    const cor=primer?'#8f9294':mistura(vivo,'#a59c8e',gasto*.45), br=primer?.12:Math.pow(lim(pint/100,0,1),1.15);
    mT.material=tinta(cor,br,sujo,.12); mD.material=detalhe(sujo,lata<35,simp||o.aceso); if(mV) mV.material=vidro(sujo);
    if(mA){ if(gA) gA.dispose(); gA=mA.geometry=adesivos({pint,lata,br,gasto,vivo,cor}); mA.material=detalhe(sujo,0,simp||o.aceso); }
    rodas.forEach(r=>g.remove(r)); rodas=[]; corpo.position.set(0,0,0); corpo.rotation.set(0,0,0);
    if(o.semRodas){ if(!M.gC){ const m=new Malha(); for(const w of [M.rf,M.rt]) for(const s of [1,-1]){ const X=[], x=s*M.W0*.62, z=w.u+(w===M.rf?-1:1)*(w.a+.09), h=M.ySill+.02; X.push(...move(gira([[.17,0],[.045,h*.72]],4),new T.Matrix4().makeTranslation(x,0,z).multiply(new T.Matrix4().makeRotationX(-PI/2)).multiply(new T.Matrix4().makeRotationZ(PI/4)))); m.tris(X,'#c93a27',[.1,.5,0]); const Y2=[]; bloco(Y2,x-.03,x+.03,h*.6,h-.02,z-.03,z+.03); bloco(Y2,x-.06,x+.06,h-.03,h,z-.045,z+.045); m.tris(Y2,'#2a2d31',E.preto); const D=[]; for(const [p,c] of [[[[.13,-.03],[.13,.03],[.05,.05],[0,.05]],'#5a4a40']]) m.tris(move(gira(p,12),new T.Matrix4().makeTranslation(s*(M.bf-.04),w.r,w.u).multiply(new T.Matrix4().makeRotationY(s*PI/2))),c,[.5,.6,0]); } M.gC=m.geo(); } const m=malha(M.gC,mD.material,true); g.add(m); m.userData.r=1e9; rodas.push(m); return; }
    const tipo=o.roda||A.roda||'calota', W=rodasDe(M,tipo,{corRoda:tipo==='calota'?(A.corRoda||(primer?'#777777':mistura(vivo,'#e8e6df',.55))):0,faixaBranca:!!(A.faixaBranca&&pneu>60&&!o.roda),careca:pneu<30?1:0,ruim:lata<35?1:0},simp), dt=mD.material;
    const poeR=(geo,x,z,r)=>{ const m=malha(geo,dt,true); m.position.set(x,r,z); m.rotation.order='YXZ'; g.add(m); rodas.push(m); m.userData.r=r; return m; };
    if(simp){ poeR(W.f,0,M.rf.u,M.rf.r); poeR(W.t,0,M.rt.u,M.rt.r); } else { const f=poeR(W.fe,M.bf,M.rf.u,M.rf.r); poeR(W.fd,-M.bf,M.rf.u,M.rf.r); poeR(W.t,0,M.rt.u,M.rt.r);
      if(pneu<14){ f.scale.set(1.08,.9,1.03); f.position.y=M.rf.r*.9; corpo.rotation.set(.007,0,-.012); corpo.position.y=-.012; } } }
  veste();
  Object.assign(g.userData,{id,modelo:id,comp:M.uN-M.uRb,larg:M.larg,alt:M.yTeto,entre:M.rf.u-M.rt.u,raio:M.rf.r,frente:M.uN,tras:M.uRb,corpo, anda:m=>rodas.forEach(r=>{ if(r.userData.r<9) r.rotation.x+=m/r.userData.r; }), esterca:a=>{ if(!simp&&rodas.length>1) rodas.slice(0,2).forEach(r=>{ r.rotation.y=a; }); }, repinta:n=>{ Object.assign(o,n); veste(); return g; }, solta:()=>{ if(g.parent) g.parent.remove(g); if(gA) gA.dispose(); }});
  return g; };

})();
