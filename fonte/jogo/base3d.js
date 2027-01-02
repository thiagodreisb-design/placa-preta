/* Peças comuns do mundo 3D. Unidade = metro. X para leste, Z para o sul, Y para cima.
   Direção: ry=0 olha para +Z; o vetor da frente é (sen ry, 0, cos ry). Vale para gente, carro e construção. */
var T=THREE;
T.ColorManagement.enabled=true;
/* materiais compartilhados: nunca crie um material por objeto */
var _mats={};
function mat(cor,o){ o=o||{}; const k=cor+JSON.stringify(o); return _mats[k]||(_mats[k]=new T[o.brilho!=null?'MeshStandardMaterial':'MeshLambertMaterial'](Object.assign({color:cor},o.brilho!=null?{roughness:1-o.brilho,metalness:o.metal||0,envMapIntensity:o.env==null?1:o.env}:{},o.emite?{emissive:o.emite,emissiveIntensity:o.forca==null?1:o.forca}:{},o.op!=null?{transparent:true,opacity:o.op,depthWrite:o.op>.6}:{},o.dois?{side:T.DoubleSide}:{}))); }
var _matV=null, _matVE=null;
function matVert(){ return _matV||(_matV=new T.MeshLambertMaterial({vertexColors:true})); }
/* janelas, letreiros e postes que acendem à noite: a força é mudada por noite3D(p) */
function matLuz(){ return _matVE||(_matVE=new T.MeshLambertMaterial({vertexColors:true,emissive:'#ffd9a0',emissiveIntensity:0})); }

/* de que a coisa é feita: quem monta põe em M.tp antes de desenhar e o sombreamento (visual.js) faz o resto. 0 = descobre pela cor */
var TIPO={nada:0,vidro:1,folha:2,casca:3,telha:4,painel:5,madeira:6,ferro:7,concreto:8,tijolo:9,liso:10,barro:11,metal:12,borracha:13,pano:14,azulejo:15,ceramica:16};
/* Massa: junta muitas formas coloridas numa malha só (um desenho por quadro). */
function Massa(){ this.p=[]; this.n=[]; this.c=[]; this.t=[]; this.tp=0; this.vs=0; }
Massa.prototype={
  geo(g,cor,m){ let q=g; if(!g.attributes.normal){ if(g.index) q=g.toNonIndexed(); q.computeVertexNormals(); } const c=new T.Color(cor), pa=q.attributes.position.array, na=q.attributes.normal.array, I=q.index?q.index.array:null, U=this.tp===1||this.tp===5?q.attributes.uv:null, e=m?m.elements:null, k=m?new T.Matrix3().getNormalMatrix(m).elements:null, p=this.p, n=this.n, cc=this.c, t=this.t, tp=this.tp; if(tp===1) this.vs=(this.vs*37+11)%251; const vs=this.vs, r=c.r, G=c.g, b=c.b, N=I?I.length:q.attributes.position.count;
    for(let a=0;a<N;a++){ const i=I?I[a]:a, o=i*3; let x=pa[o],y=pa[o+1],z=pa[o+2]; if(e) p.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]); else p.push(x,y,z); x=na[o]; y=na[o+1]; z=na[o+2]; if(k){ const X=k[0]*x+k[3]*y+k[6]*z, Y=k[1]*x+k[4]*y+k[7]*z, Z=k[2]*x+k[5]*y+k[8]*z, l=1/(Math.sqrt(X*X+Y*Y+Z*Z)||1); n.push(X*l,Y*l,Z*l); } else n.push(x,y,z); cc.push(r,G,b); t.push(tp,U?U.getX(i)*250:0,U?U.getY(i)*250:0,vs); } return this; },
  de(t,f){ const a=this.tp; this.tp=t; f(this); this.tp=a; return this; },
  _m(x,y,z,ry,rx,rz){ return new T.Matrix4().compose(new T.Vector3(x||0,y||0,z||0),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0,'YXZ')),new T.Vector3(1,1,1)); },
  /* y é a BASE da caixa e do cilindro */
  caixa(w,h,d,cor,x,y,z,ry,rx,rz){ return this.geo(new T.BoxGeometry(w,h,d),cor,this._m(x,(y||0)+h/2,z,ry,rx,rz)); },
  cil(rt,rb,h,cor,x,y,z,seg,ry,rx,rz){ return this.geo(new T.CylinderGeometry(rt,rb,h,seg||10),cor,this._m(x,(y||0)+h/2,z,ry,rx,rz)); },
  bola(r,cor,x,y,z,sx,sy,sz,det){ const m=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeScale(sx||1,sy||1,sz||1)); return this.geo(new T.IcosahedronGeometry(r,det==null?1:det),cor,m); },
  /* perfil 2D [[x,y],...] esticado em z por d, centrado */
  perfil(pts,d,cor,x,y,z,ry){ const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))); const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}); g.translate(0,0,-d/2); return this.geo(g,cor,this._m(x,y,z,ry)); },
  /* plano no chão */
  chao(w,d,cor,x,z,y){ return this.geo(new T.PlaneGeometry(w,d),cor,new T.Matrix4().makeTranslation(x,y||.01,z).multiply(new T.Matrix4().makeRotationX(-Math.PI/2))); },
  pronto(o){ o=o||{}; const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3)); g.setAttribute('color',new T.Float32BufferAttribute(this.c,3)); if(this.t.length*3===this.p.length*4) g.setAttribute('tx',new T.Uint8BufferAttribute(this.t,4)); g.computeBoundingSphere(); const m=new T.Mesh(g,o.luz?matLuz():matVert()); m.castShadow=o.sombra!==false&&!o.luz; m.receiveShadow=o.recebe!==false; return m; }
};
/* placa com texto: devolve um Mesh plano w x h metros virado para +Z. troca(texto) redesenha. */
function letreiro(texto,w,h,fundo,tinta,o){ o=o||{}; const cv=document.createElement('canvas'); cv.width=1024; cv.height=Math.max(64,Math.round(1024*h/w)); const tx=new T.CanvasTexture(cv); tx.colorSpace=T.SRGBColorSpace; tx.anisotropy=4;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:tx,transparent:!!o.vazado,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:o.aceso||0}));
  /* relevo: letra caixa. O halo é a luz atrás dela, que só aparece à noite */ let cw=null, tw=null; if(o.relevo){ cw=document.createElement('canvas'); cw.width=512; cw.height=Math.max(32,Math.round(512*h/w)); tw=new T.CanvasTexture(cw); tw.colorSpace=T.SRGBColorSpace; const hm=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tw,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,opacity:0})); hm.position.z=.004; hm.renderOrder=2; m.renderOrder=3; m.position.z=.02; m.add(hm); hm.position.z=-.012; m.userData.halo=hm; }
  const des=(t,f,k)=>{ const c=cv.getContext('2d'); c.clearRect(0,0,cv.width,cv.height); if(!o.vazado){ c.fillStyle=f; c.fillRect(0,0,cv.width,cv.height); } const L=String(t).split('\n'); let s=cv.height/L.length*(o.tam||.62); c.font=`${o.italico?'italic ':''}${o.peso||900} ${s}px ${o.fonte||"Archivo,'Arial Black',sans-serif"}`; const mx=Math.max(...L.map(l=>c.measureText(l).width)); if(mx>cv.width*.92){ s*=cv.width*.92/mx; c.font=`${o.italico?'italic ':''}${o.peso||900} ${s}px ${o.fonte||"Archivo,'Arial Black',sans-serif"}`; } c.fillStyle=k; c.textAlign='center'; c.textBaseline='middle'; const poe=(dx,dy)=>L.forEach((l,i)=>c.fillText(l,cv.width/2+dx,cv.height*(i+.5)/L.length+s*.04+dy)); if(o.relevo){ const K=new T.Color(k), q=new T.Color(k).lerp(new T.Color(K.getHSL({}).l<.3?'#ffffff':'#000000'),K.getHSL({}).l<.3?.20:.45), e=s*.055; c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=s*.10; c.shadowOffsetX=s*.05; c.shadowOffsetY=s*.09; poe(e*.6,e); c.restore(); c.fillStyle=q.getStyle(); for(let i=10;i>0;i--) poe(e*.6*i/10,e*i/10); c.fillStyle=k; poe(0,0); c.save(); c.globalCompositeOperation='source-atop'; c.strokeStyle='rgba(255,255,255,.28)'; c.lineWidth=Math.max(1,s*.012); L.forEach((l,i)=>c.strokeText(l,cv.width/2,cv.height*(i+.5)/L.length+s*.04)); c.restore(); const d=cw.getContext('2d'), z=cw.width/cv.width; d.globalCompositeOperation='source-over'; d.fillStyle='#000'; d.fillRect(0,0,cw.width,cw.height); d.font=c.font.replace(/([\d.]+)px/,(_,v)=>v*z+'px'); d.textAlign='center'; d.textBaseline='middle'; const hc=K.getHSL({}).l<.3?'#ffe3b8':k; d.filter='none'; d.shadowColor=hc; d.shadowBlur=s*z*.34; d.fillStyle=hc; for(let r=0;r<2;r++) L.forEach((l,i)=>d.fillText(l,cw.width/2,cw.height*(i+.5)/L.length+s*z*.04)); tw.needsUpdate=true; } else poe(0,0); tx.needsUpdate=true; };
  des(texto,fundo||'#fff',tinta||'#111'); m.userData.troca=(t,f,k)=>des(t,f||fundo,k||tinta); return m; }
/* luz do dia: p de 0 (dia) a 1 (noite) */
function noite3D(p){ matLuz().emissiveIntensity=p*.95; }
/* céu, sol e reflexo para a pintura dos carros */
function luz3D(cena,render,sombra){ const sol=new T.DirectionalLight('#fff1d6',2.5); sol.position.set(-38,56,30); sol.castShadow=sombra!==false; sol.shadow.mapSize.set(2048,2048); const c=sol.shadow.camera; c.left=-34; c.right=34; c.top=34; c.bottom=-34; c.near=1; c.far=160; sol.shadow.bias=-.0006; sol.shadow.normalBias=.035;
  const ceu=new T.HemisphereLight('#d6eaf6','#a39a8a',2.3); cena.add(sol,sol.target,ceu); cena.background=new T.Color('#a9d3ea'); cena.fog=new T.Fog('#c4dfe9',70,190);
  /* estúdio simples para os reflexos */
  const e=new T.Scene(), pm=new T.PMREMGenerator(render); const q=(c1,i,w,h,x,y,z)=>{ const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c1).multiplyScalar(i),side:T.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); e.add(m); };
  e.background=new T.Color('#7fa6bd'); q('#ffffff',2.6,60,24,0,40,0); q('#fff3dc',2.2,30,16,-40,22,20); q('#59605c',1,200,200,0,-14,0); q('#dfeef5',1.3,160,20,0,12,-60); q('#dfeef5',1.3,160,20,0,12,60); cena.environment=pm.fromScene(e,.04).texture; 
  return {sol,ceu}; }
