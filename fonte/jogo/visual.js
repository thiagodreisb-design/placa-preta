/* Visual do mundo 3D, parte 1: materiais com brilho e aspereza de verdade, relevo, recortes e céu que ilumina a cena.
   Vem logo depois de base3d.js e troca as peças de lá. A parte 2 (câmera HDR, partículas, reflexo, níveis) é efeitos.js.
   Tudo é feito na hora, sem baixar imagem. */
var VIZ={ nivel:1, folhas:[], gramados:[], postes:[], luzC:[], luzP:[], u:{ uDetT:{value:null}, uDetK:{value:1}, uTempo:{value:0}, uMolha:{value:0}, uPisos:{value:[]}, uPisoK:{value:1}, uNPisos:{value:0}, uRefl:{value:null}, uReflK:{value:0}, uRes:{value:new T.Vector2(1,1)}, uNoiteV:{value:0}, uLava:{value:0}, uLote:{value:new T.Vector4(-6,-28.4,23.6,18.6)} } };
for(let i=0;i<4;i++) VIZ.u.uPisos.value.push(new T.Vector4());

/* ---------- tom da imagem ----------
   O ACES puro lavava o dia: mistura com uma curva que guarda a cor, dá contraste, sombra fria e luz quente. Vale para todos os níveis */
{ const k='tonemapping_pars_fragment', C=T.ShaderChunk; C[k]=C[k].replace('vec3 ACESFilmicToneMapping( vec3 color ) {','vec3 acesPuro( vec3 color ) {')+`
vec3 ACESFilmicToneMapping( vec3 color ){ vec3 a=acesPuro(color), x=max(color,0.)*toneMappingExposure*.80, h=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.), c=mix(a,h,.55); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.16),0.); c*=mix(vec3(.93,.98,1.07),vec3(1.03,1.,.96),smoothstep(.05,.7,l)); c=sqrt(c); c=mix(c,c*c*(3.-2.*c),.34); return clamp(c*c,0.,1.); }
`; }

/* ---------- luz da noite sem luz do three ----------
   Seis lâmpadas, o salão aceso e o farol de quem dirige são contas pequenas dentro de todo material, e só rodam quando escurece.
   Antes eram três luzes de verdade, que pesavam em cada ponto da tela até de dia. */
VIZ.nt={ uNt:{value:0}, uLamp:{value:[0,1,2,3,4,5].map(()=>new T.Vector4(0,-50,0,0))}, uLampC:{value:[0,1,2,3,4,5].map(()=>new T.Color(1,.8,.5))}, uCasa:{value:[0,1,2,3].map(()=>new T.Vector4(0,0,-99,-99))}, uFarP:{value:new T.Vector4(0,0,0,0)}, uFarD:{value:new T.Vector3(0,0,1)} };
var GL_NT=`uniform float uNt; uniform vec4 uLamp[6]; uniform vec3 uLampC[6]; uniform vec4 uCasa[4]; uniform vec4 uFarP; uniform vec3 uFarD;
void luzDaNoite(vec3 n, vec3 pv, float rug, out vec3 e, out vec3 s, out vec3 cc){ e=vec3(0.); s=vec3(0.); cc=vec3(0.); vec3 wp=cameraPosition-pv*mat3(viewMatrix), wn=normalize(n*mat3(viewMatrix)), wv=normalize(cameraPosition-wp); float g=mix(260.,6.,min(1.,rug*1.3));
 for(int i=0;i<6;i++){ vec4 l=uLamp[i]; if(l.w<.01) continue; vec3 d=l.xyz-wp; float q=dot(d,d); if(q>210.) continue; float k=sqrt(q); d/=k; float nl=dot(wn,d), at=l.w*(1.-smoothstep(5.5,14.,k))/(1.+q*.09); e+=uLampC[i]*at*max(0.,nl*.82+.18); if(nl<=0.) continue; float hh=max(dot(wn,normalize(d+wv)),0.); s+=uLampC[i]*at*pow(hh,g)*(g+2.)*.035;
#ifdef USE_CLEARCOAT
 cc+=uLampC[i]*at*pow(hh,240.)*8.5;
#endif
 }
 if(uNt>.01&&wp.y<4.7) for(int i=0;i<4;i++){ vec4 r=uCasa[i]; if(r.z<0.) continue; vec2 a=r.zw-abs(wp.xz-r.xy); float f=smoothstep(-3.2,1.2,min(a.x,a.y)); e+=vec3(1.,.90,.74)*f*uNt*(.50+.22*wn.y)*(1.-.35*smoothstep(2.5,4.6,wp.y)); s+=vec3(1.,.93,.8)*f*uNt*smoothstep(.93,.985,reflect(-wv,wn).y)*(1.-rug)*1.1;
#ifdef USE_CLEARCOAT
 cc+=vec3(1.,.93,.8)*f*uNt*smoothstep(.93,.985,reflect(-wv,wn).y);
#endif
 }
 if(uFarP.w>.01){ vec3 d=wp-uFarP.xyz; float k=length(d); d/=max(k,.01); float f=smoothstep(.86,.98,dot(d,uFarD))*uFarP.w/(1.+k*k*.012); e+=vec3(1.,.93,.78)*f*max(0.,dot(wn,-d)*.75+.25); } }
`;
function luzLocal(h){ if(h.fragmentShader.includes('luzDaNoite')||!h.fragmentShader.includes('#include <lights_fragment_end>')) return; Object.assign(h.uniforms,VIZ.nt); h.fragmentShader=h.fragmentShader.replace('void main() {',GL_NT+'\nvoid main() {').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
if(uNt>.01||uFarP.w>.01){ vec3 nE,nS,nC; luzDaNoite(normal,vViewPosition,material.roughness,nE,nS,nC); reflectedLight.directDiffuse+=nE*material.diffuseColor; reflectedLight.directSpecular+=nS*material.specularColor;
#ifdef USE_CLEARCOAT
 clearcoatSpecularDirect+=nC*.05;
#endif
}`); }
/* todo material com luz ganha a conta acima, mesmo os que já trocam o próprio shader */
Object.defineProperty(T.MeshStandardMaterial.prototype,'onBeforeCompile',{configurable:true,get(){ const f=this._obc; return this._obcL||(this._obcL=f?function(h,r){ f.call(this,h,r); luzLocal(h); }:luzLocal); },set(f){ this._obc=f; this._obcL=null; }});
T.MeshStandardMaterial.prototype.customProgramCacheKey=function(){ return String(this._obc||''); };

/* ---------- texturas de detalhe: 4 camadas que se repetem sem emenda ----------
   0 asfalto e cimento, 1 reboco, 2 folha e grama, 3 terra. RG relevo, B cor, A aspereza */
function texDetalhe(){ if(VIZ.u.uDetT.value) return VIZ.u.uDetT.value; const N=256, D=new Uint8Array(N*N*4*4); let sm=9; const al=()=>(sm=sm*16807%2147483647)/2147483647;
  const rede=f=>{ const L=new Float32Array(f*f); for(let i=0;i<L.length;i++) L[i]=al(); return L; };
  const ruido=(f,fy)=>{ fy=fy||f; const L=new Float32Array(f*fy), O=new Float32Array(N*N); for(let i=0;i<L.length;i++) L[i]=al(); for(let y=0;y<N;y++){ const v=y/N*fy, j=v|0, b=v-j, tb=b*b*(3-2*b), j0=j%fy*f, j1=(j+1)%fy*f; for(let x=0;x<N;x++){ const u=x/N*f, i=u|0, a=u-i, ta=a*a*(3-2*a), i0=i%f, i1=(i+1)%f; const p=L[j0+i0]+(L[j0+i1]-L[j0+i0])*ta, q=L[j1+i0]+(L[j1+i1]-L[j1+i0])*ta; O[y*N+x]=p+(q-p)*tb; } } return O; };
  const soma=l=>{ const O=new Float32Array(N*N); let t=0; for(const [f,p,fy] of l){ const r=ruido(f,fy); t+=p; for(let i=0;i<O.length;i++) O[i]+=r[i]*p; } for(let i=0;i<O.length;i++) O[i]/=t; return O; };
  const pedras=(n,rm)=>{ const O=new Float32Array(N*N); for(let k=0;k<n;k++){ const cx=al()*N, cy=al()*N, r=rm*(.4+al()), h=.4+al()*.6; for(let y=Math.floor(cy-r);y<=cy+r;y++) for(let x=Math.floor(cx-r);x<=cx+r;x++){ const d=Math.hypot(x-cx,y-cy)/r; if(d<1){ const i=((y+N)%N)*N+(x+N)%N; O[i]=Math.max(O[i],h*Math.sqrt(1-d*d)); } } } return O; };
  const grao=pedras(5200,2.3), seixo=pedras(420,5), fino=soma([[64,1],[128,1.4]]), largo=soma([[4,1.2],[8,1],[16,.6]]), lumb=soma([[8,1],[16,.9],[32,.6],[64,.35]]), fio=soma([[96,1.3,12],[48,1,8],[128,.6,32]]), larg2=soma([[5,1.2],[10,1],[20,.7]]);
  /* rachaduras: onde dois campos de ruído se cruzam */
  const r1=soma([[5,1],[11,.5],[23,.25]]);
  const H=[(i)=>grao[i]*.75+fino[i]*.35-(Math.abs(r1[i]-.5)<.0022?.5:0),i=>lumb[i]*1.1+fino[i]*.28,i=>fio[i]*1.5+lumb[i]*.4,i=>seixo[i]*.85+lumb[i]*.8+fino[i]*.4];
  const C=[i=>.5+(grao[i]-.42)*.34+(largo[i]-.5)*.5-(Math.abs(r1[i]-.5)<.0022?.16:0),i=>.5+(largo[i]-.5)*.95+(lumb[i]-.5)*.25,i=>.5+(fio[i]-.5)*1.3+(larg2[i]-.5)*.6,i=>.5+(larg2[i]-.5)*.9+(seixo[i]-.2)*.22+(fino[i]-.5)*.2];
  const R=[i=>.5+(grao[i]-.4)*.3+(largo[i]-.5)*.6,i=>.5+(lumb[i]-.5)*.7,i=>.5+(fio[i]-.5)*.6,i=>.6+(fino[i]-.5)*.4], F=[2.1,1.5,2.4,2.2];
  for(let k=0;k<4;k++){ const h=new Float32Array(N*N); for(let i=0;i<h.length;i++) h[i]=H[k](i); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const i=y*N+x, dx=(h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N])*F[k], dy=(h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x])*F[k], q=1/Math.sqrt(dx*dx+dy*dy+1), o=(k*N*N+i)*4; D[o]=(-dx*q*.5+.5)*255; D[o+1]=(-dy*q*.5+.5)*255; D[o+2]=Math.max(0,Math.min(255,C[k](i)*255)); D[o+3]=Math.max(0,Math.min(255,R[k](i)*255)); } }
  const t=new T.DataArrayTexture(D,N,N,4); t.format=T.RGBAFormat; t.type=T.UnsignedByteType; t.wrapS=t.wrapT=T.RepeatWrapping; t.minFilter=T.LinearMipmapLinearFilter; t.magFilter=T.LinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; return VIZ.u.uDetT.value=t; }

/* ---------- material do mundo ---------- */
/* pedaços de shader. O tipo de superfície sai da cor, da altura e para onde a face olha: não precisa mudar a cidade */
var GL_V='attribute vec4 tx; varying vec4 vTx; varying vec3 vWP; varying vec3 vWN;\n';
var GL_VP='#include <project_vertex>\n{ vec4 q=vec4(transformed,1.); vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q; n=mat3(instanceMatrix)*n;\n#endif\nvWP=(modelMatrix*q).xyz; vWN=normalize(mat3(modelMatrix)*n); vTx=tx; }\n';
var GL_F=`varying vec3 vWP; varying vec3 vWN; varying vec4 vTx;
uniform mediump sampler2DArray uDetT; uniform vec4 uLote; uniform float uLava,uDetK,uMolha,uNPisos,uPisoK,uReflK,uNoiteV,uTempo; uniform vec4 uPisos[4]; uniform sampler2D uRefl; uniform vec2 uRes;
vec3 dN, dInt=vec3(1.); float dR,dEsp,dPoca,dF0=0.;
float sorte(float n){ return fract(sin(n*91.73)*4375.55); }
/* cada coisa com o seu jeito. uv = medida na parede (h, altura) */
void coisa(float tp, inout vec3 cor, float dist, vec2 uv, vec2 ux, vec2 uy, vec3 tA, vec3 tB){ dN=vec3(0.); dR=.8; dEsp=0.; dPoca=0.; float sc=vTx.w; vec4 g=textureGrad(uDetT,vec3(uv*.047+.37,1.),ux*.047,uy*.047); float pt=1.-smoothstep(9.,30.,dist);
  if(tp<1.5){ /* vidro: atrás dele há uma sala de mentira, com parede, chão, móvel e cortina */
    vec2 p=vTx.yz/250.; vec3 n=normalize(vWN), t=normalize(cross(vec3(0.,1.,0.),n)), I=normalize(vWP-cameraPosition); float h=dot(vWP,t), w=length(vec2(dFdx(h),dFdy(h)))/max(1e-5,length(vec2(dFdx(p.x),dFdy(p.x)))), a=length(vec2(dFdx(vWP.y),dFdy(vWP.y)))/max(1e-5,length(vec2(dFdx(p.y),dFdy(p.y)))); w=floor(clamp(w,.3,14.)*10.+.5)*.1; a=floor(clamp(a,.3,5.)*10.+.5)*.1;
    float r=sorte(sc+1.), k=sorte(sc+4.), pf=2.6/max(.16,-dot(I,n)); vec2 q=p+vec2(dot(I,t)/w,I.y/a)*pf; vec3 par=r<.3?vec3(.62,.50,.34):r<.6?vec3(.42,.50,.50):vec3(.58,.54,.48); float lado=step(-.55,q.x)*step(q.x,1.55), alto=step(q.y,1.45), chao=step(q.y,-.42);
    vec3 s=par*mix(.45,1.,lado)*(.62+.5*q.y); float mv=.10+.34*sorte(floor(q.x*2.6+sc)); s*=mix(1.,.36,step(q.y,mv)*lado); vec2 qd=abs(q-vec2(.35+.4*r,.78))-vec2(.13,.10); s=mix(s,vec3(.70,.55,.30)*(.5+.5*sorte(sc+8.)),step(max(qd.x,qd.y),0.)*lado*.8); s=mix(s,vec3(.20,.14,.09),chao); s=mix(vec3(.8,.78,.72),s,alto);
    float ct=0., pr=0., pl=1.-smoothstep(5.,15.,dist); vec3 cc=k<.17?vec3(.86,.80,.68):k<.34?vec3(.60,.70,.76):vec3(.88,.84,.76); if(w<3.4){ if(k<.36){ ct=smoothstep(.50,.54,abs(p.x-.5)*2.+.035*sin(p.y*5.+sc)); pr=.76+.24*sin(h*58.)*pl; } else if(k<.60){ float at=.22+.5*sorte(sc+6.); ct=step(at,p.y); pr=mix(.86,.70+.30*smoothstep(.15,.5,abs(fract(vWP.y*15.)-.5)*2.),pl); } else if(k<.72){ ct=.80; pr=.82+.18*sin(h*44.+sin(p.y*4.))*pl; } }
    float fd=smoothstep(24.,48.,dist); cor=mix(mix(s*.085,cc*pr*.34,ct),cor*.42,fd); dInt=mix(mix(s*2.1+vec3(.10,.07,.03),cc*pr*vec3(1.05,.86,.62),ct),vec3(.95,.78,.52),fd); dR=.045; dF0=.10; dN=(t*sin(vWP.y*1.9+sc)+vec3(0.,1.,0.)*sin(h*1.6+sc))*.007; }
  else if(tp<2.5){ vec4 d=textureGrad(uDetT,vec3(uv*1.7,3.),ux*1.7,uy*1.7); cor*=.46+.66*d.b; dR=.95; dN=(tA*(d.x*2.-1.)+tB*(d.y*2.-1.))*.7*pt; }
  else if(tp<3.5){ vec2 e=vec2(2.3,.42); vec4 d=textureGrad(uDetT,vec3(uv*e,1.),ux*e,uy*e), f=textureGrad(uDetT,vec3(uv*vec2(1.7,.8),2.),ux*vec2(1.7,.8),uy*vec2(1.7,.8)); cor*=.46+.62*d.b+.38*(f.b-.2); cor=mix(cor,vec3(.42,.44,.36),.30*smoothstep(.56,.72,g.b)); dR=.94; dN=(tA*(f.x*2.-1.)*.9+tA*(d.x*2.-1.)*.6+tB*(d.y*2.-1.)*.25)*pt; }
  else if(tp<4.5){ /* telha pintada na água lisa: canal, capa e fiada */ vec3 al=normalize(cross(vWN,vec3(0.,1.,0.))+vec3(1e-4)); float sl=vWP.y/max(.25,sqrt(max(0.,1.-vWN.y*vWN.y))); vec2 c=vec2(dot(vWP,al)/.27,sl/.42), f=fract(c), id=floor(c); float fw=1.-smoothstep(16.,60.,dist), m=abs(f.x-.5)*2.; cor*=mix(.86,(.50+.62*(1.-m*m))*(1.-.40*smoothstep(.16,.0,f.y)),fw); cor*=mix(1.,.80+.36*sorte(id.x*7.13+id.y*13.7),fw); cor=mix(cor,cor*vec3(.52,.58,.46),.75*smoothstep(.52,.68,g.b*.8+g.a*.2)); dN=al*(f.x-.5)*1.25*fw*(1.-smoothstep(20.,44.,dist)); dR=.86; }
  else if(tp<5.5){ /* painel de alumínio: junta escura, cada placa reflete o céu um tiquinho diferente */ float L=1.52, x=uv.x/L+.21, id=floor(x), f=abs(fract(x)-.5)*L, aa=max(.004,length(vec2(ux.x,uy.x))*.7), j=1.-smoothstep(.007,.010+aa,abs(f-L*.5)); float yv=vTx.z/250., ay=max(.002,fwidth(yv)*.7), j2=1.-smoothstep(.004,.006+ay,abs(yv-.5)); float jt=max(j,j2*.8)*(1.-smoothstep(26.,70.,dist)*.6), z=id+step(.5,yv)*31.; cor*=.94+.09*sorte(z+3.); cor*=mix(1.,.30,jt); cor*=1.-.10*smoothstep(.55,.8,g.b); dR=.36+.10*g.a; dF0=.055; dN=tA*((sorte(z)-.5)*.07+(uv.x-(id+.5-.21)*L)*.018)+tB*(sorte(z+9.)-.5)*.05; dN+=tA*sign(fract(x)-.5)*j*-.35; }
  else if(tp<6.5){ if(abs(vWN.y)>.7){ uv=uv.yx; ux=ux.yx; uy=uy.yx; } vec4 d=textureGrad(uDetT,vec3(uv*vec2(1.1,.5),2.),ux*vec2(1.1,.5),uy*vec2(1.1,.5)); cor*=.70+.62*d.b*mix(.8,1.,pt); cor*=.88+.24*g.b; dR=.74; dN=tA*(d.x*2.-1.)*.35*pt; }
  else if(tp<7.5){ vec4 d=textureGrad(uDetT,vec3(uv*.9,1.),ux*.9,uy*.9); cor*=.93+.14*d.b; float fe=smoothstep(.70,.80,d.b*.5+g.b*.6)*(1.-smoothstep(.6,2.2,vWP.y)); cor=mix(cor,vec3(.24,.10,.045),fe*.8); dR=mix(.44,.9,fe); dF0=.05; }
  else if(tp<8.5){ vec4 d=textureGrad(uDetT,vec3(uv*1.2,0.),ux*1.2,uy*1.2), e=textureGrad(uDetT,vec3(uv*vec2(.9,.06)+.2,1.),ux*vec2(.9,.06),uy*vec2(.9,.06)); cor*=.80+.22*d.b+.16*g.b; cor*=1.-.30*smoothstep(.50,.74,e.b)*(1.-abs(vWN.y)); dR=.92; dN=(tA*(d.x*2.-1.)+tB*(d.y*2.-1.))*.22*pt; }
  else if(tp<9.5){ /* tijolo baiano à vista, com massa */ vec2 c=vec2(uv.x/.27,uv.y/.165); c.x+=.5*mod(floor(c.y),2.); vec2 f=fract(c), id=floor(c), q=min(f,1.-f)*vec2(.27,.165); float aa=max(.003,length(ux)+length(uy)), m=smoothstep(.007,.010+aa,min(q.x,q.y)), fw=1.-smoothstep(20.,55.,dist); vec4 d=textureGrad(uDetT,vec3(uv*2.1,1.),ux*2.1,uy*2.1); vec3 b=cor*(.78+.40*sorte(id.x*3.7+id.y*17.3))*(.86+.28*d.b); b*=1.-.16*step(.5,fract(f.y*3.))*pt; cor=mix(cor,mix(vec3(.50,.46,.40)*(.7+.5*d.b),b,m),fw); cor*=1.-.28*smoothstep(.52,.72,g.b); dR=.93; dN=(tA*(d.x*2.-1.)+tB*(d.y*2.-1.))*.25*pt; }
  else if(tp<10.5){ dR=.38; dF0=.045; cor*=.94+.12*g.b; }
  else if(tp>14.5){ /* azulejo na parede, cerâmica no chão: junta, brilho e cada peça de um tom */ float ld=tp>15.5?.50:.15, gz=tp>15.5?.0035:.0024; vec2 c=uv/ld, f=fract(c), id=floor(c), q=min(f,1.-f)*ld; float aa=max(length(ux),length(uy)), m=smoothstep(gz,gz+.0015+aa,min(q.x,q.y)), fw=1.-smoothstep(ld*.10,ld*.45,aa); cor*=mix(1.,.95+.08*sorte(id.x*3.7+id.y*17.3),fw); cor*=.95+.10*g.b; cor=mix(cor,cor*mix(.62,1.,m),fw); dR=mix(tp>15.5?.30:.20,.8,(1.-m)*fw); dF0=.045; dN=(tA*(sorte(id.x+id.y*7.)-.5)+tB*(sorte(id.x*5.+id.y)-.5))*.02*fw*pt; }
  else if(tp>13.5){ /* tecido, couro e papelão */ vec4 d=textureGrad(uDetT,vec3(uv*3.1,1.),ux*3.1,uy*3.1); cor*=.86+.20*d.b+.10*(g.b-.4); dR=.80; dF0=.02; dN=(tA*(d.x*2.-1.)+tB*(d.y*2.-1.))*.16*pt; }
  else if(tp>12.5){ /* borracha */ vec4 d=textureGrad(uDetT,vec3(uv*2.3,0.),ux*2.3,uy*2.3); cor*=.78+.40*d.b; dR=.78; dF0=.025; dN=(tA*(d.x*2.-1.)+tB*(d.y*2.-1.))*.18*pt; }
  else if(tp>11.5){ /* metal limpo */ vec4 d=textureGrad(uDetT,vec3(uv*vec2(.5,4.),1.),ux*vec2(.5,4.),uy*vec2(.5,4.)); cor*=.86+.20*d.b; dR=.30+.12*d.b; dF0=.22; }
  else { vec4 d=textureGrad(uDetT,vec3(uv*1.4,1.),ux*1.4,uy*1.4); cor*=.80+.36*d.b; cor=mix(cor,cor*vec3(.46,.52,.42),.8*smoothstep(.50,.66,g.b*.75+g.a*.25)); dR=.88; dN=(tA*(d.x*2.-1.)+tB*(d.y*2.-1.))*.2*pt; }
  if(uMolha>0.&&tp>1.5){ float m=uMolha*step(.05,vWN.y+.6); cor*=mix(1.,.74,m); dR=mix(dR,.38,m*.7*step(3.5,tp)); } }
void detalhe(inout vec3 cor){ vec3 a=abs(vWN); float dist=length(vViewPosition), perto=1.-smoothstep(14.,46.,dist); vec3 gx=dFdx(vWP), gy=dFdy(vWP); vec2 uv,ux,uy; vec3 tA,tB;
  if(a.y>a.x&&a.y>a.z){ uv=vWP.xz; ux=gx.xz; uy=gy.xz; tA=vec3(1.,0.,0.); tB=vec3(0.,0.,1.); } else if(a.x>a.z){ uv=vWP.zy; ux=gx.zy; uy=gy.zy; tA=vec3(0.,0.,1.); tB=vec3(0.,1.,0.); } else { uv=vWP.xy; ux=gx.xy; uy=gy.xy; tA=vec3(1.,0.,0.); tB=vec3(0.,1.,0.); }
  float tpo=floor(vTx.x+.5); if(tpo>.5){ coisa(tpo,cor,dist,uv,ux,uy,tA,tB); return; }
  float mx=max(cor.r,max(cor.g,cor.b)), cima=step(.8,vWN.y), baixo=1.-smoothstep(.3,.42,vWP.y), chao=cima*baixo;
  float verde=smoothstep(.1,.3,(cor.g-max(cor.r,cor.b))/(mx+.02))*step(.55,vWN.y), terra=smoothstep(.34,.56,(cor.r-cor.b)/(mx+.02))*step(cor.g,cor.r)*chao;
  float claro=smoothstep(.3,.5,mx); /* calçada clara é cimento liso, asfalto é grão */ float cam=verde>.5?2.:terra>.5?3.:chao>.5&&claro<.5?0.:1., esc=cam==0.?1.05:cam==1.?.62:cam==2.?.95:.6;
  vec4 d=textureGrad(uDetT,vec3(uv*esc,cam),ux*esc,uy*esc), g=textureGrad(uDetT,vec3(uv*.047+.37,cam==2.?1.:cam),ux*.047,uy*.047);
  float forca=cam==0.?.34:cam==1.?.13:cam==2.?.75:.55; vec2 n=(d.xy*2.-1.)*forca*perto*uDetK; dN=tA*n.x+tB*n.y;
  float tom=(d.b-.5)*(cam==0.?.42:cam==1.?.12:cam==2.?.6:.42)*mix(.4,1.,perto)+(g.b-.5)*(cam==1.?.2:.36); cor*=max(.2,1.+tom*uDetK);
  /* grama: dois sentidos misturados, mancha seca e mancha cheia */
  if(cam==2.&&cima>.5){ vec4 d2=textureGrad(uDetT,vec3(uv.yx*1.37+.41,2.),ux.yx*1.37,uy.yx*1.37), m2=textureGrad(uDetT,vec3(uv*.021+.13,1.),ux*.021,uy*.021); cor*=1.+(d2.b-d.b)*.34*perto; cor=mix(cor,cor*vec3(1.42,1.12,.62),.55*smoothstep(.53,.70,m2.b)); cor*=mix(1.,.72,smoothstep(.52,.36,g.b)); dN=mix(dN,vec3(d2.y*2.-1.,0.,d2.x*2.-1.)*.5*perto,.5); }
  /* parede pintada: água que escorreu, sol que desbotou e reboco aparecendo no pé. Dentro da loja quase nada disso */
  if(cam==1.&&a.y<.35){ vec2 lo=uLote.zw-abs(vWP.xz-uLote.xy); float rua=1.-.85*step(0.,min(lo.x,lo.y)); vec2 e1=vec2(.62,.045), e2=vec2(.9,.9); vec4 es=textureGrad(uDetT,vec3(uv*e1+.3,1.),ux*e1,uy*e1), pe=textureGrad(uDetT,vec3(uv*.23+.7,3.),ux*.23,uy*.23); cor*=1.-.24*rua*smoothstep(.50,.74,es.b); cor=mix(cor,cor*.86+vec3(.10,.095,.085),rua*.55*smoothstep(.50,.72,g.a)); vec4 pf=textureGrad(uDetT,vec3(uv*.61+.2,3.),ux*.61,uy*.61); float ls=smoothstep(.70,.715,pe.b*.72+pf.b*.28+.07*(1.-smoothstep(.1,.9,vWP.y)))*(1.-smoothstep(.7,1.5,vWP.y))*rua*step(.02,vWP.y); vec3 rb=vec3(.46,.42,.36)*(.7+.6*d.b); cor=mix(cor,rb,ls*.85); }
  /* cimento da calçada, do pátio e da vaga: mais escuro, com mancha de água, pó nas juntas e rastro de pneu */
  if(cam==1.&&chao>.5){ vec4 m1=textureGrad(uDetT,vec3(uv*.13+.21,1.),ux*.13,uy*.13), m2=textureGrad(uDetT,vec3(uv*.33+.55,0.),ux*.33,uy*.33); float sat=mx-min(cor.r,min(cor.g,cor.b)), pint=smoothstep(.10,.22,sat); float ga=mix(.70,.93,pint); cor*=ga; cor*=mix(1.,.80+.36*smoothstep(.36,.66,m1.b),1.-pint*.6); cor*=1.-.20*smoothstep(.60,.72,m1.b*.6+m2.a*.4)*(1.-pint); cor=mix(cor,cor*vec3(1.03,.99,.93),1.-pint); }
  /* asfalto: trilha de pneu mais lisa, remendo e mancha de óleo no meio da faixa */
  if(cam==0.&&chao>.5){ vec4 m1=textureGrad(uDetT,vec3(uv*vec2(.021,.09)+.4,1.),ux*vec2(.021,.09),uy*vec2(.021,.09)), m3=textureGrad(uDetT,vec3(uv*.27+.13,0.),ux*.27,uy*.27); cor*=vec3(.90,.89,.88); cor*=.84+.34*m1.b; cor*=1.-.34*smoothstep(.62,.80,m3.a*.55+m1.g*.45); }
  /* branco de verdade não estoura no sol */ cor*=mix(1.,cima>.5?.80:.86,smoothstep(.45,.95,mx)*(1.-smoothstep(.12,.45,(mx-min(cor.r,min(cor.g,cor.b)))/(mx+.02))));
  dR=cam==0.?.86:cam==1.?.84:cam==2.?.78:.96; dR+=(d.a-.5)*.22; dEsp=0.; dPoca=0.;
  /* encardido no pé das paredes */ if(cima<.5&&a.y<.5) cor*=mix(.8,1.,smoothstep(.0,.55,vWP.y+(g.b-.5)*.5));
  /* piso liso da loja: reflete */ float dentro=0.; if(vWP.y<.35) for(int i=0;i<4;i++){ if(float(i)>=uNPisos) break; vec4 r=uPisos[i]; vec2 q=smoothstep(vec2(0.),vec2(.25),vec2(r.z,r.w)-abs(vWP.xz-r.xy)); dentro=max(dentro,q.x*q.y); }
  if(dentro>0.&&cima>.5&&terra<.5&&verde<.5){ float cinza=1.-smoothstep(.12,.4,(mx-min(cor.r,min(cor.g,cor.b)))/(mx+.02)); dEsp=dentro*uPisoK*mix(.45,1.,cinza); dR=mix(dR,.14,dentro*uPisoK); cor*=mix(1.,.74,dentro*uPisoK*cinza); dN*=1.-.9*dentro*uPisoK; }
  /* chuva: tudo escurece, as partes baixas viram poça */ vec2 lt=smoothstep(vec2(-.6),vec2(.8),uLote.zw-abs(vWP.xz-uLote.xy)); float lava=uLava*lt.x*lt.y*(1.-terra)*(1.-verde), fora=chao*(1.-dentro)*max(uMolha,lava); if(fora>0.){ vec4 e=textureGrad(uDetT,vec3(uv*.019+.11,1.),ux*.019,uy*.019); float p=smoothstep(.535-.022*lava,.6-.02*lava,e.b*.62+g.b*.3+g.a*.1+(1.-d.b)*.05)*(1.-verde); dPoca=p*smoothstep(.25,.8,max(uMolha,lava)); cor*=mix(1.,terra>.5?.5:.60,fora*(1.-verde*.6)); dR=mix(dR,terra>.5?.55:.42,fora*.85); dR=mix(dR,.05,dPoca); dN*=1.-dPoca*.96; dEsp=max(dEsp,dPoca*.95+fora*(1.-dPoca)*(cam==0.?.16:0.)); vec2 o=vWP.xz*5.; float t=uTempo*3.; dN.xz+=vec2(sin(o.x*2.3+t)+sin(o.y*3.1-t*1.3),cos(o.y*2.7+t*1.1)+sin(o.x*3.7+t))*.012*dPoca*step(.3,uMolha); }
  else if(cima<.5&&uMolha>0.) cor*=mix(1.,.82,uMolha*step(.1,1.-a.y)); }
`;
var GL_COR='#include <color_fragment>\ndetalhe(diffuseColor.rgb);', GL_ASP='float roughnessFactor=clamp(dR*roughness,.04,1.);', GL_NOR='#include <normal_fragment_maps>\nnormal=normalize(normal+mat3(viewMatrix)*dN);';
var GL_LUZ='#include <lights_fragment_maps>\n#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)\nradiance*=1.-uReflK*dEsp;\n#endif', GL_ESP='#include <lights_physical_fragment>\nif(dF0>0.) material.specularColor=vec3(dF0);';
/* o reflexo é uma foto da cena de cabeça para baixo, tirada antes: aqui é só ler no mesmo ponto da tela */
var GL_REF='if(uReflK*dEsp>.004){ vec3 vv=normalize(vViewPosition); float fr=.045+.955*pow(1.-clamp(dot(normal,vv),0.,1.),5.); vec2 u=gl_FragCoord.xy/uRes; u.x=1.-u.x; u+=dN.xz*.22; float bor=dPoca>.3?0.:2.2; vec3 r=textureLod(uRefl,clamp(u,.002,.998),bor).rgb; outgoingLight=mix(outgoingLight,r,clamp(uReflK*dEsp*max(fr*1.6,dPoca>.3?.1:.16),0.,.9)); }\n#include <opaque_fragment>';
function mundoMat(m,o){ o=o||{}; texDetalhe(); m.onBeforeCompile=h=>{ Object.assign(h.uniforms,VIZ.u); h.vertexShader=GL_V+h.vertexShader.replace('#include <project_vertex>',GL_VP); let f=h.fragmentShader.replace('void main() {',GL_F+'\nvoid main() {').replace('#include <color_fragment>',GL_COR).replace('#include <roughnessmap_fragment>',GL_ASP).replace('#include <normal_fragment_maps>',GL_NOR).replace('#include <lights_fragment_maps>',GL_LUZ).replace('#include <lights_physical_fragment>',GL_ESP).replace('#include <opaque_fragment>',GL_REF);
    /* lâmpada estoura no HDR; janela acesa fica morna */ if(o.luz) f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vTx.x>.5&&vTx.x<1.5) totalEmissiveRadiance*=dInt; else { vec3 c=vColor.rgb; float l=dot(c,vec3(.3,.6,.1)), lamp=smoothstep(.62,.85,l); totalEmissiveRadiance*=mix(vec3(1.),c/max(max(c.r,c.g),max(c.b,.05)),.55)*mix(.9,6.5,lamp); }'); h.fragmentShader=f; }; m.customProgramCacheKey=()=>'mundo'+(o.luz?'L':''); return m; }

/* vidraça da loja: quase some de frente e espelha o céu quando vista de lado */
var _vidC=null; function vidroClaro(){ if(_vidC) return _vidC; const m=_vidC=new T.MeshStandardMaterial({color:'#0d1618',transparent:true,depthWrite:false,roughness:.03,metalness:0,side:T.DoubleSide}); m.name='vidraça'; m.onBeforeCompile=h=>{ h.fragmentShader=h.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.085);').replace('#include <opaque_fragment>','{ vec3 sp=reflectedLight.directSpecular+reflectedLight.indirectSpecular; float al=clamp(.075+max(sp.r,max(sp.g,sp.b))*.95,0.,.88); outgoingLight=(sp+vec3(.012,.020,.021))/al; diffuseColor.a=al; }\n#include <opaque_fragment>'); }; m.customProgramCacheKey=()=>'vidraca'; return m; }

/* todo material simples do jogo passa a responder à luz com aspereza. Quem pede MeshLambertMaterial recebe este */
VIZ.Lambert=T.MeshLambertMaterial;
T.MeshLambertMaterial=function(p){ const q=Object.assign({roughness:.82,metalness:0},p); return new T.MeshStandardMaterial(q); };
matVert=function(){ return _matV||(_matV=mundoMat(new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}))); };
matLuz=function(){ return _matVE||(_matVE=mundoMat(new T.MeshStandardMaterial({vertexColors:true,emissive:'#ffd9a0',emissiveIntensity:0,roughness:1,metalness:0}),{luz:1})); };

/* ---------- céu ---------- */
var CEU_F=`varying vec3 vD; uniform vec3 uZen,uHor,uSolC,uSolD,uChao; uniform float uNoiteC,uNuv,uTempoC,uCheia; uniform mediump sampler2DArray uDetT;
vec3 ceu(vec3 d){ float y=d.y, a=pow(max(y,0.),.52); vec3 c=mix(uHor,uZen,a); float s=max(dot(d,uSolD),0.); c+=uSolC*(pow(s,5.)*.09+pow(s,36.)*.22);
  if(y>.02){ vec2 q=d.xz/(y+.16)*.09+vec2(uTempoC*.0011,uTempoC*.0004); float n=texture(uDetT,vec3(q,1.)).b*.55+texture(uDetT,vec3(q*2.7+.3,3.)).b*.3+texture(uDetT,vec3(q*7.1,1.)).b*.15; float k=smoothstep(.56-uNuv*.34,.76-uNuv*.2,n)*smoothstep(.02,.22,y); vec3 nb=mix(uHor*1.12+uSolC*(.05+pow(s,3.)*.16),uHor*.62,uNuv*.6); c=mix(c,nb,k*mix(.5,.93,uNuv)); }
  if(y<0.) c=mix(uHor,uChao,smoothstep(0.,-.12,y)); return c; }`;
function ceuMat(env){ return new T.ShaderMaterial({ side:T.BackSide, depthWrite:false, depthTest:!env, fog:false, uniforms:VIZ.uc, vertexShader:'varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; gl_Position.z=p.w*.99999; }',
  fragmentShader:CEU_F+`\nfloat hs(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
void main(){ vec3 d=normalize(vD), c=ceu(d);\n${env?'c+=uSolC*smoothstep(.985,.999,dot(d,uSolD))*2.; c*=uCheia;':`float s=dot(d,uSolD); c+=uSolC*smoothstep(.99935,.99965,s)*9.*(1.-uNuv); if(uNoiteC>.05&&d.y>0.){ vec3 g=floor(d*150.); float e=step(.9975,hs(g)); vec3 m=fract(d*150.)-.5; c+=vec3(.85,.9,1.)*e*smoothstep(.4,.0,length(m))*uNoiteC*1.5*smoothstep(0.,.25,d.y)*(1.-uNuv); }`}
 gl_FragColor=vec4(c,1.);\n${env?'':'#include <tonemapping_fragment>\n#include <colorspace_fragment>'} }` }); }
luz3D=function(cena,render,sombra){ texDetalhe(); const sol=new T.DirectionalLight('#fff1d6',3.4); sol.position.set(-38,56,30); sol.castShadow=sombra!==false; sol.shadow.mapSize.set(2048,2048); const c=sol.shadow.camera; c.left=-32; c.right=32; c.top=32; c.bottom=-32; c.near=1; c.far=170; sol.shadow.bias=-.0005; sol.shadow.normalBias=.035; sol.shadow.radius=2.2;
  const ceu=new T.HemisphereLight('#d6eaf6','#a39a8a',.5); cena.add(sol,sol.target,ceu); cena.background=null; cena.fog=new T.Fog('#c4dfe9',70,215);
  VIZ.uc={uZen:{value:new T.Color('#3f86c8')},uHor:{value:new T.Color('#cfe6f2')},uSolC:{value:new T.Color('#fff0d0')},uSolD:{value:new T.Vector3(-.5,.75,.4).normalize()},uChao:{value:new T.Color('#8a8474')},uNoiteC:{value:0},uNuv:{value:0},uTempoC:{value:0},uCheia:{value:1},uDetT:VIZ.u.uDetT};
  const d=new T.Mesh(new T.SphereGeometry(10,32,20),ceuMat(false)); d.frustumCulled=false; d.renderOrder=-9; d.name='ceu'; cena.add(d); VIZ.dome=d;
  /* a mesma pintura do céu vira a luz ambiente e o reflexo dos carros */
  const e=new T.Scene(), de=new T.Mesh(new T.SphereGeometry(10,24,16),ceuMat(true)); de.frustumCulled=false; e.add(de); VIZ.envCena=e; VIZ.pm=new T.PMREMGenerator(render); VIZ.render=render; VIZ.cena=cena; refazEnv(); render.domElement.addEventListener('webglcontextrestored',()=>{ VIZ.pm=new T.PMREMGenerator(render); VIZ.env=null; refazEnv(); });
  return {sol,ceu}; };
function refazEnv(){ if(!VIZ.pm) return; const a=VIZ.env, n=VIZ.pm.fromScene(VIZ.envCena,.02,.1,50); VIZ.env=n; VIZ.cena.environment=n.texture; if(a) a.dispose(); }
